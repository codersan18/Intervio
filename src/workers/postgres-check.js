// Shared by the browser worker and the content validator.
async function checkPostgres(openDatabase, code, { schema, tests }) {
  async function read(db, sql) {
    const result = await db.query(sql, [], { rowMode: 'array' });
    return {
      columns: result.fields.map(field => field.name),
      rows: result.rows.map(row => row.map(value => {
        if (typeof value !== 'bigint') return value;
        const number = Number(value);
        return Number.isSafeInteger(number) ? number : String(value);
      })),
    };
  }

  const results = [];
  for (const { label, setup, verify, expected } of tests) {
    const db = await openDatabase();
    try {
      await db.exec(schema + '\n' + setup);
      try {
        const answer = await read(db, code);
        const got = verify ? { returned: answer, stored: await read(db, verify) } : answer;
        results.push({ label, pass: JSON.stringify(got) === JSON.stringify(expected), got, expected });
      } catch (error) {
        results.push({ label, pass: false, error: error.message, expected });
      }
    } finally {
      await db.close();
    }
  }
  return { ok: true, results };
}
