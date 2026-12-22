// Shared by the SQLite browser worker and the content validator.
function checkSqlite(SQL, code, { schema, tests }) {
  function readStatement(db, sql) {
    let answer;
    for (const statement of db.iterateStatements(sql)) {
      if (answer) throw new Error('Enter exactly one SQL statement.');
      const columns = statement.getColumnNames();
      const rows = [];
      while (statement.step()) {
        if (rows.length >= 2000) throw new Error('Return at most 2,000 rows for these fixtures.');
        rows.push(statement.get());
      }
      answer = { columns, rows };
    }
    if (!answer) throw new Error('Enter a SQL statement.');
    return answer;
  }

  const results = [];
  for (const { label, setup, verify, expected } of tests) {
    const db = new SQL.Database();
    try {
      db.run('PRAGMA foreign_keys = ON;');
      db.run(schema + '\n' + setup);
      if (!verify) db.run('PRAGMA query_only = ON;');
      const returned = readStatement(db, code);
      const got = verify ? readStatement(db, verify) : returned;
      results.push({ label, expected, got, pass: JSON.stringify(got) === JSON.stringify(expected) });
    } catch (error) {
      results.push({ label, pass: false, expected, error: error.message });
    } finally {
      db.close();
    }
  }
  return { ok: true, results };
}
