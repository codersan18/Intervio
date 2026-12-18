importScripts('postgres-check.js');

const PGLITE_URL = 'https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.6.3/dist/index.js';
let openDatabase;

self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'init') {
      const { PGlite } = await import(PGLITE_URL);
      openDatabase = () => PGlite.create();
      const warm = await openDatabase();
      await warm.close();
      self.postMessage({ ok: true });
      return;
    }
    self.postMessage(await checkPostgres(openDatabase, data.code, data.problem));
  } catch (error) {
    self.postMessage({ ok: false, error: error.message });
  }
};
