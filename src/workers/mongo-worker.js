importScripts('mongo-check.js');

const MINGO_URL = 'https://cdn.jsdelivr.net/npm/mingo@7.2.8/dist/mingo.min.js';

self.onmessage = ({ data }) => {
  try {
    if (data.type === 'init') {
      importScripts(MINGO_URL);
      self.postMessage({ ok: true });
      return;
    }
    self.postMessage(checkMongo(mingo, data.code, data.problem));
  } catch (error) {
    self.postMessage({ ok: false, error: error.message });
  }
};
