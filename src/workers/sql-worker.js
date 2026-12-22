// Runs SQL with sql.js (SQLite compiled to WebAssembly). Each run uses fresh in-memory data.
importScripts('sqlite-check.js');

const SQLJS_URL = 'https://cdn.jsdelivr.net/npm/sql.js@1.17.0/dist/';
let sqlPromise = null;

function load() {
  if (!sqlPromise) {
    sqlPromise = (async () => {
      importScripts(SQLJS_URL + 'sql-wasm.js');
      return await self.initSqlJs({ locateFile: (f) => SQLJS_URL + f });
    })();
    sqlPromise.catch(() => { sqlPromise = null; });
  }
  return sqlPromise;
}

// Shared formatting rule (mirrored in scripts/validate-content.js): columns joined by " | ".
function cell(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number' && Number.isInteger(v)) return String(v);
  return String(v);
}

self.onmessage = async (e) => {
  const { type, mode, code, setup, problem } = e.data;
  let SQL;
  try { SQL = await load(); }
  catch (err) {
    self.postMessage({ ok: false, error: 'Could not load the SQL engine. An internet connection is needed the first time you run SQL.\n' + err });
    return;
  }
  if (type === 'init') { self.postMessage({ ok: true, ready: true }); return; }
  if (mode === 'test') {
    self.postMessage(checkSqlite(SQL, code, problem));
    return;
  }
  const db = new SQL.Database();
  try {
    if (setup) db.run(setup);
    const results = db.exec(code);
    const last = results[results.length - 1];
    if (!last) { self.postMessage({ ok: true, output: '(query ran — no rows returned)', table: null }); return; }
    const output = last.values.map(r => r.map(cell).join(' | ')).join('\n');
    self.postMessage({ ok: true, output, table: { columns: last.columns, rows: last.values.map(r => r.map(cell)) } });
  } catch (err) {
    self.postMessage({ ok: false, error: 'SQL error: ' + (err && err.message || err) });
  } finally {
    db.close();
  }
};
