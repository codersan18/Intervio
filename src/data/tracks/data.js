// Data & database technologies
// Every SQL lesson runs against this sample database (SQLite, in your browser).
window.SQL_SAMPLE_DB = `
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
INSERT INTO departments VALUES (1,'Engineering'),(2,'Sales'),(3,'Marketing'),(4,'Support');
CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL, dept_id INTEGER REFERENCES departments(id), salary INTEGER, hire_year INTEGER, manager_id INTEGER);
INSERT INTO employees VALUES
 (1,'Ada',1,120000,2018,NULL),(2,'Linus',1,95000,2020,1),(3,'Grace',1,110000,2019,1),
 (4,'Alan',2,70000,2021,NULL),(5,'Barbara',2,65000,2022,4),(6,'Ken',3,80000,2020,NULL),
 (7,'Margaret',NULL,60000,2023,NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, employee_id INTEGER REFERENCES employees(id), amount INTEGER, order_date TEXT);
INSERT INTO orders VALUES (1,4,1200,'2026-01-05'),(2,4,800,'2026-01-19'),(3,5,450,'2026-02-02'),(4,4,2300,'2026-02-14'),(5,5,1600,'2026-03-01'),(6,6,300,'2026-03-03');
`;

addTrack({
  id: 'sql', name: 'SQL', category: 'data', icon: 'SQL', color: '#38bdf8', lang: 'sql', roleId: 'sql',
  blurb: 'Query relational databases — asked in almost every backend, data and analyst interview.',
  lessons: [
    {
      id: 'sql-select', title: 'SELECT, WHERE & ORDER BY',
      body: `<p>SQL reads data with <code>SELECT columns FROM table</code>. Filter rows with <code>WHERE</code>, sort with <code>ORDER BY</code> (<code>ASC</code>/<code>DESC</code>) and cap results with <code>LIMIT</code>.</p>
<ul><li>Combine conditions with <code>AND</code>, <code>OR</code>, <code>IN (…)</code>, <code>BETWEEN</code>, <code>LIKE 'A%'</code>.</li>
<li><code>NULL</code> means unknown: test it with <code>IS NULL</code>, never <code>= NULL</code>.</li></ul>
<p>The sample database has <code>employees</code> (id, name, dept_id, salary, hire_year, manager_id), <code>departments</code> (id, name) and <code>orders</code> (id, employee_id, amount, order_date). Each result row prints with its columns separated by <code>|</code>.</p>`,
      code: `SELECT name, hire_year
FROM employees
WHERE hire_year >= 2020 AND dept_id IS NOT NULL
ORDER BY hire_year, name;`,
      exercise: {
        task: 'List the <code>name</code> and <code>salary</code> of employees earning <b>more than 75000</b>, highest salary first.',
        starter: `-- write your query here
SELECT * FROM employees;
`,
        solution: `SELECT name, salary
FROM employees
WHERE salary > 75000
ORDER BY salary DESC;`,
        expected: 'Ada | 120000\nGrace | 110000\nLinus | 95000\nKen | 80000',
      },
    },
    {
      id: 'sql-joins', title: 'JOINs & GROUP BY',
      body: `<p><b>JOINs</b> combine tables. <code>INNER JOIN</code> keeps only matching rows; <code>LEFT JOIN</code> keeps every row of the left table and fills missing matches with <code>NULL</code>.</p>
<p><b>GROUP BY</b> collapses rows into groups so aggregates (<code>COUNT</code>, <code>SUM</code>, <code>AVG</code>, <code>MIN</code>, <code>MAX</code>) compute one value per group. Filter groups with <code>HAVING</code> (after grouping), rows with <code>WHERE</code> (before).</p>
<p>Tip: <code>COUNT(*)</code> counts rows; <code>COUNT(column)</code> skips NULLs — that matters with LEFT JOINs.</p>`,
      code: `SELECT e.name, SUM(o.amount) AS total_sales
FROM employees e
JOIN orders o ON o.employee_id = e.id
GROUP BY e.id, e.name
HAVING SUM(o.amount) > 1000
ORDER BY total_sales DESC;`,
      exercise: {
        task: 'Show every department’s <code>name</code> and its number of employees as <code>headcount</code> — <b>including departments with no employees</b> (headcount 0). Order by headcount (highest first), then by name.',
        starter: `-- hint: LEFT JOIN departments to employees, then GROUP BY
SELECT name FROM departments;
`,
        solution: `SELECT d.name, COUNT(e.id) AS headcount
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
GROUP BY d.id, d.name
ORDER BY headcount DESC, d.name;`,
        expected: 'Engineering | 3\nSales | 2\nMarketing | 1\nSupport | 0',
      },
    },
    {
      id: 'sql-windows', title: 'Subqueries, CTEs & window functions',
      body: `<p>A <b>CTE</b> (<code>WITH name AS (…)</code>) names a subquery so complex queries read top to bottom.</p>
<p><b>Window functions</b> calculate across related rows <i>without collapsing them</i>: <code>RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC)</code> ranks employees inside each department. Others: <code>ROW_NUMBER</code>, <code>DENSE_RANK</code>, <code>LAG</code>/<code>LEAD</code>, running <code>SUM(...) OVER (ORDER BY ...)</code>.</p>
<p>Classic interview tasks — "top N per group", "second highest salary", "running total" — are all window-function problems.</p>`,
      code: `WITH monthly AS (
  SELECT substr(order_date, 1, 7) AS month, SUM(amount) AS revenue
  FROM orders GROUP BY month
)
SELECT month, revenue,
       SUM(revenue) OVER (ORDER BY month) AS running_total
FROM monthly;`,
      exercise: {
        task: 'Rank employees by salary <b>within their department</b>. Return the department name, employee name and the rank (1 = highest paid) for employees that have a department, ordered by department name then rank.',
        starter: `-- hint: RANK() OVER (PARTITION BY ... ORDER BY ...)
SELECT name, salary FROM employees;
`,
        solution: `SELECT d.name, e.name,
       RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rnk
FROM employees e
JOIN departments d ON d.id = e.dept_id
ORDER BY d.name, rnk;`,
        expected: 'Engineering | Ada | 1\nEngineering | Grace | 2\nEngineering | Linus | 3\nMarketing | Ken | 1\nSales | Alan | 1\nSales | Barbara | 2',
      },
    },
  ],
});

