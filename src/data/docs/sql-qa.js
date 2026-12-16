// SQL interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('sql', 'Query fundamentals', [
  QA(B, 'What is the difference between WHERE and HAVING?',
    `<p><code>WHERE</code> filters rows before grouping. <code>HAVING</code> filters the groups produced by <code>GROUP BY</code>, so it can test an aggregate such as <code>SUM(amount)</code>.</p>`),
  QA(B, 'How do you find rows with a missing department?',
    `<p>Use <code>WHERE dept_id IS NULL</code>. Comparing a value to NULL with <code>=</code> evaluates to unknown, which <code>WHERE</code> discards.</p>`,
    `SELECT name FROM employees WHERE dept_id IS NULL;`),
  QA(B, 'How do COUNT(*) and COUNT(column) differ?',
    `<p><code>COUNT(*)</code> includes every result row. <code>COUNT(column)</code> includes rows with a non-NULL value in that column. Counting a right-hand primary key after a left join gives zero when there is no match.</p>`),
  QA(B, 'What does DISTINCT apply to when selecting multiple columns?',
    `<p>It applies to the combination of selected values. Two rows are duplicates only if all their selected values match for the purposes of duplicate elimination.</p>`),
  QA(I, 'How would you make the top three rows deterministic if salaries tie?',
    `<p>Sort by salary descending and add a unique secondary key before applying <code>LIMIT</code>. Specify the full sort order whenever the exact rows or their order matter.</p>`,
    `SELECT name, salary FROM employees ORDER BY salary DESC, id LIMIT 3;`),
  QA(I, 'How do UNION and UNION ALL handle duplicates?',
    `<p><code>UNION</code> removes duplicate result rows. <code>UNION ALL</code> preserves all rows and avoids the duplicate-elimination work.</p>`),
]);

addQA('sql', 'Joins and subqueries', [
  QA(B, 'How do INNER JOIN and LEFT JOIN handle unmatched rows?',
    `<p>An inner join returns matching pairs. A left join also returns each unmatched left row, with NULLs for columns on the right.</p>`),
  QA(I, 'How do you count employees per department and include empty departments?',
    `<p>Start with departments and left join employees. Group by the department key and count the employee key, so an unmatched department has a count of zero.</p>`,
    `SELECT d.name, COUNT(e.id) AS employees
FROM departments AS d
LEFT JOIN employees AS e ON e.dept_id = d.id
GROUP BY d.id, d.name
ORDER BY d.id;`),
  QA(I, 'What changes when a right-side filter moves from ON to WHERE in a LEFT JOIN?',
    `<p>A condition in <code>ON</code> restricts which right rows match. A condition such as <code>WHERE e.hire_year >= 2021</code> filters the joined result and removes rows where the right side was NULL.</p>`),
  QA(I, 'Why might a join produce multiple rows per employee?',
    `<p>Each matching pair produces a row. If an employee has several orders, a join to orders repeats that employee. Aggregate orders before joining if the desired result has one row per employee.</p>`),
  QA(I, 'Why can NOT IN behave unexpectedly when its subquery returns NULL?',
    `<p>For a value that matches no known element, a NULL in the list makes membership unknown. <code>WHERE</code> discards unknown results. A correlated <code>NOT EXISTS</code> checks directly whether any row satisfies the equality.</p>`),
  QA(A, 'How do you avoid double-counting when joining two one-to-many relationships?',
    `<p>Aggregate each child relation to one row per parent key before joining. Joining both raw child tables first creates a pair for every combination of matching children and can multiply each child's contribution.</p>`),
]);

addQA('sql', 'CTEs and window functions', [
  QA(I, 'How does a window function differ from GROUP BY?',
    `<p>A window function adds a calculated value to each input row. <code>GROUP BY</code> collapses rows into one result per group. Use a window to show an employee's salary alongside the departmental average.</p>`),
  QA(I, 'How do ROW_NUMBER, RANK and DENSE_RANK handle ties?',
    `<p>For three rows with sort values 100, 100 and 90, <code>ROW_NUMBER</code> gives 1, 2, 3, <code>RANK</code> gives 1, 1, 3, and <code>DENSE_RANK</code> gives 1, 1, 2. Add a unique tie-breaker to <code>ROW_NUMBER</code> when the specific ordering of peers matters.</p>`),
  QA(I, 'How would you find the second-highest distinct salary?',
    `<p>Rank the non-NULL salaries with <code>DENSE_RANK</code> in descending order and select rank 2. Use <code>DISTINCT</code> on the final result if you only want the salary value.</p>`,
    `WITH ranked AS (
  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS salary_rank
  FROM employees WHERE salary IS NOT NULL
)
SELECT DISTINCT salary FROM ranked WHERE salary_rank = 2;`),
  QA(A, 'How do you return the two most recent orders per employee?',
    `<p>Number rows within each employee using <code>ROW_NUMBER()</code>. Order by date descending and break same-date ties with the order ID. Filter on the row number in the outer query.</p>`,
    `WITH ranked AS (
  SELECT id, employee_id, order_date,
         ROW_NUMBER() OVER (
           PARTITION BY employee_id ORDER BY order_date DESC, id DESC
         ) AS position
  FROM orders
)
SELECT id, employee_id, order_date FROM ranked
WHERE position <= 2 ORDER BY employee_id, position;`),
  QA(A, 'Why specify a ROWS frame for a running total?',
    `<p>A default <code>RANGE</code> frame can include every peer tied on the window sort value. An explicit <code>ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code> frame with a unique sort order produces a total that advances one row at a time.</p>`),
  QA(A, 'What are the two parts of a recursive CTE?',
    `<p>The anchor produces starting rows. The recursive term expands them by referring back to the CTE. Recursion finishes when no more rows are produced. Cyclic data may require a visited-path check or another termination rule.</p>`),
]);

addQA('sql', 'Schema, transactions and performance', [
  QA(B, 'What is the difference between a primary key and a foreign key?',
    `<p>A primary key identifies a row in its own table. A foreign key constrains values to an existing key in a related table, which can be the same table for a self-reference.</p>`),
  QA(B, 'What are COMMIT and ROLLBACK?',
    `<p><code>COMMIT</code> completes a transaction and makes its changes permanent. <code>ROLLBACK</code> abandons changes made in the transaction.</p>`),
  QA(I, 'What does ACID stand for?',
    `<p>Atomicity means a transaction succeeds or fails as a unit. Consistency means a valid transaction preserves integrity rules. Isolation governs how concurrent transactions observe one another. Durability means committed changes survive failures covered by the database's guarantees.</p>`),
  QA(I, 'Why would you parameterize a query?',
    `<p>The driver binds data separately from SQL syntax. That keeps user-supplied values from being interpreted as SQL and handles quoting and type conversion. Choose dynamic table or column names from an allowlist.</p>`),
  QA(A, 'Why does column order matter in a composite index?',
    `<p>An index on <code>(dept_id, salary)</code> is ordered by department first and salary within a department. It is a good candidate for a query that filters by department and sorts by salary. Inspect the plan to see which access path the engine chooses.</p>`),
  QA(A, 'How would you investigate a slow query?',
    `<p>Start with the plan and realistic data. Check scans, join conditions, cardinality, filters and sorts. Make a targeted query or index change, then measure again and account for the added write cost of any new index.</p>`),
]);
})();
