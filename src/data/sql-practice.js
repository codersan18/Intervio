// SQLite practice fixtures. Every check starts with fresh tables and sample rows.
(() => {
  const test = (label, setup, columns, rows, verify) => ({
    label, setup, expected: { columns, rows }, ...(verify ? { verify } : {}),
  });

  function exercise(id, title, difficulty, tags, description, hint, schema, starter, solution, tests) {
    return {
      id: 'sql-' + id, title, difficulty, tags, description, hint, schema, tests,
      fixture: schema + '\n\n' + tests[0].setup,
      starter: { sql: starter }, solution: { sql: solution },
    };
  }

  const verifyTickets = 'SELECT id, status, closed_on FROM tickets ORDER BY id;';
  const problems = [
    exercise('ticket-priority', 'Find the next three support tickets', 'Easy', ['WHERE', 'ORDER BY', 'LIMIT'],
      '<p>Return <code>id</code> and <code>subject</code> for up to three <code>open</code> tickets. Sort by highest priority, then earliest opening date, then lowest ID. Closed tickets must stay out of the results.</p>',
      'Filter for open tickets before sorting. Add every tie-breaker to ORDER BY before LIMIT.',
      'CREATE TABLE tickets (\n  id INTEGER PRIMARY KEY,\n  subject TEXT NOT NULL,\n  status TEXT NOT NULL,\n  priority INTEGER NOT NULL,\n  opened_on TEXT NOT NULL\n);',
      'SELECT id, subject\nFROM tickets\nORDER BY priority DESC\nLIMIT 3;',
      "SELECT id, subject\nFROM tickets\nWHERE status = 'open'\nORDER BY priority DESC, opened_on, id\nLIMIT 3;", [
        test('Filters closed tickets and resolves date and ID ties',
          "INSERT INTO tickets VALUES\n  (10, 'Payment', 'open', 2, '2026-01-01'),\n  (4, 'Search', 'open', 3, '2026-01-04'),\n  (7, 'Profile', 'open', 3, '2026-01-04'),\n  (8, 'Login', 'open', 3, '2026-01-03'),\n  (1, 'Old ticket', 'closed', 9, '2025-12-01');",
          ['id', 'subject'], [[8, 'Login'], [4, 'Search'], [7, 'Profile']]),
        test('Returns fewer than three rows when few tickets are open',
          "INSERT INTO tickets VALUES\n  (3, 'Billing', 'closed', 8, '2026-02-01'),\n  (5, 'Import', 'open', 1, '2026-02-03');",
          ['id', 'subject'], [[5, 'Import']]),
        test('Returns the correct columns with zero open tickets',
          "INSERT INTO tickets VALUES (1, 'Export', 'closed', 2, '2026-03-01');",
          ['id', 'subject'], []),
      ]),
    exercise('paid-sales', 'Find customers above a paid-sales threshold', 'Easy', ['GROUP BY', 'HAVING'],
      '<p>Return <code>customer_id</code> and <code>total_cents</code> for customers with at least 1,000 cents of paid sales. Count only sales whose status is <code>paid</code>. Sort by total descending, then by customer ID ascending.</p>',
      'Filter individual sales with WHERE and apply the customer total threshold with HAVING.',
      'CREATE TABLE sales (\n  id INTEGER PRIMARY KEY,\n  customer_id INTEGER NOT NULL,\n  amount_cents INTEGER NOT NULL,\n  status TEXT NOT NULL\n);',
      'SELECT customer_id, SUM(amount_cents) AS total_cents\nFROM sales\nGROUP BY customer_id\nORDER BY total_cents DESC, customer_id;',
      "SELECT customer_id, SUM(amount_cents) AS total_cents\nFROM sales\nWHERE status = 'paid'\nGROUP BY customer_id\nHAVING SUM(amount_cents) >= 1000\nORDER BY total_cents DESC, customer_id;", [
        test('Adds small paid sales and includes the exact threshold',
          "INSERT INTO sales VALUES\n  (1, 1, 400, 'paid'), (2, 1, 600, 'paid'), (3, 2, 1200, 'paid'),\n  (4, 3, 1300, 'paid'), (5, 4, 900, 'paid'), (6, 4, 900, 'void');",
          ['customer_id', 'total_cents'], [[3, 1300], [2, 1200], [1, 1000]]),
        test('Sorts tied totals by customer and excludes unpaid-only customers',
          "INSERT INTO sales VALUES\n  (1, 6, 1100, 'paid'), (2, 4, 1100, 'paid'), (3, 9, 4000, 'pending');",
          ['customer_id', 'total_cents'], [[4, 1100], [6, 1100]]),
      ]),
    exercise('missing-checkins', 'Find participants who missed a session', 'Medium', ['NOT EXISTS', 'NULL'],
      '<p>Return <code>id</code> and <code>name</code> for participants without a check-in for the <code>intro</code> session. A check-in with a <code>NULL</code> participant ID belongs to nobody. Sort by participant ID.</p>',
      'Use a correlated NOT EXISTS query that matches both the participant ID and session code.',
      'CREATE TABLE participants (id INTEGER PRIMARY KEY, name TEXT NOT NULL);\n' +
        'CREATE TABLE checkins (\n  id INTEGER PRIMARY KEY,\n  participant_id INTEGER REFERENCES participants(id),\n  session_code TEXT NOT NULL\n);',
      'SELECT id, name FROM participants ORDER BY id;',
      "SELECT p.id, p.name\nFROM participants AS p\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM checkins AS c\n  WHERE c.participant_id = p.id AND c.session_code = 'intro'\n)\nORDER BY p.id;", [
        test('Ignores check-ins for other sessions and unassigned check-ins',
          "INSERT INTO participants VALUES (1, 'Asha'), (2, 'Mina'), (3, 'Bo');\n" +
          "INSERT INTO checkins VALUES (1, 1, 'intro'), (2, 2, 'workshop'), (3, NULL, 'intro');",
          ['id', 'name'], [[2, 'Mina'], [3, 'Bo']]),
        test('Returns no rows when everyone checked in, even with duplicates',
          "INSERT INTO participants VALUES (1, 'Asha'), (2, 'Mina');\n" +
          "INSERT INTO checkins VALUES (1, 2, 'intro'), (2, 1, 'intro'), (3, 1, 'intro');",
          ['id', 'name'], []),
        test('Returns participants when the target session has no check-ins',
          "INSERT INTO participants VALUES (2, 'Mina'), (4, 'Ren');\nINSERT INTO checkins VALUES (1, 2, 'workshop');",
          ['id', 'name'], [[2, 'Mina'], [4, 'Ren']]),
      ]),
    exercise('display-names', 'Choose a display name with a fallback', 'Easy', ['COALESCE', 'NULLIF'],
      '<p>Return <code>id</code> and <code>display_name</code> for each profile. Trim ordinary spaces from <code>nickname</code> and use it when nonempty. Use <code>full_name</code> as supplied when the nickname is missing or blank. Sort by ID.</p>',
      'Use NULLIF after TRIM to turn an empty result into NULL, then use COALESCE.',
      'CREATE TABLE profiles (id INTEGER PRIMARY KEY, full_name TEXT NOT NULL, nickname TEXT);',
      'SELECT id, COALESCE(nickname, full_name) AS display_name\nFROM profiles\nORDER BY id;',
      "SELECT id, COALESCE(NULLIF(TRIM(nickname), ''), full_name) AS display_name\nFROM profiles\nORDER BY id;", [
        test('Trims the nickname and handles missing, blank and empty values',
          "INSERT INTO profiles VALUES\n  (1, 'Asha Patel', '  Ash  '), (2, 'Mina Roy', NULL),\n  (3, 'Bo Lin', '   '), (4, 'Ren Ito', '');",
          ['id', 'display_name'], [[1, 'Ash'], [2, 'Mina Roy'], [3, 'Bo Lin'], [4, 'Ren Ito']]),
        test('Keeps text zero and interior spaces',
          "INSERT INTO profiles VALUES (2, 'Ren Ito', '  0 '), (1, 'Mina Roy', 'Mi  Na');",
          ['id', 'display_name'], [[1, 'Mi  Na'], [2, '0']]),
      ]),
    exercise('running-balance', 'Build an account running balance', 'Medium', ['Window functions', 'PARTITION BY'],
      '<p>Return <code>account_id</code>, <code>entry_id</code>, and <code>balance_cents</code> after each entry, starting at zero for each account. Apply signed changes in date order and use entry ID to break date ties. Sort the results by account ID, date, and entry ID.</p>',
      'Use SUM as a window function, partition by account, and order the frame by date and entry ID.',
      'CREATE TABLE ledger (\n  entry_id INTEGER PRIMARY KEY,\n  account_id INTEGER NOT NULL,\n  posted_on TEXT NOT NULL,\n  change_cents INTEGER NOT NULL\n);',
      'SELECT account_id, entry_id, change_cents AS balance_cents\nFROM ledger\nORDER BY account_id, posted_on, entry_id;',
      'SELECT account_id, entry_id,\n  SUM(change_cents) OVER (\n' +
        '    PARTITION BY account_id\n    ORDER BY posted_on, entry_id\n    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n' +
        '  ) AS balance_cents\nFROM ledger\nORDER BY account_id, posted_on, entry_id;', [
        test('Accumulates credits and debits in separate account partitions',
          "INSERT INTO ledger VALUES\n  (10, 1, '2026-05-01', 500), (4, 1, '2026-05-02', -100),\n  (2, 2, '2026-05-01', 900), (8, 2, '2026-05-03', -200);",
          ['account_id', 'entry_id', 'balance_cents'], [[1, 10, 500], [1, 4, 400], [2, 2, 900], [2, 8, 700]]),
        test('Tracks a separate balance for entries on the same date',
          "INSERT INTO ledger VALUES\n  (8, 1, '2026-06-01', 90), (4, 1, '2026-06-01', 100),\n  (1, 1, '2026-06-02', -250), (7, 2, '2026-06-01', -10);",
          ['account_id', 'entry_id', 'balance_cents'], [[1, 4, 100], [1, 8, 190], [1, 1, -60], [2, 7, -10]]),
      ]),
    exercise('archive-tickets', 'Archive only older resolved tickets', 'Easy', ['UPDATE', 'Date cutoff'],
      '<p>Write one <code>UPDATE</code> statement. Change <code>status</code> to <code>archived</code> for tickets with status <code>resolved</code> and a <code>closed_on</code> date before April 1, 2026. Leave the cutoff day, missing dates, and other statuses untouched. The checks read the stored rows after your update.</p>',
      'Combine the status and strict date conditions with AND. The ISO-formatted dates sort in chronological order.',
      'CREATE TABLE tickets (id INTEGER PRIMARY KEY, status TEXT NOT NULL, closed_on TEXT);',
      "UPDATE tickets SET status = 'archived'\nWHERE status = 'resolved';",
      "UPDATE tickets SET status = 'archived'\nWHERE status = 'resolved' AND closed_on < '2026-04-01';", [
        test('Archives older resolved rows and preserves the cutoff day and other statuses',
          "INSERT INTO tickets VALUES\n  (1, 'resolved', '2026-03-31'), (2, 'resolved', '2026-04-01'),\n  (3, 'open', '2026-03-15'), (4, 'archived', '2026-02-01'), (5, 'resolved', '2026-03-01');",
          ['id', 'status', 'closed_on'], [[1, 'archived', '2026-03-31'], [2, 'resolved', '2026-04-01'],
            [3, 'open', '2026-03-15'], [4, 'archived', '2026-02-01'], [5, 'archived', '2026-03-01']], verifyTickets),
        test('Preserves resolved rows with a missing or later date',
          "INSERT INTO tickets VALUES (1, 'resolved', NULL), (2, 'resolved', '2026-04-02');",
          ['id', 'status', 'closed_on'], [[1, 'resolved', null], [2, 'resolved', '2026-04-02']], verifyTickets),
      ]),
  ];

  window.SqlPractice = { problems };
})();