addTrack({
  id: 'postgresql', name: 'PostgreSQL', category: 'data', icon: 'PG', color: '#336791',
  blurb: 'The most popular open-source database: indexes, transactions, MVCC and JSONB.',
  lessons: [
    {
      id: 'pg-indexes', title: 'Indexes & query plans',
      body: `<p>An <b>index</b> is a separate structure (usually a <b>B-tree</b>) that lets the database find rows without scanning the whole table. It speeds up reads but costs storage and slows writes.</p>
<ul><li>Choose indexes for recurring <code>WHERE</code>, <code>JOIN</code> and <code>ORDER BY</code> patterns. A <b>composite B-tree index</b> on (a, b) is usually most efficient when the query constrains its leading column, a.</li>
<li>Other types: <b>GIN</b> (JSONB, arrays, full-text), <b>GiST</b> (geo), <b>BRIN</b> (huge append-only tables), partial and expression indexes.</li>
<li><code>EXPLAIN ANALYZE</code> shows the actual plan: look for <i>Seq Scan</i> on big tables and estimated vs actual row counts.</li></ul>`,
      codeLang: 'sql',
      code: `CREATE INDEX idx_orders_customer_date ON orders (customer_id, created_at DESC);

EXPLAIN ANALYZE
SELECT * FROM orders WHERE customer_id = 42 ORDER BY created_at DESC LIMIT 10;
-- Index Scan using idx_orders_customer_date ... (actual time=0.03..0.05 rows=10)`,
      quiz: [
        Q('A composite index on (last_name, first_name) helps which query most?', ["WHERE first_name = 'Ada'", "WHERE last_name = 'Lovelace'", "WHERE email = 'x'", 'None of them'], 1, 'A filter on the leading column usually narrows the part of the index PostgreSQL needs to scan.'),
        Q('What is a downside of adding many indexes?', ['Slower SELECTs', 'Slower INSERT/UPDATE/DELETE and more storage', 'Data loss', 'No downside'], 1, 'Every write must update every index.'),
        Q('Which index type suits querying inside JSONB documents?', ['B-tree', 'GIN', 'Hash', 'BRIN'], 1, 'GIN indexes keys/values inside JSONB, arrays and text vectors.'),
      ],
    },
    {
      id: 'pg-transactions', title: 'Transactions, ACID & isolation levels',
      body: `<p>A <b>transaction</b> groups statements into one all-or-nothing unit (<code>BEGIN … COMMIT</code> / <code>ROLLBACK</code>). <b>ACID</b>: Atomicity, Consistency, Isolation, Durability.</p>
<p>PostgreSQL uses <b>MVCC</b>: updates create new row versions while ordinary reads can see the versions visible to their snapshot. Locking reads and some commands still acquire conflicting locks. <code>VACUUM</code> reclaims versions that are no longer needed.</p>
<p>Isolation levels: <b>Read Committed</b> (default — each statement sees committed data), <b>Repeatable Read</b> (a snapshot for the whole transaction), <b>Serializable</b> (as if transactions ran one at a time; may need retries). Use <code>SELECT … FOR UPDATE</code> to lock rows you will change.</p>`,
      codeLang: 'sql',
      code: `BEGIN;
SELECT balance FROM accounts WHERE id = 1 FOR UPDATE;   -- lock the row
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;   -- both updates or neither`,
      quiz: [
        Q('What does the A in ACID guarantee?', ['Availability', 'Atomicity — all statements succeed or none do', 'Authentication', 'Asynchrony'], 1, 'A failed transaction leaves no partial changes.'),
        Q("What is PostgreSQL's default isolation level?", ['Read Uncommitted', 'Read Committed', 'Repeatable Read', 'Serializable'], 1, 'Each statement sees data committed before it began.'),
        Q('What does MVCC let PostgreSQL do?', ['Compress data', 'Let readers and writers work concurrently without blocking each other', 'Replicate across regions', 'Encrypt rows'], 1, 'Each transaction sees a consistent snapshot of row versions.'),
      ],
    },
    {
      id: 'pg-features', title: 'Schema design, JSONB & scaling',
      body: `<p>Design with <b>normalisation</b> (no duplicated facts), proper <b>constraints</b> (<code>PRIMARY KEY</code>, <code>FOREIGN KEY</code>, <code>UNIQUE</code>, <code>CHECK</code>, <code>NOT NULL</code>) and the right types (<code>timestamptz</code>, <code>numeric</code> for money, <code>uuid</code>).</p>
<p><b>JSONB</b> stores flexible documents with indexing — handy for semi-structured fields, but keep core data in columns.</p>
<p>Scaling: connection pooling (PgBouncer), read replicas, <b>partitioning</b> large tables (by date), caching, and — last — sharding (e.g. Citus).</p>`,
      codeLang: 'sql',
      code: `CREATE TABLE products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sku text UNIQUE NOT NULL,
  price numeric(10,2) CHECK (price >= 0),
  attributes jsonb DEFAULT '{}'
);
CREATE INDEX ON products USING gin (attributes);
SELECT sku FROM products WHERE attributes @> '{"color": "red"}';`,
      quiz: [
        Q('Which type should store money?', ['float', 'real', 'numeric', 'text'], 2, 'numeric is exact; floating point types round.'),
        Q('Why use a connection pooler like PgBouncer?', ['To encrypt data', 'Each Postgres connection is a process; pooling serves many clients with few connections', 'To back up data', 'To create indexes'], 1, 'Too many connections exhaust memory.'),
        Q('When is table partitioning useful?', ['Tiny tables', 'Very large tables usually queried by a range such as date', 'Every table', 'Only for JSONB'], 1, 'Queries scan only relevant partitions, and old ones can be dropped cheaply.'),
      ],
    },
  ],
  interview: {
    topics: 'PostgreSQL indexes (B-tree, GIN, composite, partial), EXPLAIN ANALYZE and query tuning, transactions and ACID, MVCC and VACUUM, isolation levels and locking, schema design and constraints, JSONB, replication, partitioning and connection pooling',
    questions: [
      IQ('How do indexes work and when should you add one?', 'b-tree|btree;scan|lookup;where|join|order by;write|insert|storage', 'Most indexes are B-trees that map column values to row locations so lookups avoid full scans. Add them for columns used in WHERE, JOIN and ORDER BY on large tables; they cost storage and slow writes, so verify with EXPLAIN ANALYZE.'),
      IQ('Explain ACID.', 'atomic;consisten;isolat;durab', 'Atomicity (all or nothing), Consistency (constraints always hold), Isolation (concurrent transactions don’t interfere, per isolation level), Durability (committed data survives crashes via the write-ahead log).'),
      IQ('What is MVCC and why does PostgreSQL need VACUUM?', 'version|snapshot;readers|block;dead|old|tuple;vacuum|bloat', 'MVCC keeps multiple row versions so each transaction sees a consistent snapshot and readers don’t block writers. Updates and deletes leave dead tuples, which VACUUM (autovacuum) reclaims to prevent bloat and transaction ID wraparound.'),
      IQ('How would you investigate a slow query?', 'explain|analyze;seq scan|sequential;index;statistic|analyze|estimate;n\\+1|rewrite|limit', 'Run EXPLAIN ANALYZE, look for sequential scans, bad row estimates and expensive sorts/joins, add or fix indexes, update statistics, rewrite the query (avoid functions on indexed columns, SELECT *), and check pg_stat_statements for the worst offenders.'),
      IQ('What are transaction isolation levels and what anomalies do they prevent?', 'read committed;repeatable read;serializable;dirty|phantom|non-repeatable', 'Read Committed prevents dirty reads; Repeatable Read also prevents non-repeatable reads (and in Postgres, phantoms); Serializable prevents all anomalies including write skew, at the cost of serialization failures that must be retried.'),
      IQ('How do you scale a PostgreSQL database?', 'replica|replication;pool|pgbouncer;partition;cach;shard|citus;vertical', 'Tune queries and indexes first, then scale vertically, add connection pooling, read replicas for read traffic, caching, partition large tables, and shard (e.g. Citus) when one primary can no longer handle writes.'),
    ],
  },
});

