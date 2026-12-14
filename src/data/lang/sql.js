// SQL: full course (all exercises run on the sample database in data/tracks/data.js).
addQuiz('sql-select', [
  Q('How do you find rows where manager_id has no value?', ['WHERE manager_id = NULL', 'WHERE manager_id IS NULL', 'WHERE manager_id == NULL', "WHERE manager_id = ''"], 1, '= NULL is never true.'),
  Q('How many rows does this return on the sample database?', ['3', '2', '7', '0'], 0, 'Linus (95000), Ken (80000) and Alan (70000) are between 70000 and 100000 inclusive.', 'SELECT name FROM employees WHERE salary BETWEEN 70000 AND 100000;'),
  Q('Which clause limits the number of returned rows?', ['TOP ONLY', 'LIMIT', 'MAX ROWS', 'FETCH ALL'], 1, 'SQL Server uses TOP; standard SQL also has FETCH FIRST n ROWS ONLY.'),
  Q("What does WHERE name LIKE 'A%' match?", ['Names ending in A', 'Names starting with A', 'Names containing only A', 'Names with exactly 2 letters'], 1, '% matches any sequence; _ matches one character.'),
]);
addQuiz('sql-joins', [
  Q('Which join keeps all rows from the left table even without a match?', ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'SELF JOIN'], 1, 'Unmatched right-side columns become NULL.'),
  Q('How many rows does this return on the sample database?', ['6', '7', '4', '10'], 0, 'Margaret has no department, so the inner join drops her: 7 − 1 = 6.', 'SELECT e.name, d.name FROM employees e JOIN departments d ON d.id = e.dept_id;'),
  Q('Difference between WHERE and HAVING?', ['None', 'WHERE filters rows before grouping; HAVING filters groups after', 'HAVING is faster', 'WHERE works only with joins'], 1, 'Aggregates can appear in HAVING.'),
  Q('Why use COUNT(e.id) instead of COUNT(*) after a LEFT JOIN?', ['It is faster', 'COUNT(*) counts the NULL-padded row as 1; COUNT(e.id) correctly gives 0', 'COUNT(*) is not allowed', 'No difference'], 1, 'COUNT(column) ignores NULLs.'),
]);
addQuiz('sql-windows', [
  Q('How do window functions differ from GROUP BY?', ['They are slower', 'They compute across related rows without collapsing them', 'They cannot use ORDER BY', 'They only work on numbers'], 1, 'Each row keeps its identity.'),
  Q('For salaries 100, 90, 90, 80, what does DENSE_RANK give to 80?', ['3', '4', '2', '1'], 0, 'DENSE_RANK leaves no gaps (1, 2, 2, 3); RANK would give 4.'),
  Q('Which function reads the previous row’s value?', ['LEAD', 'LAG', 'PREV', 'FIRST_VALUE'], 1, 'LAG(col) looks back, LEAD(col) looks forward.'),
  Q('What does PARTITION BY do?', ['Splits the table on disk', 'Restarts the window calculation for each group', 'Sorts the output', 'Creates an index'], 1, 'Like GROUP BY, but rows are kept.'),
]);

