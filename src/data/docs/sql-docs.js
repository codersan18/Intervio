// SQL documentation examples run on a fresh copy of the course's SQLite database.
addDocs('sql', 'Query basics', [
  {
    id: 'sql-start', title: 'SQL and the sample database',
    body: [
      `<p>SQL lets you read and change data stored in tables. These examples use SQLite in your browser. Each run starts with the same three tables, so you can edit the examples without changing later runs.</p>
<ul>
  <li><code>departments</code>: id, name</li>
  <li><code>employees</code>: id, name, dept_id, salary, hire_year, manager_id</li>
  <li><code>orders</code>: id, employee_id, amount, order_date</li>
</ul>
<p>An employee can have multiple orders, and a department can have zero or more employees. An employee can have a missing department or manager.</p>`,
      TRY(`SELECT id, name FROM departments ORDER BY id;`),
    ],
  },
  {
    id: 'sql-select-columns', title: 'SELECT, aliases and DISTINCT',
    body: [
      `<p>List the columns you want after <code>SELECT</code>. Use <code>AS</code> to name a result column. <code>DISTINCT</code> removes duplicates across the entire selected row.</p>`,
      TRY(`SELECT DISTINCT hire_year AS year_hired
FROM employees
ORDER BY year_hired;`),
    ],
  },
  {
    id: 'sql-filter', title: 'WHERE, IN, BETWEEN and LIKE',
    body: [
      `<p><code>WHERE</code> keeps rows for which its condition is true. <code>BETWEEN</code> includes both endpoints. <code>IN</code> matches any value in a list. In a <code>LIKE</code> pattern, <code>%</code> matches zero or more characters and <code>_</code> matches one. Use parentheses to make combinations of <code>AND</code> and <code>OR</code> explicit.</p>`,
      TRY(`SELECT name, salary, hire_year
FROM employees
WHERE hire_year BETWEEN 2020 AND 2023
  AND (dept_id IN (1, 2) OR name LIKE 'K%')
ORDER BY id;`),
    ],
  },
  {
    id: 'sql-null', title: 'NULL and COALESCE',
    body: [
      `<p><code>NULL</code> represents a missing or unknown value. Comparisons such as <code>dept_id = NULL</code> produce unknown. Use <code>IS NULL</code> or <code>IS NOT NULL</code>. <code>COALESCE</code> returns the first non-NULL expression.</p>`,
      TRY(`SELECT name, COALESCE(dept_id, 'Unassigned') AS department
FROM employees
WHERE dept_id IS NULL;`),
    ],
  },
  {
    id: 'sql-sort-limit', title: 'ORDER BY and LIMIT',
    body: [
      `<p>Use <code>ORDER BY</code> when row order matters. Sort expressions are applied left to right. Add a unique tie-breaker to make a page of results reproducible. In SQLite, <code>LIMIT</code> caps the number of rows and <code>OFFSET</code> skips rows in the sorted result.</p>`,
      TRY(`SELECT name, salary
FROM employees
ORDER BY salary DESC, id
LIMIT 3 OFFSET 1;`),
    ],
  },
  {
    id: 'sql-expressions', title: 'CASE and date expressions',
    body: [
      `<p><code>CASE</code> evaluates conditions in order and returns the result of the first match. This sample database stores order dates as ISO-formatted text. SQLite's <code>date()</code> and <code>strftime()</code> can extract or transform those values.</p>`,
      TRY(`SELECT id, strftime('%Y-%m', order_date) AS month,
       CASE WHEN amount >= 1000 THEN 'Large' ELSE 'Standard' END AS size
FROM orders
WHERE order_date >= '2026-02-01' AND order_date < '2026-03-01'
ORDER BY id;`),
    ],
  },
]);