addTrack({
  id: 'mongodb', name: 'MongoDB', category: 'data', icon: 'Mg', color: '#47a248',
  blurb: 'The leading document database: flexible schemas, aggregation and horizontal scaling.',
  lessons: [
    {
      id: 'mongo-documents', title: 'Documents, collections & CRUD',
      body: `<p>MongoDB stores <b>documents</b> (JSON-like BSON) in <b>collections</b>. Documents in one collection can have different fields, and every document has a unique <code>_id</code>.</p>
<ul><li>CRUD: <code>insertOne</code>, <code>find</code>, <code>updateOne</code> (with operators like <code>$set</code>, <code>$inc</code>, <code>$push</code>), <code>deleteOne</code>.</li>
<li>Query operators: <code>$gt</code>, <code>$in</code>, <code>$and</code>, <code>$regex</code>, and dot notation for nested fields (<code>"address.city"</code>).</li></ul>`,
      codeLang: 'js',
      code: `db.users.insertOne({ name: "Ada", skills: ["math", "code"], address: { city: "London" }, logins: 0 });

db.users.find({ "address.city": "London", logins: { $lt: 5 } }, { name: 1, _id: 0 });

db.users.updateOne({ name: "Ada" }, { $inc: { logins: 1 }, $push: { skills: "engines" } });`,
      quiz: [
        Q('What does $set do in an update?', ['Replaces the whole document', 'Sets specific fields, leaving others unchanged', 'Creates an index', 'Deletes a field'], 1, 'Without an operator, update/replace would overwrite the document.'),
        Q('How do you query a nested field city inside address?', ['address->city', '"address.city"', 'address[city]', 'address/city'], 1, 'Dot notation reaches into embedded documents.'),
        Q('Is every document in a collection required to have the same fields?', ['Yes', 'No — the schema is flexible (validation is optional)', 'Only with _id', 'Only in sharded clusters'], 1, 'You can add JSON Schema validation if you need it.'),
      ],
    },
    {
      id: 'mongo-modeling', title: 'Data modelling: embed vs reference',
      body: `<p>Model around how the app <b>reads</b> data.</p>
<ul><li><b>Embed</b> related data that is read together and bounded in size (an order’s line items, a user’s addresses) — one read, atomic updates.</li>
<li><b>Reference</b> (store ids) when data is large, unbounded, shared or changes independently (a product used by many orders, millions of comments).</li>
<li>A BSON document has a 16 MiB size limit. Keep embedded arrays bounded.</li></ul>`,
      codeLang: 'js',
      code: `// Embedded: read an order with its items in one query
{ _id: 1, customerId: 42, items: [{ sku: "B-1", qty: 2, price: 12 }], total: 24 }

// Referenced: comments live in their own collection
{ _id: 9001, postId: 7, author: "Ada", text: "Great post!" }`,
      quiz: [
        Q('When should you embed data?', ['Always', 'When it is read together and bounded in size', 'When it is shared by many documents', 'When it grows forever'], 1, 'Embedding is great for one-to-few relationships.'),
        Q('What is the maximum size of a single MongoDB document?', ['1 MiB', '16 MiB', '1 GiB', 'Unlimited'], 1, 'A BSON document has a 16 MiB size limit.'),
        Q('Comments on a viral post (millions) should be…', ['Embedded in the post', 'Stored in a separate collection referencing the post', 'Stored in a string', 'Not stored'], 1, 'Unbounded one-to-many relationships use references.'),
      ],
    },
    {
      id: 'mongo-aggregation', title: 'Aggregation, indexes & scaling',
      body: `<p>The <b>aggregation pipeline</b> transforms documents through stages: <code>$match</code> (filter), <code>$group</code>, <code>$sort</code>, <code>$project</code>, <code>$lookup</code> (join), <code>$unwind</code>. Put <code>$match</code> early so indexes are used.</p>
<p>Indexes work much like SQL (single, compound, text, TTL). Scale with <b>replica sets</b> (automatic failover, read replicas) and <b>sharding</b> by a shard key with high cardinality and even distribution.</p>`,
      codeLang: 'js',
      code: `db.orders.aggregate([
  { $match: { status: "paid", createdAt: { $gte: ISODate("2026-01-01") } } },
  { $group: { _id: "$customerId", revenue: { $sum: "$total" }, orders: { $count: {} } } },
  { $sort: { revenue: -1 } },
  { $limit: 5 }
]);`,
      quiz: [
        Q('Why put $match first in a pipeline?', ['Required syntax', 'It reduces documents early and can use indexes', 'It sorts results', 'It joins collections'], 1, 'Less data flows through later stages.'),
        Q('Which stage performs a join with another collection?', ['$unwind', '$lookup', '$group', '$merge'], 1, '$lookup is a left outer join.'),
        Q('What makes a good shard key?', ['A boolean field', 'High cardinality and evenly distributed writes', 'A constantly increasing timestamp only', 'The _id of a single customer'], 1, 'Range-sharding an increasing key can concentrate new writes on one shard.'),
      ],
    },
  ],
  interview: {
    topics: 'MongoDB documents and BSON, CRUD and update operators, schema design (embedding vs referencing), indexes, the aggregation pipeline, transactions, replica sets, sharding and shard keys, and when to choose MongoDB over a relational database',
    questions: [
      IQ('When would you choose MongoDB over a relational database?', 'flexib|schema;document|json;scale|horizontal|shard;transaction|relation|join', 'For flexible or evolving schemas, document-shaped data read as a unit, and horizontal scaling needs. Prefer relational databases for highly relational data, complex joins and strict multi-table transactions.'),
      IQ('How do you decide between embedding and referencing?', 'embed;reference;read together|access pattern;bounded|unbounded|16', 'Embed bounded data read together. Reference data that is large, unbounded, shared or updated independently. Design around access patterns and the 16 MiB BSON document limit.'),
      IQ('Explain the aggregation pipeline.', 'stage;\\$match|match;\\$group|group;\\$lookup|lookup|\\$project', 'Documents pass through ordered stages such as $match, $group, $sort, $project, $lookup and $unwind, each transforming the stream. Filter early with $match to use indexes and reduce work.'),
      IQ('What is a replica set?', 'primary;secondar;failover|election;read|durab', 'A group of mongod nodes with one primary taking writes and secondaries replicating its oplog. If the primary fails, an election promotes a secondary (automatic failover); secondaries can serve reads.'),
      IQ('How does sharding work and what makes a good shard key?', 'shard key;cardinality;distribut|even|hot;chunk|mongos|router', 'Data is split into chunks by shard key across shards, with mongos routing queries. A good key has high cardinality, spreads writes evenly (avoid monotonically increasing keys) and matches common query filters.'),
      IQ('Does MongoDB support transactions?', 'multi-document;acid;single document|atomic;replica set|performance', 'Single-document operations are always atomic; multi-document ACID transactions are supported on replica sets and sharded clusters since 4.0/4.2, but they cost performance, so good schema design minimises the need.'),
    ],
  },
});

