// Accounts + cloud progress, backed by Neon Auth (email/password) and the Neon Data API.
// The session lives in an HttpOnly cookie on the auth server; we exchange it for a short-lived JWT
// that the Data API checks. Row-level security means each user can only read/write their own row.
window.Cloud = (() => {
  const AUTH_URL = 'https://ep-raspy-bonus-bihlr72m.neonauth.c-5.ap-southeast-1.aws.neon.tech/neondb/auth';
  const REST_URL = 'https://ep-raspy-bonus-bihlr72m.apirest.c-5.ap-southeast-1.aws.neon.tech/neondb/rest/v1';

  let user = null;
  let jwt = null, jwtExp = 0;
  let status = 'signed-out'; // signed-out | synced | saving | error
  const listeners = new Set();
  const setStatus = (s) => { status = s; listeners.forEach(fn => fn(status, user)); };

  async function authFetch(path, opts = {}) {
    const res = await fetch(AUTH_URL + path, {
      ...opts,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      signal: AbortSignal.timeout(20000),
    });
    let data = null;
    try { data = await res.json(); } catch (_) { /* empty body */ }
    if (!res.ok) {
      const msg = data?.message || data?.error?.message || `Request failed (${res.status})`;
      throw new Error(friendly(msg, data?.code));
    }
    return data;
  }

  function friendly(msg, code) {
    if (code === 'INVALID_EMAIL_OR_PASSWORD' || /invalid email or password/i.test(msg)) return 'Wrong email or password.';
    if (code === 'USER_ALREADY_EXISTS' || /already exists/i.test(msg)) return 'An account with this email already exists. Try signing in.';
    if (/password.*(short|least)/i.test(msg)) return 'Password must be at least 8 characters.';
    if (/invalid email/i.test(msg)) return 'Please enter a valid email address.';
    return msg;
  }

  async function getJwt() {
    if (jwt && Date.now() < jwtExp - 60000) return jwt;
    const data = await authFetch('/token', { method: 'GET' });
    if (!data?.token) throw new Error('Your session expired. Please sign in again.');
    jwt = data.token;
    try { jwtExp = JSON.parse(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp * 1000; }
    catch (_) { jwtExp = Date.now() + 5 * 60000; }
    return jwt;
  }

  async function rest(path, opts = {}) {
    const token = await getJwt();
    const res = await fetch(REST_URL + path, {
      ...opts,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...(opts.headers || {}) },
      signal: AbortSignal.timeout(20000),
    });
    if (res.status === 401) { jwt = null; }
    if (!res.ok) {
      let msg = `Sync failed (${res.status})`;
      try { msg = (await res.json()).message || msg; } catch (_) { /* ignore */ }
      throw new Error(msg);
    }
    return res.status === 204 ? null : res.json().catch(() => null);
  }

  const pickUser = (u) => u ? { id: u.id, name: u.name || u.email.split('@')[0], email: u.email } : null;

  /** Restore the session on page load. Returns the user or null. */
  async function restore() {
    try {
      const data = await authFetch('/get-session', { method: 'GET' });
      user = pickUser(data?.user);
    } catch (_) { user = null; }
    setStatus(user ? 'synced' : 'signed-out');
    return user;
  }

  async function signUp(name, email, password) {
    const data = await authFetch('/sign-up/email', { method: 'POST', body: JSON.stringify({ name, email, password }) });
    user = pickUser(data?.user); jwt = null;
    setStatus('synced');
    return user;
  }

  async function signIn(email, password) {
    const data = await authFetch('/sign-in/email', { method: 'POST', body: JSON.stringify({ email, password }) });
    user = pickUser(data?.user); jwt = null;
    setStatus('synced');
    return user;
  }

  async function signOut() {
    clearTimeout(saveTimer);
    try { await authFetch('/sign-out', { method: 'POST', body: '{}' }); } catch (_) { /* already signed out */ }
    user = null; jwt = null;
    setStatus('signed-out');
  }

  /** Returns the saved progress object, or null if this account has none yet. */
  async function load() {
    const rows = await rest('/progress?select=data,updated_at');
    return rows && rows[0] ? rows[0].data : null;
  }

  async function saveNow(data) {
    setStatus('saving');
    try {
      await rest('/progress', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ data, updated_at: new Date().toISOString() }),
      });
      setStatus('synced');
    } catch (err) {
      setStatus('error');
      throw err;
    }
  }

  // Debounced background save so typing in the editor doesn't spam the API.
  let saveTimer = null, pending = null;
  function queueSave(data) {
    if (!user) return;
    pending = data;
    setStatus('saving');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { saveNow(pending).catch(() => {}); }, 1500);
  }
  window.addEventListener('beforeunload', () => {
    if (user && pending && status === 'saving') {
      // Best effort: flush the last change using a keepalive request.
      const token = jwt;
      if (token) {
        fetch(REST_URL + '/progress', {
          method: 'POST', keepalive: true,
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({ data: pending, updated_at: new Date().toISOString() }),
        });
      }
    }
  });

  return {
    restore, signUp, signIn, signOut, load, saveNow, queueSave,
    get user() { return user; },
    get status() { return status; },
    onChange: (fn) => listeners.add(fn),
  };
})();
