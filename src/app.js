/* Intervio renderer: views for Dashboard, Learn, Practice, Mock Interview and Settings. */
(() => {
  // ---------------- Utilities ----------------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function md(text) {
    const blocks = [];
    let s = String(text ?? '').replace(/```[\w-]*\n?([\s\S]*?)```/g, (_, code) => {
      blocks.push(`<pre><code>${esc(code.replace(/\n$/, ''))}</code></pre>`);
      return `\u0000${blocks.length - 1}\u0000`;
    });
    s = esc(s)
      .replace(/`([^`\n]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
      .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>');
    const out = [];
    for (const para of s.split(/\n{2,}/)) {
      const lines = para.split('\n');
      if (lines.every(l => /^\s*([-*•]|\d+[.)])\s+/.test(l) || !l.trim())) {
        const ordered = /^\s*\d/.test(lines[0]);
        const items = lines.filter(l => l.trim()).map(l => `<li>${l.replace(/^\s*([-*•]|\d+[.)])\s+/, '')}</li>`).join('');
        out.push(ordered ? `<ol>${items}</ol>` : `<ul>${items}</ul>`);
      } else if (/^\u0000\d+\u0000$/.test(para.trim())) {
        out.push(para.trim());
      } else {
        out.push(`<p>${lines.join('<br>')}</p>`);
      }
    }
    return out.join('').replace(/\u0000(\d+)\u0000/g, (_, i) => blocks[+i]);
  }

  let toastTimer;
  function toast(msg, ms = 2600) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), ms);
  }

  const today = () => new Date().toISOString().slice(0, 10);
  function timeAgo(ts) {
    const d = (Date.now() - ts) / 1000;
    if (d < 60) return 'just now';
    if (d < 3600) return Math.floor(d / 60) + ' min ago';
    if (d < 86400) return Math.floor(d / 3600) + ' h ago';
    return new Date(ts).toLocaleDateString();
  }
  const scoreColor = (p) => p >= 75 ? 'var(--good)' : p >= 50 ? 'var(--warn)' : 'var(--bad)';

  // ---------------- Progress store ----------------
  const KEY = 'intervio:progress:v1';
  const Store = {
    data: (() => {
      try { return { lessons: {}, solved: {}, interviews: [], days: [], drafts: {}, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
      catch (_) { return { lessons: {}, solved: {}, interviews: [], days: [], drafts: {} }; }
    })(),
    save() { localStorage.setItem(KEY, JSON.stringify(this.data)); },
    touch() {
      const d = today();
      if (!this.data.days.includes(d)) { this.data.days.push(d); this.data.days = this.data.days.slice(-400); this.save(); }
    },
    streak() {
      const set = new Set(this.data.days);
      let n = 0;
      const d = new Date();
      if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
      while (set.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
      return n;
    },
  };

  const IS_WEB = window.intervio.platform === 'web';
  let SETTINGS = null;
  const PROVIDER_NAMES = { offline: 'Built-in (offline)', ollama: 'Ollama (local)', gemini: 'Google Gemini', openai: 'OpenAI-compatible' };
  function refreshAiStatus() {
    const s = SETTINGS;
    const detail = s.provider === 'ollama' ? s.ollama.model : s.provider === 'gemini' ? s.gemini.model : s.provider === 'openai' ? s.openai.model : 'no setup needed';
    $('#ai-status').innerHTML = `AI: <b>${esc(PROVIDER_NAMES[s.provider])}</b><br><span class="small">${esc(detail)}</span>`;
  }

  // ---------------- Router ----------------
  const view = $('#view');
  let cleanup = null;
  function go(name, params = {}) {
    if (cleanup) { try { cleanup(); } catch (_) { /* ignore */ } cleanup = null; }
    window.speechSynthesis && window.speechSynthesis.cancel();
    $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === name));
    view.className = 'view';
    view.scrollTop = 0;
    (VIEWS[name] || VIEWS.dashboard)(params);
  }
  $$('.nav-item').forEach(b => b.addEventListener('click', () => go(b.dataset.view)));

  // ---------------- Code editor ----------------
  function mountEditor(host, { value, lang, onChange, onRun }) {
    host.innerHTML = '<div class="editor-wrap"><div class="editor-gutter"></div><textarea class="editor" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea></div>';
    const ta = $('textarea', host);
    const gutter = $('.editor-gutter', host);
    let indent = lang === 'py' ? '    ' : '  ';
    const paint = () => {
      const lines = ta.value.split('\n').length;
      gutter.textContent = Array.from({ length: lines }, (_, i) => i + 1).join('\n');
      gutter.scrollTop = ta.scrollTop;
    };
    ta.value = value;
    paint();
    ta.addEventListener('input', () => { paint(); onChange && onChange(ta.value); });
    ta.addEventListener('scroll', () => { gutter.scrollTop = ta.scrollTop; });
    ta.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onRun && onRun(); return; }
      const { selectionStart: s, selectionEnd: en, value: v } = ta;
      if (e.key === 'Tab') {
        e.preventDefault();
        const lineStart = v.lastIndexOf('\n', s - 1) + 1;
        if (e.shiftKey) {
          if (v.slice(lineStart, lineStart + indent.length) === indent) {
            ta.setRangeText('', lineStart, lineStart + indent.length, 'preserve');
          }
        } else if (s !== en && v.slice(s, en).includes('\n')) {
          const block = v.slice(lineStart, en).replace(/^/gm, indent);
          ta.setRangeText(block, lineStart, en, 'select');
        } else {
          ta.setRangeText(indent, s, en, 'end');
        }
        ta.dispatchEvent(new Event('input'));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const lineStart = v.lastIndexOf('\n', s - 1) + 1;
        const line = v.slice(lineStart, s);
        let pad = line.match(/^\s*/)[0];
        if (/[{[(:]\s*$/.test(line)) pad += indent;
        ta.setRangeText('\n' + pad, s, en, 'end');
        ta.dispatchEvent(new Event('input'));
      }
    });
    return {
      get: () => ta.value,
      set: (v) => { ta.value = v; paint(); onChange && onChange(v); },
      setLang: (l) => { indent = l === 'py' ? '    ' : '  '; },
      focus: () => ta.focus(),
    };
  }

  function renderRun(out, res, { expected } = {}) {
    const parts = [];
    if (res.output) parts.push(`<div>${esc(res.output)}</div>`);
    if (!res.ok) parts.push(`<div class="err">${esc(res.error)}</div>`);
    if (res.ok && !res.output && !res.results) parts.push('<div class="hint">(no output — use console.log / print)</div>');
    if (expected !== undefined && res.ok) {
      const pass = (res.output || '').replace(/\r/g, '').trim() === expected.trim();
      parts.push(pass ? '<div class="ok">✔ Output matches — exercise complete!</div>'
        : `<div class="hint">Expected output:\n${esc(expected)}</div>`);
      out.innerHTML = parts.join('');
      return pass;
    }
    out.innerHTML = parts.join('');
    return res.ok;
  }

  // ---------------- Views ----------------
  const allLessons = () => window.TRACKS.flatMap(t => t.lessons.map(l => ({ ...l, track: t })));

  const VIEWS = {
    // ===== Dashboard =====
    dashboard() {
      const d = Store.data;
      const lessons = allLessons();
      const doneLessons = lessons.filter(l => d.lessons[l.id]).length;
      const solved = Object.keys(d.solved).length;
      const scored = d.interviews.filter(i => typeof i.report?.overall === 'number');
      const avg = scored.length ? Math.round(scored.reduce((a, i) => a + i.report.overall, 0) / scored.length) : null;
      const next = lessons.find(l => !d.lessons[l.id]);
      const nextProblem = window.PROBLEMS.find(p => !d.solved[p.id]);
      const hour = new Date().getHours();
      const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

      view.innerHTML = `
        <div class="hero">
          <h1>${greet}! Ready to ace your next interview? 🚀</h1>
          <p class="muted">Learn a language, work out on coding problems, then test yourself in a realistic AI mock interview. Everything here is free.</p>
          <div class="row" style="margin-top:14px">
            <button class="btn primary" data-go="interview">🎤 Start a mock interview</button>
            <button class="btn" data-go="practice">💪 Practice a problem</button>
            <button class="btn" data-go="learn">📚 Continue learning</button>
          </div>
        </div>
        <div class="grid cols-4" style="margin-bottom:18px">
          <div class="card stat"><div class="num">${doneLessons}<span class="muted small"> / ${lessons.length}</span></div><div class="lbl">Lessons completed</div></div>
          <div class="card stat"><div class="num">${solved}<span class="muted small"> / ${window.PROBLEMS.length}</span></div><div class="lbl">Problems solved</div></div>
          <div class="card stat"><div class="num">${d.interviews.length}</div><div class="lbl">Mock interviews${avg !== null ? ` · avg ${avg}%` : ''}</div></div>
          <div class="card stat"><div class="num">${Store.streak()} 🔥</div><div class="lbl">Day streak</div></div>
        </div>
        <div class="grid cols-2">
          <div class="card">
            <h3>Up next</h3>
            ${next ? `<div class="list-item"><span class="track-dot" style="background:${next.track.color}"></span><div class="spacer"><b>${esc(next.title)}</b><div class="muted small">${esc(next.track.name)} · ${next.minutes} min</div></div><button class="btn sm" data-lesson="${next.track.id}:${next.id}">Open</button></div>`
              : '<div class="list-item">🎉 You finished every lesson!</div>'}
            ${nextProblem ? `<div class="list-item"><span>💪</span><div class="spacer"><b>${esc(nextProblem.title)}</b><div class="muted small">${nextProblem.difficulty} · ${nextProblem.tags.join(', ')}</div></div><button class="btn sm" data-problem="${nextProblem.id}">Solve</button></div>`
              : '<div class="list-item">🏆 You solved every problem!</div>'}
            <h3 style="margin-top:16px">Learning tracks</h3>
            ${window.TRACKS.map(t => {
              const n = t.lessons.filter(l => d.lessons[l.id]).length;
              return `<div style="margin:10px 0"><div class="row small"><span class="track-dot" style="background:${t.color}"></span>${esc(t.name)}<span class="spacer"></span><span class="muted">${n}/${t.lessons.length}</span></div><div class="progress" style="margin-top:5px"><div style="width:${(n / t.lessons.length) * 100}%"></div></div></div>`;
            }).join('')}
          </div>
          <div class="card">
            <h3>Recent mock interviews</h3>
            ${d.interviews.length ? d.interviews.slice(-6).reverse().map(i => `
              <div class="list-item">
                <span style="font-size:20px">${i.role.icon}</span>
                <div class="spacer"><b>${esc(i.role.name)}</b><div class="muted small">${esc(i.level)} · ${timeAgo(i.startedAt)}</div></div>
                ${typeof i.report?.overall === 'number' ? `<b style="color:${scoreColor(i.report.overall)}">${i.report.overall}%</b>` : ''}
                <button class="btn sm" data-report="${i.id}">View</button>
              </div>`).join('') : '<div class="empty">No interviews yet. Take your first one — it only takes 10 minutes.</div>'}
          </div>
        </div>`;
      view.addEventListener('click', dashClicks);
      cleanup = () => view.removeEventListener('click', dashClicks);
    },

    // ===== Learn =====
    learn({ trackId } = {}) {
      const track = window.TRACKS.find(t => t.id === trackId);
      if (!track) {
        view.innerHTML = `
          <div class="page-head"><div><h1>Learn</h1><p>Short lessons with runnable examples and a mini exercise at the end of each.</p></div></div>
          <div class="grid cols-3">
            ${window.TRACKS.map(t => {
              const n = t.lessons.filter(l => Store.data.lessons[l.id]).length;
              return `<div class="card click" data-track="${t.id}">
                <div class="row"><span class="track-dot" style="background:${t.color};width:14px;height:14px"></span><h2 style="margin:0">${esc(t.name)}</h2></div>
                <p class="muted" style="margin-top:8px">${esc(t.blurb)}</p>
                <div class="row small muted"><span>${t.lessons.length} lessons</span><span class="spacer"></span><span>${n}/${t.lessons.length} done</span></div>
                <div class="progress" style="margin-top:6px"><div style="width:${(n / t.lessons.length) * 100}%"></div></div>
              </div>`;
            }).join('')}
          </div>`;
        $$('[data-track]').forEach(c => c.addEventListener('click', () => go('learn', { trackId: c.dataset.track })));
        return;
      }
      view.innerHTML = `
        <div class="page-head"><div><button class="btn ghost sm" id="back">← All tracks</button><h1 style="margin-top:8px">${esc(track.name)}</h1><p>${esc(track.blurb)}</p></div></div>
        <div class="card lesson-list">
          ${track.lessons.map((l, i) => `
            <div class="lesson-row" data-lesson="${l.id}">
              <div class="lesson-num ${Store.data.lessons[l.id] ? 'done' : ''}">${Store.data.lessons[l.id] ? '✓' : i + 1}</div>
              <div class="spacer"><b>${esc(l.title)}</b></div>
              <span class="muted small">${l.minutes} min</span>
            </div>`).join('')}
        </div>`;
      $('#back').onclick = () => go('learn');
      $$('[data-lesson]').forEach(r => r.addEventListener('click', () => go('lesson', { trackId: track.id, lessonId: r.dataset.lesson })));
    },

    lesson({ trackId, lessonId }) {
      const track = window.TRACKS.find(t => t.id === trackId);
      const idx = track.lessons.findIndex(l => l.id === lessonId);
      const l = track.lessons[idx];
      const draftKey = 'lesson:' + l.id;
      const done = () => !!Store.data.lessons[l.id];
      $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === 'learn'));
      view.className = 'view full';
      view.innerHTML = `
        <div class="topbar">
          <button class="btn ghost sm" id="back">← ${esc(track.name)}</button>
          <span class="title">${idx + 1}. ${esc(l.title)}</span>
          <span id="done-pill">${done() ? '<span class="pill done">Completed</span>' : ''}</span>
          <span class="spacer"></span>
          <button class="btn sm" id="prev" ${idx === 0 ? 'disabled' : ''}>← Prev</button>
          <button class="btn sm" id="next" ${idx === track.lessons.length - 1 ? 'disabled' : ''}>Next →</button>
        </div>
        <div class="workspace">
          <div class="pane left lesson-body">
            <h2>${esc(l.title)}</h2>
            ${l.body}
            <h3 style="margin-top:16px">Example</h3>
            <pre><code>${esc(l.code)}</code></pre>
            <button class="btn sm" id="load-example">Load example into editor</button>
            <div class="exercise">
              <h3>🏋️ Exercise</h3>
              <p>${l.exercise.task}</p>
              <div class="row"><button class="btn sm" id="load-starter">Reset to starter</button><button class="btn sm ghost" id="show-sol">Show solution</button></div>
            </div>
          </div>
          <div class="pane right">
            <div class="row">
              <span class="pill">${track.lang === 'py' ? 'Python' : 'JavaScript'}</span>
              <span class="muted small">Ctrl+Enter to run</span>
              <span class="spacer"></span>
              <button class="btn" id="run">▶ Run</button>
              <button class="btn primary" id="check">✔ Check exercise</button>
            </div>
            <div id="editor" style="flex:1;display:flex;min-height:0"></div>
            <div class="output" id="out"><span class="hint">Output appears here.</span></div>
          </div>
        </div>`;
      const out = $('#out');
      const ed = mountEditor($('#editor'), {
        value: Store.data.drafts[draftKey] ?? l.exercise.starter,
        lang: track.lang,
        onChange: (v) => { Store.data.drafts[draftKey] = v; Store.save(); },
        onRun: () => run(false),
      });
      $('.editor-wrap').style.flex = '1';
      let busy = false;
      async function run(check) {
        if (busy) return;
        busy = true;
        out.innerHTML = '<span class="hint">Running…</span>';
        const res = await window.Runner.run(track.lang, { mode: 'run', code: ed.get() }, (m) => { out.innerHTML = `<span class="hint">${esc(m)}</span>`; });
        busy = false;
        Store.touch();
        if (!check) { renderRun(out, res); return; }
        const pass = renderRun(out, res, { expected: l.exercise.expected });
        if (pass && !done()) {
          Store.data.lessons[l.id] = Date.now(); Store.save();
          $('#done-pill').innerHTML = '<span class="pill done">Completed</span>';
          toast('🎉 Lesson complete!');
        }
      }
      $('#run').onclick = () => run(false);
      $('#check').onclick = () => run(true);
      $('#load-example').onclick = () => ed.set(l.code);
      $('#load-starter').onclick = () => ed.set(l.exercise.starter);
      $('#show-sol').onclick = () => { if (confirm('Show the solution? Try it yourself first — that is how it sticks!')) ed.set(l.exercise.solution); };
      $('#back').onclick = () => go('learn', { trackId });
      $('#prev').onclick = () => go('lesson', { trackId, lessonId: track.lessons[idx - 1].id });
      $('#next').onclick = () => go('lesson', { trackId, lessonId: track.lessons[idx + 1].id });
      if (track.lang === 'py') window.Runner.warmPython();
    },

    // ===== Practice =====
    practice({ filter = 'All' } = {}) {
      const list = window.PROBLEMS.filter(p => filter === 'All' || p.difficulty === filter);
      view.innerHTML = `
        <div class="page-head">
          <div><h1>Practice</h1><p>Interview-style coding workouts. Solve them in JavaScript or Python — your code is checked against test cases.</p></div>
          <div class="seg">${['All', 'Easy', 'Medium', 'Hard'].map(f => `<button class="${f === filter ? 'on' : ''}" data-f="${f}">${f}</button>`).join('')}</div>
        </div>
        <div class="card" style="padding:6px 18px">
          ${list.map(p => `
            <div class="list-item click" data-problem="${p.id}" style="cursor:pointer">
              <span style="width:20px">${Store.data.solved[p.id] ? '✅' : '⬜'}</span>
              <div class="spacer"><b>${esc(p.title)}</b><div class="muted small">${p.tags.join(' · ')}</div></div>
              <span class="pill ${p.difficulty}">${p.difficulty}</span>
            </div>`).join('')}
        </div>`;
      $$('[data-f]').forEach(b => b.onclick = () => go('practice', { filter: b.dataset.f }));
      $$('[data-problem]').forEach(r => r.onclick = () => go('problem', { id: r.dataset.problem }));
    },

    problem({ id }) {
      const p = window.PROBLEMS.find(x => x.id === id);
      let lang = Store.data.lastLang || 'js';
      const dk = () => `problem:${p.id}:${lang}`;
      $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === 'practice'));
      view.className = 'view full';
      view.innerHTML = `
        <div class="topbar">
          <button class="btn ghost sm" id="back">← Problems</button>
          <span class="title">${esc(p.title)}</span>
          <span class="pill ${p.difficulty}">${p.difficulty}</span>
          <span id="solved-pill">${Store.data.solved[p.id] ? '<span class="pill done">Solved</span>' : ''}</span>
          <span class="spacer"></span>
          <div class="seg"><button data-lang="js">JavaScript</button><button data-lang="py">Python</button></div>
        </div>
        <div class="workspace">
          <div class="pane left lesson-body">
            <h2>${esc(p.title)}</h2>
            <div class="row wrap" style="margin-bottom:10px">${p.tags.map(t => `<span class="pill">${esc(t)}</span>`).join('')}</div>
            ${p.description}
            <h3 style="margin-top:14px">Example tests</h3>
            <div id="examples"></div>
            <div class="row wrap" style="margin-top:12px">
              <button class="btn sm" id="hint">💡 Hint</button>
              <button class="btn sm" id="ai-hint">🤖 Ask AI for a hint</button>
              <button class="btn sm ghost" id="solution">Show solution</button>
            </div>
            <div id="hint-box"></div>
          </div>
          <div class="pane right">
            <div class="row">
              <span class="muted small">Ctrl+Enter to run tests</span>
              <span class="spacer"></span>
              <button class="btn sm ghost" id="reset">Reset</button>
              <button class="btn primary" id="run">▶ Run tests</button>
            </div>
            <div id="editor" style="flex:1;display:flex;min-height:0"></div>
            <div class="output" id="out"><span class="hint">Run your code to see test results.</span></div>
          </div>
        </div>`;
      const out = $('#out');
      const ed = mountEditor($('#editor'), {
        value: Store.data.drafts[dk()] ?? p.starter[lang], lang,
        onChange: (v) => { Store.data.drafts[dk()] = v; Store.save(); },
        onRun: () => runTests(),
      });
      $('.editor-wrap').style.flex = '1';
      const paintLang = () => {
        $$('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
        $('#examples').innerHTML = p.tests.slice(0, 2).map(t =>
          `<pre><code>${esc(p.fn[lang])}(${esc(t.args.map(a => JSON.stringify(a)).join(', '))})\n→ ${esc(JSON.stringify(t.expected))}</code></pre>`).join('');
      };
      paintLang();
      $$('[data-lang]').forEach(b => b.onclick = () => {
        if (b.dataset.lang === lang) return;
        lang = b.dataset.lang; Store.data.lastLang = lang; Store.save();
        ed.setLang(lang); ed.set(Store.data.drafts[dk()] ?? p.starter[lang]); paintLang();
        if (lang === 'py') window.Runner.warmPython();
        out.innerHTML = '<span class="hint">Run your code to see test results.</span>';
      });
      if (lang === 'py') window.Runner.warmPython();

      let busy = false;
      async function runTests() {
        if (busy) return;
        busy = true;
        $('#run').disabled = true;
        out.innerHTML = '<span class="hint">Running tests…</span>';
        const res = await window.Runner.run(lang, { mode: 'test', code: ed.get(), fnName: p.fn[lang], tests: p.tests },
          (m) => { out.innerHTML = `<span class="hint">${esc(m)}</span>`; });
        busy = false;
        $('#run').disabled = false;
        Store.touch();
        if (!res.ok) { renderRun(out, res); return; }
        const passed = res.results.filter(r => r.pass).length;
        const all = passed === res.results.length;
        out.innerHTML = (res.output ? `<div class="hint">Console:\n${esc(res.output)}\n\n</div>` : '') +
          `<div class="${all ? 'ok' : 'err'}"><b>${all ? '✔ All tests passed!' : `${passed}/${res.results.length} tests passed`}</b></div>` +
          res.results.map((r, i) => `<div class="test-row"><span class="${r.pass ? 'ok' : 'err'}">${r.pass ? '✔' : '✖'} Test ${i + 1}</span>  ` +
            `<span class="hint">${esc(p.fn[lang])}(${esc(r.args.map(a => JSON.stringify(a)).join(', '))})</span>` +
            (r.pass ? '' : `<div>expected <b>${esc(JSON.stringify(r.expected))}</b>, ${r.error ? `<span class="err">error: ${esc(r.error)}</span>` : `got <b>${esc(JSON.stringify(r.got))}</b>`}</div>`) +
            '</div>').join('');
        if (all && !Store.data.solved[p.id]) {
          Store.data.solved[p.id] = { lang, at: Date.now() }; Store.save();
          $('#solved-pill').innerHTML = '<span class="pill done">Solved</span>';
          toast('🏆 Problem solved!');
        }
      }
      $('#run').onclick = runTests;
      $('#reset').onclick = () => { if (confirm('Reset your code to the starter template?')) ed.set(p.starter[lang]); };
      $('#hint').onclick = () => { $('#hint-box').innerHTML = `<div class="exercise">💡 ${esc(p.hint)}</div>`; };
      $('#solution').onclick = () => { if (confirm('Show the full solution? Give it a real try first!')) ed.set(p.solution[lang]); };
      $('#ai-hint').onclick = async () => {
        if (SETTINGS.provider === 'offline') {
          $('#hint-box').innerHTML = `<div class="exercise">💡 ${esc(p.hint)}<p class="muted small" style="margin-top:8px">Connect a free AI provider in Settings to get personalised hints about your own code.</p></div>`;
          return;
        }
        $('#hint-box').innerHTML = '<div class="exercise"><span class="typing"><span></span><span></span><span></span></span> Thinking…</div>';
        try {
          const text = await window.Interview.hint(p, lang, ed.get());
          $('#hint-box').innerHTML = `<div class="exercise">🤖 ${md(text)}</div>`;
        } catch (err) {
          $('#hint-box').innerHTML = `<div class="exercise err">⚠ ${esc(err.message)}</div>`;
        }
      };
      $('#back').onclick = () => go('practice');
    },

    // ===== Mock interview =====
    interview() {
      const prov = SETTINGS.provider;
      let roleId = Store.data.lastRole || 'frontend';
      view.innerHTML = `
        <div class="page-head"><div><h1>Mock Interview</h1><p>A realistic interview with an AI interviewer. Answer like you would out loud — you get a scored feedback report at the end.</p></div></div>
        <div class="card" style="margin-bottom:14px">
          <div class="row"><b>Interviewer:</b> <span>${esc(PROVIDER_NAMES[prov])}</span>
          ${prov === 'offline' ? '<span class="muted small">— works offline. For a smarter, conversational interviewer connect a free AI in Settings.</span>' : ''}
          <span class="spacer"></span><button class="btn sm" data-go="settings">Change</button></div>
        </div>
        <h3>1. Choose a role</h3>
        <div class="grid cols-4" id="roles">
          ${window.INTERVIEW_ROLES.map(r => `<div class="card click role-card ${r.id === roleId ? 'selected' : ''}" data-role="${r.id}">
            <div class="role-ico">${r.icon}</div><b>${esc(r.name)}</b><div class="muted small">${esc(r.desc)}</div></div>`).join('')}
        </div>
        <div class="grid cols-3" style="margin-top:18px">
          <label class="field"><span>2. Experience level</span>
            <select class="input" id="level">${Object.entries(window.Interview.LEVELS).map(([k, v]) => `<option value="${k}" ${k === (Store.data.lastLevel || 'junior') ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label>
          <label class="field"><span>3. Number of questions</span>
            <select class="input" id="count">${[3, 5, 7].map(n => `<option ${n === 5 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
          <label class="field"><span>Focus (optional${prov === 'offline' ? ', AI providers only' : ''})</span>
            <input class="input" id="focus" placeholder="e.g. React hooks, system design" ${prov === 'offline' ? 'disabled' : ''}/></label>
        </div>
        <button class="btn primary" id="start" style="margin-top:4px">🎤 Start interview</button>
        <h3 style="margin-top:28px">Past interviews</h3>
        <div class="card" style="padding:6px 18px">
          ${Store.data.interviews.length ? Store.data.interviews.slice().reverse().map(i => `
            <div class="list-item">
              <span style="font-size:20px">${i.role.icon}</span>
              <div class="spacer"><b>${esc(i.role.name)}</b><div class="muted small">${esc(i.level)} · ${i.count} questions · ${esc(PROVIDER_NAMES[i.provider] || i.provider)} · ${timeAgo(i.startedAt)}</div></div>
              ${typeof i.report?.overall === 'number' ? `<b style="color:${scoreColor(i.report.overall)}">${i.report.overall}%</b>` : ''}
              <button class="btn sm" data-report="${i.id}">View report</button>
              <button class="btn sm ghost danger" data-del="${i.id}" title="Delete">✕</button>
            </div>`).join('') : '<div class="empty">Your interview reports will show up here.</div>'}
        </div>`;
      $$('[data-role]').forEach(c => c.onclick = () => {
        roleId = c.dataset.role;
        $$('[data-role]').forEach(x => x.classList.toggle('selected', x === c));
      });
      $$('[data-report]').forEach(b => b.onclick = () => go('report', { id: b.dataset.report }));
      $$('[data-del]').forEach(b => b.onclick = () => {
        if (!confirm('Delete this interview report?')) return;
        Store.data.interviews = Store.data.interviews.filter(i => i.id !== b.dataset.del); Store.save(); go('interview');
      });
      $('[data-go]').onclick = () => go('settings');
      $('#start').onclick = () => {
        const level = $('#level').value;
        Store.data.lastRole = roleId; Store.data.lastLevel = level; Store.save();
        go('session', { roleId, level, count: +$('#count').value, focus: $('#focus').value.trim() });
      };
    },

    session(opts) {
      $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === 'interview'));
      const session = window.Interview.create({ ...opts, provider: SETTINGS.provider });
      view.className = 'view full';
      view.innerHTML = `
        <div class="topbar">
          <span style="font-size:20px">${session.role.icon}</span>
          <span class="title">${esc(session.role.name)} interview</span>
          <span class="pill">${esc(window.Interview.LEVELS[session.level])}</span>
          <span class="pill" id="qcount">Question 1 / ${session.count}</span>
          <span class="spacer"></span>
          <span class="mono muted" id="timer">00:00</span>
          <button class="btn sm" id="speak" title="Read interviewer messages aloud">${SETTINGS.speakQuestions ? '🔊' : '🔈'}</button>
          <button class="btn sm danger" id="end">End</button>
        </div>
        <div class="chat" id="chat"></div>
        <div class="composer" id="composer">
          <textarea class="input" id="answer" placeholder="Type your answer… (Ctrl+Enter to send)" disabled></textarea>
          <button class="btn primary" id="send" disabled>Send</button>
        </div>`;
      const chat = $('#chat');
      let speak = SETTINGS.speakQuestions;
      const started = Date.now();
      const timer = setInterval(() => {
        const s = Math.floor((Date.now() - started) / 1000);
        $('#timer').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
      }, 1000);
      cleanup = () => clearInterval(timer);

      function say(text) {
        if (!speak || !window.speechSynthesis) return;
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text.replace(/[*`#_]/g, ''));
        u.rate = 1.02;
        speechSynthesis.speak(u);
      }
      function addMsg(from, text) {
        const div = document.createElement('div');
        div.className = 'msg ' + from;
        div.innerHTML = `<div class="who">${from === 'ai' ? 'Interviewer' : 'You'}</div>${md(text)}`;
        chat.appendChild(div);
        chat.scrollTop = chat.scrollHeight;
        if (from === 'ai') say(text);
        return div;
      }
      function typing(on) {
        const t = $('#typing');
        if (on && !t) {
          const d = document.createElement('div');
          d.className = 'msg ai'; d.id = 'typing';
          d.innerHTML = '<div class="typing"><span></span><span></span><span></span></div>';
          chat.appendChild(d); chat.scrollTop = chat.scrollHeight;
        } else if (!on && t) t.remove();
      }
      function setInput(enabled) {
        $('#answer').disabled = !enabled; $('#send').disabled = !enabled;
        if (enabled) $('#answer').focus();
      }
      function showError(err, retry) {
        const d = addMsg('ai', `⚠ ${err.message || err}`);
        d.style.borderColor = 'var(--bad)';
        const b = document.createElement('button');
        b.className = 'btn sm'; b.textContent = 'Retry'; b.style.marginTop = '8px';
        b.onclick = () => { d.remove(); retry(); };
        d.appendChild(b);
      }
      function saveSession() {
        const { messages, items, offlineScores, ...rest } = session;
        Store.data.interviews.push(rest);
        Store.data.interviews = Store.data.interviews.slice(-100);
        Store.touch(); Store.save();
      }
      async function start() {
        typing(true);
        try {
          const text = await window.Interview.begin(session);
          typing(false); addMsg('ai', text); setInput(true);
        } catch (err) { typing(false); showError(err, start); }
      }
      async function finishReport() {
        typing(true);
        try {
          const r = await window.Interview.finish(session);
          typing(false); done(r);
        } catch (err) { typing(false); showError(err, finishReport); }
      }
      function done(r) {
        addMsg('ai', r.text);
        saveSession();
        clearInterval(timer);
        $('#composer').innerHTML = `<span class="muted">Interview complete.</span><span class="spacer"></span><button class="btn primary" id="view-report">View feedback report →</button>`;
        $('#view-report').onclick = () => go('report', { id: session.id });
        $('#end').remove();
      }
      async function send() {
        const text = $('#answer').value.trim();
        if (!text) return;
        $('#answer').value = '';
        addMsg('me', text);
        setInput(false);
        typing(true);
        try {
          const r = await window.Interview.answer(session, text);
          typing(false);
          if (r.done) return done(r);
          addMsg('ai', r.text);
          $('#qcount').textContent = `Question ${session.answered + 1} / ${session.count}`;
          setInput(true);
        } catch (err) {
          typing(false);
          if (session.answered >= session.count) { showError(err, finishReport); return; }
          chat.lastChild.remove(); // remove my message; it will be re-sent
          $('#answer').value = text;
          showError(err, () => send());
          setInput(true);
        }
      }
      $('#send').onclick = send;
      $('#answer').addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); send(); } });
      $('#speak').onclick = () => {
        speak = !speak; $('#speak').textContent = speak ? '🔊' : '🔈';
        if (!speak) speechSynthesis.cancel();
      };
      $('#end').onclick = () => {
        if (session.answered === 0) { go('interview'); return; }
        if (!confirm('End the interview now and get feedback on the questions answered so far?')) return;
        session.count = session.answered;
        if (session.items) session.items = session.items.slice(0, session.answered);
        setInput(false);
        finishReport();
      };
      start();
    },

    report({ id }) {
      $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === 'interview'));
      const s = Store.data.interviews.find(i => i.id === id);
      if (!s) return go('interview');
      const r = s.report || {};
      const pct = typeof r.overall === 'number' ? r.overall : null;
      const dur = s.finishedAt ? Math.round((s.finishedAt - s.startedAt) / 60000) : null;
      view.innerHTML = `
        <div class="page-head"><div><button class="btn ghost sm" id="back">← Mock interviews</button>
          <h1 style="margin-top:8px">${s.role.icon} ${esc(s.role.name)} — feedback report</h1>
          <p>${esc(window.Interview.LEVELS[s.level] || s.level)} · ${s.count} questions · ${esc(PROVIDER_NAMES[s.provider] || s.provider)} · ${new Date(s.startedAt).toLocaleString()}${dur !== null ? ` · ${dur} min` : ''}</p></div>
          <button class="btn primary" id="again">🔁 Retake</button></div>
        <div class="card row" style="gap:24px;align-items:center;margin-bottom:14px">
          ${pct !== null ? `<div class="score-ring" style="--p:${pct};--c:${scoreColor(pct)}"><div>${pct}</div></div>` : ''}
          <div class="spacer">${md(r.summary || '')}${r.note ? `<p class="muted small">${esc(r.note)}</p>` : ''}</div>
        </div>
        ${(r.strengths?.length || r.improvements?.length) ? `<div class="grid cols-2" style="margin-bottom:14px">
          <div class="card"><h3>✅ Strengths</h3><ul>${(r.strengths || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
          <div class="card"><h3>🎯 To improve</h3><ul>${(r.improvements || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
        </div>` : ''}
        ${r.perQuestion?.length ? `<div class="card"><h3>Question by question</h3>
          ${r.perQuestion.map((q, i) => `<div class="qa">
            <div class="row"><b class="spacer">${i + 1}. ${esc(q.question)}</b><span class="score" style="color:${scoreColor((q.score || 0) * 10)}">${q.score ?? '–'}/10</span></div>
            <p class="muted" style="margin-top:6px">${esc(q.feedback || '')}</p>
            ${q.idealAnswer ? `<details><summary>Model answer</summary><p style="margin-top:6px">${esc(q.idealAnswer)}</p></details>` : ''}
          </div>`).join('')}</div>` : ''}
        <div class="card" style="margin-top:14px"><details><summary>Full transcript</summary>
          <div style="margin-top:10px">${(s.transcript || []).map(m => `<p><b>${m.from === 'ai' ? 'Interviewer' : 'You'}:</b></p>${md(m.text)}`).join('')}</div>
        </details></div>`;
      $('#back').onclick = () => go('interview');
      $('#again').onclick = () => go('session', { roleId: s.role.id, level: s.level, count: s.count, focus: s.focus });
    },

    // ===== Settings =====
    async settings() {
      const s = JSON.parse(JSON.stringify(SETTINGS));
      const providers = [
        { id: 'offline', title: 'Built-in interviewer (offline)', desc: 'Works instantly with no setup or internet. Uses a curated question bank and keyword-based scoring.', tag: 'Free · No setup' },
        { id: 'ollama', title: 'Ollama — local AI on your computer', desc: 'Runs open models (Llama, Qwen, Gemma…) on your own machine. Completely free, private and works offline after download.', tag: 'Free · Private' },
        { id: 'gemini', title: 'Google Gemini', desc: 'Strong AI with a generous free tier. Get a free API key from Google AI Studio.', tag: 'Free tier' },
        { id: 'openai', title: 'OpenAI-compatible (Groq, OpenRouter…)', desc: 'Any OpenAI-compatible API. Groq and OpenRouter offer free tiers / free models.', tag: 'Free tiers available' },
      ];
      view.innerHTML = `
        <div class="page-head"><div><h1>Settings</h1><p>Choose who runs your mock interviews. Every option below can be used for free.</p></div></div>
        <div class="stack" style="max-width:860px">
          ${providers.map(p => `<div class="card">
            <label class="provider"><input type="radio" name="prov" value="${p.id}" ${s.provider === p.id ? 'checked' : ''}/>
              <div><div class="row"><b>${p.title}</b><span class="pill">${p.tag}</span></div><div class="muted">${p.desc}</div></div></label>
            <div class="provider-config" data-cfg="${p.id}" ${s.provider === p.id ? '' : 'hidden'}></div>
          </div>`).join('')}
          <div class="card">
            <label class="switch"><input type="checkbox" id="speakq" ${s.speakQuestions ? 'checked' : ''}/> Read interviewer questions aloud (text-to-speech)</label>
          </div>
          <div class="row"><button class="btn primary" id="save">Save settings</button><button class="btn" id="test">Test connection</button><span id="test-out" class="muted"></span></div>
          <div class="card">
            <h3>Your data</h3>
            <p class="muted">${IS_WEB ? 'Progress and API keys are stored only in this browser (local storage) and keys are sent only to the provider you pick. Use a private device for API keys.' : "Progress is stored only on this computer. API keys are encrypted with your operating system's keychain."}</p>
            <div class="row"><button class="btn sm" id="export">Export progress</button><button class="btn sm danger" id="reset-all">Reset all progress</button></div>
          </div>
        </div>`;

      const cfg = {
        offline: () => '<p class="muted small">Nothing to configure. 🎉</p>',
        ollama: () => `
          <ol class="small muted"><li>Install Ollama from <a href="https://ollama.com/download" target="_blank">ollama.com/download</a></li>
          <li>In a terminal run: <code>ollama pull llama3.2</code> (≈2 GB; or <code>qwen2.5:7b</code> / <code>gemma3</code> for better answers)</li>
          ${IS_WEB ? `<li>Allow this website to talk to Ollama: set the environment variable <code>OLLAMA_ORIGINS=${esc(location.origin)}</code> and restart Ollama.</li>` : ''}
          <li>Click "Detect models" and pick one.</li></ol>
          <div class="grid cols-2">
            <label class="field"><span>Server URL</span><input class="input" id="ollama-url" value="${esc(s.ollama.baseUrl)}"/></label>
            <label class="field"><span>Model</span><div class="row"><input class="input" id="ollama-model" list="ollama-list" value="${esc(s.ollama.model)}"/><button class="btn sm" id="detect">Detect models</button></div><datalist id="ollama-list"></datalist></label>
          </div>`,
        gemini: () => `
          <p class="small muted">Get a free key at <a href="https://aistudio.google.com/apikey" target="_blank">aistudio.google.com/apikey</a> (Google account required).</p>
          <div class="grid cols-2">
            <label class="field"><span>API key ${s.gemini.hasKey ? '(saved — leave blank to keep)' : ''}</span><input class="input" type="password" id="gemini-key" placeholder="${s.gemini.hasKey ? '••••••••••••' : 'AIza…'}"/></label>
            <label class="field"><span>Model</span><input class="input" id="gemini-model" value="${esc(s.gemini.model)}"/></label>
          </div>
          ${s.gemini.hasKey ? '<button class="btn sm ghost danger" id="gemini-clear">Remove saved key</button>' : ''}`,
        openai: () => `
          <div class="row wrap small" style="margin-bottom:10px"><span class="muted">Presets:</span>
            <button class="btn sm" data-preset="groq">Groq (free tier)</button>
            <button class="btn sm" data-preset="openrouter">OpenRouter (free models)</button>
            <button class="btn sm" data-preset="openai">OpenAI</button></div>
          <p class="small muted">Free keys: <a href="https://console.groq.com/keys" target="_blank">console.groq.com/keys</a> · <a href="https://openrouter.ai/keys" target="_blank">openrouter.ai/keys</a></p>
          <div class="grid cols-2">
            <label class="field"><span>Base URL</span><input class="input" id="oa-url" value="${esc(s.openai.baseUrl)}"/></label>
            <label class="field"><span>Model</span><input class="input" id="oa-model" value="${esc(s.openai.model)}"/></label>
            <label class="field"><span>API key ${s.openai.hasKey ? '(saved — leave blank to keep)' : ''}</span><input class="input" type="password" id="oa-key" placeholder="${s.openai.hasKey ? '••••••••••••' : 'sk-… / gsk_…'}"/></label>
          </div>
          ${s.openai.hasKey ? '<button class="btn sm ghost danger" id="oa-clear">Remove saved key</button>' : ''}`,
      };
      $$('[data-cfg]').forEach(el => { el.innerHTML = cfg[el.dataset.cfg](); });
      $$('input[name=prov]').forEach(r => r.onchange = () => {
        $$('[data-cfg]').forEach(el => { el.hidden = el.dataset.cfg !== r.value; });
      });
      const clear = { gemini: false, openai: false };
      if ($('#gemini-clear')) $('#gemini-clear').onclick = () => { clear.gemini = true; toast('Key will be removed when you save.'); };
      if ($('#oa-clear')) $('#oa-clear').onclick = () => { clear.openai = true; toast('Key will be removed when you save.'); };
      const presets = {
        groq: ['https://api.groq.com/openai/v1', 'llama-3.3-70b-versatile'],
        openrouter: ['https://openrouter.ai/api/v1', 'meta-llama/llama-3.3-70b-instruct:free'],
        openai: ['https://api.openai.com/v1', 'gpt-4o-mini'],
      };
      $$('[data-preset]').forEach(b => b.onclick = () => { const [u, m] = presets[b.dataset.preset]; $('#oa-url').value = u; $('#oa-model').value = m; });
      $('#detect').onclick = async () => {
        const res = await window.intervio.ollamaModels($('#ollama-url').value);
        if (!res.ok) { toast('⚠ ' + res.error, 5000); return; }
        if (!res.models.length) { toast('Ollama is running but has no models. Run: ollama pull llama3.2', 5000); return; }
        $('#ollama-list').innerHTML = res.models.map(m => `<option value="${esc(m)}">`).join('');
        if (!res.models.includes($('#ollama-model').value)) $('#ollama-model').value = res.models[0];
        toast(`Found ${res.models.length} model(s): ${res.models.join(', ')}`, 4000);
      };
      const collect = () => ({
        provider: $('input[name=prov]:checked').value,
        speakQuestions: $('#speakq').checked,
        ollama: { baseUrl: $('#ollama-url').value.trim(), model: $('#ollama-model').value.trim() },
        gemini: { model: $('#gemini-model').value.trim(), apiKey: $('#gemini-key').value.trim(), clearKey: clear.gemini },
        openai: { baseUrl: $('#oa-url').value.trim(), model: $('#oa-model').value.trim(), apiKey: $('#oa-key').value.trim(), clearKey: clear.openai },
      });
      $('#save').onclick = async () => {
        SETTINGS = await window.intervio.saveSettings(collect());
        refreshAiStatus();
        toast('✔ Settings saved');
        go('settings');
      };
      $('#test').onclick = async () => {
        const c = collect();
        if (c.provider === 'offline') { $('#test-out').textContent = '✔ The built-in interviewer is always available.'; return; }
        $('#test-out').textContent = 'Testing…';
        const res = await window.intervio.testAI(c);
        $('#test-out').innerHTML = res.ok ? `<span style="color:var(--good)">✔ Connected: "${esc(res.text.slice(0, 80))}"</span>` : `<span style="color:var(--bad)">✖ ${esc(res.error)}</span>`;
      };
      $('#export').onclick = () => {
        const blob = new Blob([JSON.stringify(Store.data, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = `intervio-progress-${today()}.json`; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      };
      $('#reset-all').onclick = () => {
        if (!confirm('Delete all lessons, solved problems, drafts and interview reports? This cannot be undone.')) return;
        Store.data = { lessons: {}, solved: {}, interviews: [], days: [], drafts: {} }; Store.save();
        toast('Progress reset');
      };
    },
  };

  function dashClicks(e) {
    const t = e.target.closest('[data-go],[data-lesson],[data-problem],[data-report]');
    if (!t) return;
    if (t.dataset.go) go(t.dataset.go);
    else if (t.dataset.lesson) { const [trackId, lessonId] = t.dataset.lesson.split(':'); go('lesson', { trackId, lessonId }); }
    else if (t.dataset.problem) go('problem', { id: t.dataset.problem });
    else if (t.dataset.report) go('report', { id: t.dataset.report });
  }

  // ---------------- Boot ----------------
  (async () => {
    SETTINGS = await window.intervio.getSettings();
    refreshAiStatus();
    $('#version').textContent = 'v' + await window.intervio.version();
    Store.touch();
    go('dashboard');
  })();
})();