addTrack({
  id: 'pandas', name: 'Python for Data (pandas)', category: 'data', icon: 'pd', color: '#e70488', lang: 'py', docsLang: 'pandas',
  blurb: 'Clean, analyse and summarise data with pandas — the core tool for analysts and data scientists.',
  lessons: [
    {
      id: 'pandas-dataframes', title: 'DataFrames: load, select & filter',
      body: `<p>A <b>DataFrame</b> is a table with labelled columns; each column is a <b>Series</b>. Load data with <code>pd.read_csv</code>, <code>read_excel</code>, <code>read_sql</code>.</p>
<ul><li>Inspect: <code>df.head()</code>, <code>df.info()</code>, <code>df.describe()</code>, <code>df.shape</code>.</li>
<li>Select columns <code>df[["name", "salary"]]</code>; rows by label <code>df.loc[...]</code> or position <code>df.iloc[...]</code>.</li>
<li>Filter with boolean masks: <code>df[(df.salary &gt; 70000) &amp; (df.dept == "Sales")]</code> — use <code>&amp;</code>/<code>|</code> and parentheses, not <code>and</code>/<code>or</code>.</li></ul>`,
      codeLang: 'python',
      code: `import pandas as pd

df = pd.DataFrame({
    "name": ["Ada", "Linus", "Alan", "Barbara"],
    "dept": ["Eng", "Eng", "Sales", "Sales"],
    "salary": [120000, 95000, 70000, 65000],
})
high = df[df["salary"] > 80000]
print(high[["name", "salary"]])
print(df.loc[df["dept"] == "Sales", "name"].tolist())   # ['Alan', 'Barbara']`,
      quiz: [
        Q('How do you combine two conditions in a pandas filter?', ['df[a and b]', 'df[(a) & (b)]', 'df[a, b]', 'df.and(a, b)'], 1, 'Element-wise & and |, with parentheses because of operator precedence.'),
        Q('What is the difference between loc and iloc?', ['None', 'loc uses labels, iloc uses integer positions', 'iloc is faster always', 'loc only works on columns'], 1, 'df.loc["row_label", "col"] vs df.iloc[0, 2].'),
        Q('Which method gives summary statistics of numeric columns?', ['df.info()', 'df.describe()', 'df.head()', 'df.stats()'], 1, 'count, mean, std, min, quartiles, max.'),
      ],
    },
    {
      id: 'pandas-cleaning', title: 'Cleaning data: missing values, types, duplicates',
      body: `<p>Real data is messy. Typical cleaning steps:</p>
<ul><li>Missing values: find with <code>df.isna().sum()</code>; drop with <code>dropna()</code> or fill with <code>fillna()</code> (mean, median, a constant, forward-fill).</li>
<li>Types: <code>astype("int")</code>, <code>pd.to_datetime</code>, <code>pd.to_numeric(errors="coerce")</code>.</li>
<li>Duplicates: <code>df.duplicated()</code>, <code>drop_duplicates(subset=[...])</code>.</li>
<li>Text: <code>df["city"].str.strip().str.title()</code>.</li></ul>
<p>Avoid row-by-row loops — vectorised column operations are much faster.</p>`,
      codeLang: 'python',
      code: `df["signup"] = pd.to_datetime(df["signup"], errors="coerce")
df["age"] = df["age"].fillna(df["age"].median())
df["city"] = df["city"].str.strip().str.title()
df = df.drop_duplicates(subset=["email"])
print(df.isna().sum())`,
      quiz: [
        Q('How do you count missing values per column?', ['df.count()', 'df.isna().sum()', 'df.null()', 'len(df)'], 1, 'isna() gives booleans; sum() counts the True values.'),
        Q('Why prefer vectorised operations over iterrows()?', ['They are shorter only', 'They run in optimised C/NumPy code, often 100x faster', 'iterrows is deprecated', 'They use less disk'], 1, 'Loops in Python are slow for large data.'),
        Q('What does errors="coerce" do in pd.to_numeric?', ['Raises errors', 'Turns invalid values into NaN', 'Deletes rows', 'Rounds numbers'], 1, 'Bad values become NaN so you can handle them.'),
      ],
    },
    {
      id: 'pandas-groupby', title: 'groupby, merge & pivot tables',
      body: `<p><b>groupby</b> splits data into groups, applies an aggregation, and combines the results — like SQL <code>GROUP BY</code>: <code>df.groupby("dept")["salary"].agg(["mean", "max"])</code>.</p>
<p><b>merge</b> joins DataFrames like SQL joins (<code>how="left"</code>, <code>"inner"</code>, ...). <b>pivot_table</b> reshapes data into a spreadsheet-style summary. Visualise with <code>df.plot()</code> (matplotlib) or seaborn.</p>`,
      codeLang: 'python',
      code: `summary = df.groupby("dept").agg(headcount=("name", "count"), avg_salary=("salary", "mean"))

orders = pd.DataFrame({"name": ["Alan", "Alan", "Barbara"], "amount": [1200, 800, 450]})
merged = df.merge(orders, on="name", how="left")

pivot = merged.pivot_table(index="dept", values="amount", aggfunc="sum", fill_value=0)
print(summary, pivot, sep="\\n\\n")`,
      quiz: [
        Q('Which SQL concept does df.merge correspond to?', ['WHERE', 'JOIN', 'ORDER BY', 'LIMIT'], 1, 'merge supports inner, left, right and outer joins.'),
        Q('What does groupby("dept")["salary"].mean() return?', ['One number', 'The mean salary for each department', 'A sorted DataFrame', 'An error'], 1, 'One value per group, indexed by dept.'),
        Q('What is a pivot table for?', ['Deleting columns', 'Summarising values by row and column categories', 'Reading CSV', 'Fixing types'], 1, 'Like Excel pivot tables.'),
      ],
    },
  ],
  interview: {
    topics: 'data analysis with Python and pandas (DataFrames, indexing, filtering, groupby, merge, pivot tables, handling missing data and duplicates, vectorisation), NumPy basics, data visualisation, basic statistics (mean vs median, distributions, outliers, correlation vs causation), and how an analyst approaches a business question',
    questions: [
      IQ('How do you handle missing data?', 'drop|dropna;fill|impute|fillna;mean|median|mode;why|pattern|random|bias', 'First understand why values are missing (random or systematic). Then drop rows/columns if few and harmless, impute with mean/median/mode, forward-fill for time series, model-based imputation, or add a "missing" indicator — and document the choice.'),
      IQ('Explain groupby in pandas.', 'split;apply|aggregat;combine;sum|mean|count', 'groupby splits rows into groups by key columns, applies an aggregation or transformation (sum, mean, count, custom functions) to each group, and combines the results — the split-apply-combine pattern, like SQL GROUP BY.'),
      IQ('What is the difference between merge, join and concat?', 'merge|key|column;join|index;concat|stack|append|axis', 'merge joins on columns like SQL joins; join is a convenience for joining on the index; concat stacks DataFrames along rows or columns without matching keys.'),
      IQ('When would you use the median instead of the mean?', 'outlier|skew;robust;income|salary|price', 'When the data is skewed or has outliers (incomes, house prices): the median is robust, while a few extreme values can pull the mean far from typical values.'),
      IQ('How do you make pandas code fast on large datasets?', 'vectori;loop|iterrows|apply;dtype|categor;chunk|parquet|polars|dask', 'Use vectorised operations instead of loops/apply, efficient dtypes (category, smaller ints), read only needed columns, process in chunks, store as Parquet, and use tools like Polars, DuckDB or Dask for very large data.'),
      IQ('Walk me through how you would analyse why sales dropped last month.', 'clarif|define|metric;segment|break down|region|product;compare|trend|season;data quality|check;hypothes', 'Clarify the metric and time frame, check data quality, compare with trends and seasonality, segment by region, product, channel and customer type to locate the drop, form and test hypotheses (pricing, outages, competitors, campaigns), and present findings with recommendations.'),
    ],
  },
});