addDocs('sql', 'Joins and aggregates', [
  {
    id: 'sql-inner-join', title: 'INNER JOIN',
    body: [
      `<p>An inner join returns a row for every matching pair. Join on the columns that define the relationship. Here, one department can appear in several result rows because several employees belong to it.</p>`,
      TRY(`SELECT e.name AS employee, d.name AS department
FROM employees AS e
JOIN departments AS d ON d.id = e.dept_id
ORDER BY e.id;`),
    ],
  },
  {
    id: 'sql-left-join', title: 'LEFT JOIN and filter placement',
    body: [
      `<p>A left join keeps every row from its left input. When the <code>ON</code> condition finds no match, columns on the right are NULL. Put a right-side filter in <code>ON</code> when you want to limit matches while keeping every left row.</p>`,
      TRY(`SELECT d.name AS department, e.name AS recent_hire
FROM departments AS d
LEFT JOIN employees AS e
  ON e.dept_id = d.id AND e.hire_year >= 2021
ORDER BY d.id, e.id;`),
    ],
  },
  {
    id: 'sql-self-join', title: 'Self joins',
    body: [
      `<p>Join a table to itself when rows in that table are related. Give each instance an alias so you can distinguish the two roles. Here, a left join keeps employees who have no manager.</p>`,
      TRY(`SELECT e.name AS employee, m.name AS manager
FROM employees AS e
LEFT JOIN employees AS m ON m.id = e.manager_id
ORDER BY e.id;`),
    ],
  },
  {
    id: 'sql-aggregate', title: 'COUNT, SUM and AVG',
    body: [
      `<p><code>COUNT(*)</code> counts rows. <code>COUNT(column)</code> counts non-NULL values in that column. <code>SUM</code> and <code>AVG</code> ignore NULL inputs and return NULL when there are no non-NULL inputs.</p>`,
      TRY(`SELECT COUNT(*) AS employees, COUNT(dept_id) AS assigned,
       ROUND(AVG(salary), 2) AS average_salary
FROM employees;`),
    ],
  },
  {
    id: 'sql-group-having', title: 'GROUP BY and HAVING',
    body: [
      `<p><code>WHERE</code> filters input rows, <code>GROUP BY</code> produces one result per group, and <code>HAVING</code> filters the groups. Include each selected non-aggregate column in the grouping for predictable, portable queries.</p>`,
      TRY(`SELECT employee_id, SUM(amount) AS revenue
FROM orders
WHERE order_date >= '2026-01-01'
GROUP BY employee_id
HAVING SUM(amount) >= 1000
ORDER BY revenue DESC, employee_id;`),
    ],
  },
  {
    id: 'sql-set-operations', title: 'UNION, INTERSECT and EXCEPT',
    body: [
      `<p>Set operations combine query results with the same number of columns. <code>UNION</code> combines and deduplicates rows, <code>UNION ALL</code> preserves duplicates, <code>INTERSECT</code> keeps common rows, and <code>EXCEPT</code> keeps rows found only in the first result.</p>`,
      TRY(`SELECT id AS employee_id FROM employees WHERE dept_id = 2
UNION
SELECT employee_id FROM orders WHERE amount >= 1000
ORDER BY employee_id;`),
    ],
  },
]);

addDocs('sql', 'Subqueries and window functions', [
  {
    id: 'sql-subqueries', title: 'Scalar and correlated subqueries',
    body: [
      `<p>A scalar subquery supplies a value to its surrounding expression. To make it portable and unambiguous, write it to return at most one row. A correlated subquery refers to a column from the outer query. Here, the average is calculated for the current employee's department.</p>`,
      TRY(`SELECT e.name, e.salary
FROM employees AS e
WHERE e.salary > (
  SELECT AVG(peer.salary)
  FROM employees AS peer
  WHERE peer.dept_id = e.dept_id
)
ORDER BY e.id;`),
    ],
  },
  {
    id: 'sql-exists', title: 'EXISTS and NOT EXISTS',
    body: [
      `<p><code>EXISTS</code> is true when the subquery returns any row. <code>NOT EXISTS</code> is a direct way to find rows with no match. A NULL in the result of a <code>NOT IN</code> subquery can turn a non-match into unknown.</p>`,
      TRY(`SELECT d.name
FROM departments AS d
WHERE NOT EXISTS (
  SELECT 1 FROM employees AS e WHERE e.dept_id = d.id
)
ORDER BY d.id;`),
    ],
  },
  {
    id: 'sql-cte', title: 'Common table expressions',
    body: [
      `<p>A common table expression names an intermediate result for one statement. Use <code>WITH</code> to give a multi-step query a readable structure. The database engine decides how to execute the CTE.</p>`,
      TRY(`WITH totals AS (
  SELECT employee_id, SUM(amount) AS revenue
  FROM orders
  GROUP BY employee_id
)
SELECT e.name, t.revenue
FROM totals AS t
JOIN employees AS e ON e.id = t.employee_id
ORDER BY t.revenue DESC, e.id;`),
    ],
  },
  {
    id: 'sql-recursive-cte', title: 'Recursive CTEs',
    body: [
      `<p>A recursive CTE combines an anchor query with a step that refers back to the CTE. Here, the anchor starts at a root manager and each step finds the next level of reports. For real hierarchies, enforce acyclic data or add an explicit cycle check.</p>`,
      TRY(`WITH RECURSIVE team(id, name, depth) AS (
  SELECT id, name, 0 FROM employees WHERE id = 1
  UNION ALL
  SELECT e.id, e.name, t.depth + 1
  FROM employees AS e
  JOIN team AS t ON e.manager_id = t.id
)
SELECT name, depth FROM team ORDER BY depth, id;`),
    ],
  },
  {
    id: 'sql-rank', title: 'ROW_NUMBER, RANK and DENSE_RANK',
    body: [
      `<p>Window functions add values to individual rows. <code>PARTITION BY</code> restarts numbering by group. <code>ROW_NUMBER</code> assigns unique positions, <code>RANK</code> shares rank among ties and leaves gaps, and <code>DENSE_RANK</code> shares rank without gaps. To filter on a window result, calculate it in a CTE or subquery first.</p>`,
      TRY(`WITH ranked AS (
  SELECT dept_id, id, name, salary,
         ROW_NUMBER() OVER (
           PARTITION BY dept_id ORDER BY salary DESC, id
         ) AS position
  FROM employees
  WHERE dept_id IS NOT NULL
)
SELECT dept_id, name, salary FROM ranked
WHERE position <= 2
ORDER BY dept_id, position;`),
    ],
  },
  {
    id: 'sql-window-frames', title: 'Running totals and LAG',
    body: [
      `<p>A window frame limits the rows included in an aggregate such as a running sum. Specify <code>ROWS</code> and a deterministic sort order for a row-by-row total. <code>LAG</code> reads the previous row in the window order.</p>`,
      TRY(`SELECT id, amount,
       LAG(amount) OVER (ORDER BY order_date, id) AS previous_amount,
       SUM(amount) OVER (
         ORDER BY order_date, id
         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
       ) AS running_total
FROM orders
ORDER BY order_date, id;`),
    ],
  },
]);

