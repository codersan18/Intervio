// Shared by the browser worker and the content validator.
function checkMongo(engine, code, { kind, tests }) {
  let input;
  try {
    input = JSON.parse(code);
  } catch {
    return { ok: false, error: 'Enter valid JSON. Use double quotes around keys and strings.' };
  }
  const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  if (kind === 'filter' ? !isObject(input) : !Array.isArray(input) || !input.every(isObject)) {
    return { ok: false, error: kind === 'filter' ? 'Enter one JSON filter object.' : 'Enter a JSON array of pipeline stages.' };
  }

  const comparable = value => JSON.stringify(value, (_, item) => isObject(item)
    ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0))
    : item);

  return { ok: true, results: tests.map(({ label, documents, collections = {}, expected }) => {
    try {
      const fixtures = structuredClone({ documents, collections });
      const options = {
        scriptEnabled: false,
        collectionResolver(name) {
          if (!Object.hasOwn(fixtures.collections, name)) throw new Error('Unknown sample collection: ' + name);
          return fixtures.collections[name];
        },
      };
      const query = structuredClone(input);
      const got = kind === 'filter'
        ? new engine.Query(query, options).find(fixtures.documents).all().map(document => document._id)
        : new engine.Aggregator(query, options).run(fixtures.documents);
      return { label, pass: comparable(got) === comparable(expected), got, expected };
    } catch (error) {
      return { label, pass: false, error: error.message, expected };
    }
  }) };
}