addLessons('sql', [
  {
    id: 'sql-aggregates', title: 'Aggregates: COUNT, SUM, AVG, MIN, MAX',
    body: `<p>Aggregate functions turn many rows into one value: <code>COUNT(*)</code>, <code>COUNT(DISTINCT col)</code>, <code>SUM</code>, <code>AVG</code>, <code>MIN</code>, <code>MAX</code>.</p>
<p>With <code>GROUP BY</code> you get one result row per group. Every selected column must either be in the <code>GROUP BY</code> or inside an aggregate. Filter groups with <code>HAVING</code>.</p>
<p><code>ROUND(x)</code> or <code>ROUND(x, 2)</code> tidies averages.</p>`,
    code: `SELECT COUNT(*) AS employees,
       COUNT(DISTINCT dept_id) AS departments,
       MIN(salary) AS lowest, MAX(salary) AS highest,
       ROUND(AVG(salary)) AS average
FROM employees;`,
    exercise: EX('For each department with <b>at least 2 employees</b>, show the department name, the number of employees and the average salary rounded to a whole number. Order by department name.',
      `-- hint: JOIN, GROUP BY, HAVING, ROUND(AVG(...))
SELECT * FROM departments;
`,
      `SELECT d.name, COUNT(*) AS headcount, ROUND(AVG(e.salary)) AS avg_salary
FROM employees e
JOIN departments d ON d.id = e.dept_id
GROUP BY d.id, d.name
HAVING COUNT(*) >= 2
ORDER BY d.name;`, 'Engineering | 3 | 108333\nSales | 2 | 67500'),
    quiz: [
      Q('What does this return on the sample database?', ['3', '4', '7', '6'], 0, 'Distinct non-NULL dept_id values: 1, 2, 3 (NULL is ignored).', 'SELECT COUNT(DISTINCT dept_id) FROM employees;'),
      Q('Is this query valid in standard SQL?', ['Yes', 'No — name is neither grouped nor aggregated', 'Only in SQLite', 'Only with HAVING'], 1, 'Some databases allow it, but the result is ambiguous.', 'SELECT dept_id, name, COUNT(*) FROM employees GROUP BY dept_id;'),
      Q('How does AVG treat NULL values?', ['As 0', 'Ignores them', 'Returns NULL', 'Throws an error'], 1, 'Use COALESCE(col, 0) if NULL should count as zero.'),
      Q('Which clause can filter on COUNT(*) > 1?', ['WHERE', 'HAVING', 'ORDER BY', 'ON'], 1, 'Aggregates are not available in WHERE.'),
    ],
  },
  {
    id: 'sql-subqueries', title: 'Subqueries & EXISTS',
    body: `<p>A <b>subquery</b> is a query inside another query.</p>
<ul><li>Scalar: <code>WHERE salary &gt; (SELECT AVG(salary) FROM employees)</code></li>
<li>List: <code>WHERE dept_id IN (SELECT id FROM departments WHERE name LIKE 'S%')</code></li>
<li><b>Correlated</b>: refers to the outer row and runs per row — e.g. compare each employee with <i>their own</i> department’s average.</li>
<li><code>EXISTS (subquery)</code> is true if the subquery returns any row — great for "has at least one order". Beware <code>NOT IN</code> with NULLs; prefer <code>NOT EXISTS</code>.</li></ul>`,
    code: `-- Employees earning more than the company average
SELECT name, salary FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC;

-- Employees who have at least one order
SELECT name FROM employees e
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.employee_id = e.id);`,
    exercise: EX('List the names of employees who earn <b>more than the average salary of their own department</b>, in alphabetical order. (Use a correlated subquery.)',
      `-- hint: WHERE e.salary > (SELECT AVG(...) FROM employees x WHERE x.dept_id = e.dept_id)
SELECT name FROM employees;
`,
      `SELECT e.name
FROM employees e
WHERE e.salary > (SELECT AVG(x.salary) FROM employees x WHERE x.dept_id = e.dept_id)
ORDER BY e.name;`, 'Ada\nAlan\nGrace'),
    quiz: [
      Q('What is a correlated subquery?', ['A subquery in FROM', 'A subquery that references columns of the outer query and runs per outer row', 'Any nested query', 'A JOIN'], 1, 'Often rewritable as a JOIN with a grouped derived table.'),
      Q('Why can NOT IN be dangerous?', ['It is slow', 'If the subquery returns a NULL, NOT IN returns no rows', 'It is not standard', 'It needs an index'], 1, 'NOT EXISTS handles NULLs as expected.'),
      Q('How many names does this return on the sample database?', ['3', '4', '2', '7'], 0, 'Alan, Barbara and Ken placed orders.', 'SELECT name FROM employees e WHERE EXISTS (SELECT 1 FROM orders o WHERE o.employee_id = e.id);'),
      Q('What must a scalar subquery return?', ['Any number of rows', 'At most one row and one column', 'Exactly two columns', 'A table'], 1, 'Otherwise the database raises an error.'),
    ],
  },
  {
    id: 'sql-case-null', title: 'CASE, COALESCE & NULL handling',
    body: `<p><code>CASE</code> is SQL’s if/else:</p>
<pre><code>CASE WHEN salary &gt;= 100000 THEN 'Senior'
     WHEN salary &gt;= 75000  THEN 'Mid'
     ELSE 'Junior' END</code></pre>
<p><code>COALESCE(a, b, …)</code> returns the first non-NULL value — use it for defaults. <code>NULLIF(a, b)</code> returns NULL when a = b (avoids divide-by-zero).</p>
<p>Remember three-valued logic: any comparison with NULL is <i>unknown</i>, so rows with NULL silently drop out of <code>WHERE col &lt;&gt; 'x'</code>.</p>`,
    code: `SELECT name,
       CASE WHEN hire_year <= 2019 THEN 'veteran' ELSE 'newer' END AS tenure,
       COALESCE(manager_id, 0) AS manager
FROM employees
ORDER BY id;`,
    exercise: EX('For every employee (in <code>id</code> order) show: name, department name — or <code>Unassigned</code> if none — and a salary band: <code>Senior</code> (≥ 100000), <code>Mid</code> (≥ 75000) or <code>Junior</code>.',
      `-- hint: LEFT JOIN departments, COALESCE, CASE
SELECT name FROM employees;
`,
      `SELECT e.name,
       COALESCE(d.name, 'Unassigned') AS department,
       CASE WHEN e.salary >= 100000 THEN 'Senior'
            WHEN e.salary >= 75000 THEN 'Mid'
            ELSE 'Junior' END AS band
FROM employees e
LEFT JOIN departments d ON d.id = e.dept_id
ORDER BY e.id;`, 'Ada | Engineering | Senior\nLinus | Engineering | Mid\nGrace | Engineering | Senior\nAlan | Sales | Junior\nBarbara | Sales | Junior\nKen | Marketing | Mid\nMargaret | Unassigned | Junior'),
    quiz: [
      Q('What does COALESCE(NULL, NULL, 5, 7) return?', ['NULL', '5', '7', '12'], 1, 'The first non-NULL argument.'),
      Q('How many rows does this return on the sample database?', ['4', '5', '6', '7'], 0, 'Engineering (3) + Marketing (1) = 4. Margaret’s dept_id is NULL, so "NULL <> 2" is unknown and her row is dropped too.', 'SELECT * FROM employees WHERE dept_id <> 2;'),
      Q('What does NULLIF(x, 0) help prevent?', ['Duplicates', 'Division by zero errors', 'SQL injection', 'Deadlocks'], 1, 'a / NULLIF(b, 0) returns NULL instead of failing.'),
      Q('Which expression is true for NULL values?', ['col = NULL', 'col IS NULL', 'col <> NULL', 'col == NULL'], 1, 'Only IS NULL / IS NOT NULL test for NULL.'),
    ],
  },
  {
    id: 'sql-dml', title: 'INSERT, UPDATE & DELETE',
    body: `<p>Data-modifying statements:</p>
<ul><li><code>INSERT INTO t (cols) VALUES (…), (…)</code> — list the columns explicitly.</li>
<li><code>UPDATE t SET col = expr WHERE …</code> — <b>always</b> check the WHERE; without it every row changes.</li>
<li><code>DELETE FROM t WHERE …</code> — same warning. <code>TRUNCATE</code> empties a table quickly.</li></ul>
<p>In production, wrap related changes in a transaction and run a <code>SELECT</code> with the same WHERE first to see what you will change. (Here every run starts from a fresh copy of the sample database.)</p>`,
    code: `INSERT INTO departments (id, name) VALUES (5, 'Research');
UPDATE employees SET dept_id = 5 WHERE name = 'Margaret';
SELECT e.name, d.name FROM employees e JOIN departments d ON d.id = e.dept_id WHERE d.id = 5;`,
    exercise: EX('In one run: (1) insert employee <code>8, \'Joan\'</code> in department 4 with salary 72000, hire year 2026 and no manager; (2) give everyone in Sales (department 2) a raise of 5000; (3) delete employees without a department. Finally select the number of employees and the total salary.',
      `-- your INSERT, UPDATE and DELETE here

SELECT COUNT(*), SUM(salary) FROM employees;
`,
      `INSERT INTO employees (id, name, dept_id, salary, hire_year, manager_id) VALUES (8, 'Joan', 4, 72000, 2026, NULL);
UPDATE employees SET salary = salary + 5000 WHERE dept_id = 2;
DELETE FROM employees WHERE dept_id IS NULL;
SELECT COUNT(*), SUM(salary) FROM employees;`, '7 | 622000'),
    quiz: [
      Q('What happens with UPDATE employees SET salary = 0; (no WHERE)?', ['Nothing', 'Every row is updated', 'Only the first row', 'Syntax error'], 1, 'Always double-check WHERE clauses.'),
      Q('Why list columns in INSERT INTO t (a, b) VALUES …?', ['Required by all databases', 'The statement keeps working if columns are added or reordered', 'It is faster', 'It skips constraints'], 1, 'Positional inserts break silently.'),
      Q('What is a safe habit before a big UPDATE in production?', ['Disable backups', 'Run a SELECT with the same WHERE and use a transaction', 'Drop indexes', 'Use TRUNCATE'], 1, 'You can ROLLBACK if the result looks wrong.'),
      Q('Which statement removes all rows but keeps the table?', ['DROP TABLE', 'DELETE FROM t (or TRUNCATE)', 'REMOVE t', 'ALTER TABLE'], 1, 'DROP removes the table itself.'),
    ],
  },
  {
    id: 'sql-self-join', title: 'Self joins & hierarchies',
    body: `<p>A <b>self join</b> joins a table to itself using two aliases — the classic example is employees and their managers stored in the same table (<code>manager_id</code> points to another employee’s <code>id</code>).</p>
<p>Use <code>LEFT JOIN</code> to keep people without a manager. For deeper hierarchies (org charts, category trees) use a <b>recursive CTE</b>: <code>WITH RECURSIVE chain AS (… UNION ALL …)</code>.</p>`,
    code: `SELECT e.name AS employee, COALESCE(m.name, '(none)') AS manager
FROM employees e
LEFT JOIN employees m ON m.id = e.manager_id
ORDER BY e.id;`,
    exercise: EX('List every employee who <b>has</b> a manager, with the employee name and the manager name, ordered by employee name.',
      `-- hint: join employees e to employees m ON m.id = e.manager_id
SELECT name, manager_id FROM employees;
`,
      `SELECT e.name, m.name
FROM employees e
JOIN employees m ON m.id = e.manager_id
ORDER BY e.name;`, 'Barbara | Alan\nGrace | Ada\nLinus | Ada'),
    quiz: [
      Q('Why are table aliases required in a self join?', ['They are optional', 'To tell the two copies of the same table apart', 'For speed', 'To create a view'], 1, 'e and m refer to the same table in different roles.'),
      Q('How many managers have direct reports in the sample data?', ['2', '3', '1', '4'], 0, 'Ada (Linus, Grace) and Alan (Barbara).', 'SELECT COUNT(DISTINCT manager_id) FROM employees;'),
      Q('What do you use to walk an unknown-depth hierarchy?', ['A loop in SQL', 'A recursive CTE', 'GROUP BY', 'A window function'], 1, 'WITH RECURSIVE repeatedly joins until no rows are added.'),
      Q('With an INNER self join, what happens to employees with no manager?', ['They appear with NULL', 'They are excluded', 'The query fails', 'They appear twice'], 1, 'Use LEFT JOIN to keep them.'),
    ],
  },
  {
    id: 'sql-set-ops', title: 'UNION, INTERSECT & EXCEPT',
    body: `<p>Set operators combine the results of two queries with the same number and types of columns:</p>
<ul><li><code>UNION</code> — rows from either query, duplicates removed. <code>UNION ALL</code> keeps duplicates (and is faster).</li>
<li><code>INTERSECT</code> — rows in both.</li>
<li><code>EXCEPT</code> (<code>MINUS</code> in Oracle) — rows in the first but not the second.</li></ul>
<p>An <code>ORDER BY</code> applies to the final combined result and goes at the very end.</p>`,
    code: `-- employees who placed orders AND manage someone
SELECT employee_id FROM orders
INTERSECT
SELECT manager_id FROM employees;`,
    exercise: EX('List the names of employees who <b>manage someone OR have placed an order</b>, with no duplicates, alphabetically.',
      `-- hint: SELECT ... UNION SELECT ... ORDER BY name
SELECT name FROM employees;
`,
      `SELECT m.name FROM employees m WHERE m.id IN (SELECT manager_id FROM employees)
UNION
SELECT e.name FROM employees e WHERE e.id IN (SELECT employee_id FROM orders)
ORDER BY 1;`, 'Ada\nAlan\nBarbara\nKen'),
    quiz: [
      Q('Difference between UNION and UNION ALL?', ['None', 'UNION removes duplicates; UNION ALL keeps them and is faster', 'UNION ALL sorts', 'UNION ALL removes NULLs'], 1, 'Use UNION ALL when duplicates are impossible or wanted.'),
      Q('Which operator returns rows in the first query but not the second?', ['INTERSECT', 'EXCEPT', 'UNION', 'JOIN'], 1, 'Oracle calls it MINUS.'),
      Q('What does this return on the sample database?', ['4', '1', '6', '3'], 0, 'Only employee 4 (Alan) both manages someone and has orders.', 'SELECT employee_id FROM orders INTERSECT SELECT manager_id FROM employees;'),
      Q('What must both queries in a UNION have?', ['The same table', 'The same number of compatible columns', 'The same WHERE', 'An ORDER BY each'], 1, 'Column names come from the first query.'),
    ],
  },
  {
    id: 'sql-functions', title: 'String & date functions',
    body: `<p>Common functions (names vary slightly between databases):</p>
<ul><li>Strings: <code>UPPER</code>, <code>LOWER</code>, <code>LENGTH</code>, <code>TRIM</code>, <code>SUBSTR(s, start, len)</code>, <code>REPLACE</code>, concatenation with <code>||</code> (or <code>CONCAT</code>).</li>
<li>Dates (SQLite stores them as ISO text): <code>DATE('now')</code>, <code>strftime('%Y-%m', d)</code>; in PostgreSQL <code>date_trunc('month', d)</code>, <code>EXTRACT(YEAR FROM d)</code>, <code>d + INTERVAL '7 days'</code>.</li></ul>
<p>ISO dates (<code>YYYY-MM-DD</code>) sort correctly as text, so <code>MAX(order_date)</code> gives the latest date.</p>`,
    code: `SELECT UPPER(name) || ' (' || LENGTH(name) || ')' AS label,
       strftime('%Y', '2026-02-14') AS year
FROM employees
WHERE dept_id = 1;`,
    exercise: EX('For each employee who has orders, show the name in UPPER CASE, the number of orders and the date of their latest order. Order by name.',
      `-- hint: JOIN orders, GROUP BY, UPPER(), COUNT(), MAX(order_date)
SELECT * FROM orders;
`,
      `SELECT UPPER(e.name), COUNT(*), MAX(o.order_date)
FROM employees e
JOIN orders o ON o.employee_id = e.id
GROUP BY e.id, e.name
ORDER BY e.name;`, 'ALAN | 3 | 2026-02-14\nBARBARA | 2 | 2026-03-01\nKEN | 1 | 2026-03-03'),
    quiz: [
      Q("What does SUBSTR('2026-03-01', 1, 7) return?", ["'2026-03'", "'2026'", "'03-01'", "'2026-03-0'"], 0, 'Start at position 1 (1-based), take 7 characters.'),
      Q('Why do ISO dates sort correctly as text?', ['Databases convert them', 'Year-month-day order with zero padding makes text order equal date order', 'They do not', 'Only in SQLite'], 1, 'Use real DATE/TIMESTAMP types where available.'),
      Q('Which operator concatenates strings in standard SQL and SQLite?', ['+', '||', '&', '.'], 1, 'SQL Server uses +; MySQL uses CONCAT().'),
      Q('What does this return?', ['3', '5', '8', '4'], 0, "LENGTH('Ada') is 3.", "SELECT LENGTH(name) FROM employees WHERE id = 1;"),
    ],
  },
  {
    id: 'sql-ddl', title: 'Creating tables, constraints & indexes',
    body: `<p><b>DDL</b> (data definition language) creates and changes structure:</p>
<ul><li><code>CREATE TABLE</code> with types and constraints: <code>PRIMARY KEY</code>, <code>NOT NULL</code>, <code>UNIQUE</code>, <code>CHECK (price &gt;= 0)</code>, <code>FOREIGN KEY … REFERENCES</code>, <code>DEFAULT</code>.</li>
<li><code>ALTER TABLE … ADD COLUMN</code>, <code>DROP TABLE</code>.</li>
<li><code>CREATE INDEX idx ON t (col)</code> speeds up lookups and joins on that column.</li></ul>
<p>Constraints protect data quality inside the database itself, no matter which application writes to it.</p>`,
    code: `CREATE TABLE tags (
  id INTEGER PRIMARY KEY,
  label TEXT NOT NULL UNIQUE
);
CREATE INDEX idx_orders_employee ON orders (employee_id);
INSERT INTO tags (label) VALUES ('urgent'), ('vip');
SELECT * FROM tags;`,
    exercise: EX('Create a table <code>projects</code> with <code>id INTEGER PRIMARY KEY</code>, <code>name TEXT NOT NULL UNIQUE</code> and <code>budget INTEGER</code> that must be ≥ 0 (CHECK). Insert <code>(\'Apollo\', 5000)</code> and <code>(\'Zephyr\', 12000)</code>, then select name and budget, largest budget first.',
      `-- create, insert, select
SELECT name FROM departments;
`,
      `CREATE TABLE projects (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  budget INTEGER CHECK (budget >= 0)
);
INSERT INTO projects (name, budget) VALUES ('Apollo', 5000), ('Zephyr', 12000);
SELECT name, budget FROM projects ORDER BY budget DESC;`, 'Zephyr | 12000\nApollo | 5000'),
    quiz: [
      Q('What does a UNIQUE constraint guarantee?', ['Fast inserts', 'No two rows have the same value in that column', 'The value is not NULL', 'The column is indexed only'], 1, 'Most databases implement it with an index.'),
      Q('What happens when you insert a negative budget with CHECK (budget >= 0)?', ['It is stored as 0', 'The insert fails with a constraint error', 'It is stored as NULL', 'Nothing'], 1, 'Constraints reject invalid data.'),
      Q('What does a FOREIGN KEY enforce?', ['Unique values', 'That a value exists in the referenced table', 'Encryption', 'Sorting'], 1, 'It maintains referential integrity.'),
      Q('What is the trade-off of adding an index?', ['None', 'Faster reads, slower writes and extra storage', 'Slower reads', 'Data loss'], 1, 'Index columns you filter and join on.'),
    ],
  },
]);