addDocs('sql', 'Data changes and performance', [
  {
    id: 'sql-keys', title: 'Keys and constraints',
    body: [
      `<p>A primary key identifies a row. A foreign key restricts values to rows that exist in a related table. <code>NOT NULL</code> requires a value, <code>UNIQUE</code> prevents duplicate key values, and <code>CHECK</code> validates a condition. In SQLite, enable foreign key enforcement per connection before starting a transaction.</p>`,
      TRY(`PRAGMA foreign_keys = ON;
CREATE TABLE projects (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  dept_id INTEGER NOT NULL REFERENCES departments(id),
  budget INTEGER NOT NULL CHECK (budget >= 0)
);
INSERT INTO projects (name, dept_id, budget) VALUES ('Training', 1, 500);
SELECT name, budget FROM projects;`),
    ],
  },
  {
    id: 'sql-writes', title: 'INSERT, UPDATE and DELETE',
    body: [
      `<p><code>INSERT</code> adds rows, <code>UPDATE</code> changes matching rows, and <code>DELETE</code> removes matching rows. Preview the affected rows with a <code>SELECT</code> using the same predicate. An update or delete without <code>WHERE</code> applies to every row.</p>`,
      TRY(`INSERT INTO departments (id, name) VALUES (5, 'Helpdesk');
UPDATE departments SET name = 'Customer Helpdesk' WHERE id = 5;
DELETE FROM departments WHERE id = 4;
SELECT id, name FROM departments ORDER BY id;`),
    ],
  },
  {
    id: 'sql-transactions', title: 'Transactions and rollback',
    body: [
      `<p>A transaction groups changes into one unit of work. <code>COMMIT</code> makes the changes permanent and <code>ROLLBACK</code> discards them. In this example, the final query shows the salary from before the update.</p>`,
      TRY(`BEGIN;
UPDATE employees SET salary = salary + 5000 WHERE id = 1;
ROLLBACK;
SELECT name, salary FROM employees WHERE id = 1;`),
    ],
  },
  {
    id: 'sql-indexes', title: 'Indexes and EXPLAIN QUERY PLAN',
    body: [
      `<p>Indexes can speed up selective filters, joins and sorts. They take storage and add work to writes. In a composite index, the order of columns matters. Run SQLite's <code>EXPLAIN QUERY PLAN</code> to inspect whether it scans a table or searches an index. The planner can choose a scan for small tables or filters that match many rows.</p>`,
      TRY(`CREATE INDEX employees_department_salary ON employees(dept_id, salary);
EXPLAIN QUERY PLAN
SELECT name, salary
FROM employees
WHERE dept_id = 1
ORDER BY salary;`),
    ],
  },
  {
    id: 'sql-parameters', title: 'Query parameters and SQL dialects',
    body: [
      `<p>Bind values through your database driver's parameter API. Parameters represent data values. Choose dynamic identifiers, such as sort columns, from an application-controlled allowlist. Placeholder syntax varies by driver. This Python example uses SQLite's <code>?</code> placeholders.</p>`,
      CODE(`rows = connection.execute(
    "SELECT name FROM employees WHERE dept_id = ? AND salary >= ?",
    (department_id, minimum_salary),
).fetchall()`, 'python'),
      `<p>Check how your database handles date arithmetic, pagination and schema changes before porting a query. The runnable examples here use SQLite syntax.</p>`,
    ],
  },
]);
