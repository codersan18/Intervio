// PostgreSQL examples for a scratch database. The first page creates the sample tables.
addDocs('postgresql', 'Tables, types and queries', [
  {
    id: 'pg-doc-start', title: 'Getting started with a sample database',
    body: [
      `<p>Connect to an empty PostgreSQL scratch database with <code>psql</code> or a SQL editor. Run this setup once to create the tables used throughout the reference. Examples use PostgreSQL syntax and work on PostgreSQL 16. Administration pages identify prerequisites that go beyond the sample schema.</p>`,
      CODE(`CREATE TABLE customers (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL UNIQUE
);

CREATE TABLE orders (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id bigint NOT NULL REFERENCES customers(id),
  external_ref text NOT NULL UNIQUE,
  state text NOT NULL CHECK (state IN ('pending', 'paid', 'cancelled')),
  total numeric(12, 2) NOT NULL CHECK (total >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb
);

INSERT INTO customers (email)
VALUES ('ada@example.test'), ('sam@example.test');

INSERT INTO orders (customer_id, external_ref, state, total, created_at, metadata)
VALUES
  (1, 'web-101', 'paid', 25.00, '2026-01-03 09:00+00', '{"channel":"web"}'),
  (1, 'app-102', 'pending', 18.50, '2026-01-08 10:00+00', '{"channel":"app"}'),
  (2, 'web-103', 'paid', 42.00, '2026-02-02 12:00+00', '{"channel":"web"}');`, 'sql'),
    ],
  },
  {
    id: 'pg-doc-types', title: 'Exact amounts, identity values and timestamps',
    body: [
      `<p>Use <code>numeric</code> where exact decimal arithmetic matters, and choose precision and scale for the domain. An identity column generates values from a sequence. Add a primary key or unique constraint for uniqueness. <code>timestamptz</code> stores an instant, which is rendered in the session's time zone. Store a zone name separately when that name is part of the record.</p>`,
      CODE(`SELECT total, created_at,
       created_at AT TIME ZONE 'America/New_York' AS local_wall_time
FROM orders
WHERE external_ref = 'web-101';`, 'sql'),
    ],
  },
  {
    id: 'pg-doc-constraints', title: 'Primary keys, foreign keys and invariants',
    body: [
      `<p>Use constraints for rules that must hold regardless of which application writes the data. A primary key identifies a row. A foreign key requires a matching referenced value for a non-NULL key in a simple reference. Pair a <code>CHECK</code> with <code>NOT NULL</code> when the value is required. PostgreSQL does not automatically index the referencing side of a foreign key.</p>`,
      CODE(`CREATE TABLE order_items (
  order_id bigint REFERENCES orders(id),
  line_no integer CHECK (line_no > 0),
  sku text NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (order_id, line_no)
);`, 'sql'),
    ],
  },
  {
    id: 'pg-doc-returning', title: 'Returning values from writes',
    body: [
      `<p><code>RETURNING</code> makes the affected rows available directly from an <code>INSERT</code>, <code>UPDATE</code> or <code>DELETE</code>. An insert can return generated keys and defaults. An update can return its new row values. This sample wraps the write in a transaction and rolls it back to keep the seed orders intact.</p>`,
      CODE(`BEGIN;
UPDATE orders
SET state = 'paid'
WHERE external_ref = 'app-102' AND state = 'pending'
RETURNING id, external_ref, state;
ROLLBACK;`, 'sql'),
    ],
  },
  {
    id: 'pg-doc-upsert', title: 'Upserts with ON CONFLICT',
    body: [
      `<p><code>ON CONFLICT</code> lets a unique key define when an insert should take an alternate path. Use <code>DO NOTHING</code> to skip a duplicate, or <code>DO UPDATE</code> to update fields. Inside an update, <code>EXCLUDED</code> represents the proposed row. Choose the fields that may change when a key is reused.</p>`,
      CODE(`BEGIN;
INSERT INTO orders (customer_id, external_ref, state, total, metadata)
VALUES (1, 'web-101', 'paid', 25.00, '{"channel":"web","campaign":"spring"}')
ON CONFLICT (external_ref) DO UPDATE
  SET metadata = orders.metadata || EXCLUDED.metadata
RETURNING id, external_ref, metadata;
ROLLBACK;`, 'sql'),
    ],
  },
  {
    id: 'pg-doc-aggregate', title: 'Conditional aggregates and window functions',
    body: [
      `<p>An aggregate with <code>FILTER</code> counts or sums just the rows meeting a condition. A window function preserves each result row and computes a value over related rows. This query attaches each customer's total paid spend to every one of their orders.</p>`,
      CODE(`SELECT external_ref, state, total,
       SUM(total) FILTER (WHERE state = 'paid')
         OVER (PARTITION BY customer_id) AS customer_paid_total
FROM orders
ORDER BY customer_id, created_at, id;`, 'sql'),
    ],
  },
]);

addDocs('postgresql', 'Indexes and query plans', [
  {
    id: 'pg-doc-btree', title: 'B-tree indexes and useful access paths',
    body: [
      `<p>B-tree indexes support equality, range conditions and ordered scans. An index helps most when it narrows the work or provides a useful order. Each additional index uses disk space and can add write or maintenance cost. PostgreSQL can reasonably choose a sequential scan for a small table such as the sample orders table.</p>`,
      CODE(`CREATE INDEX orders_created_at_idx ON orders (created_at);

SELECT external_ref, created_at
FROM orders
WHERE created_at >= '2026-02-01 00:00+00'
ORDER BY created_at;`, 'sql'),
    ],
  },
  {
    id: 'pg-doc-composite', title: 'Multicolumn indexes and sort order',
    body: [
      `<p>In a multicolumn B-tree, equality conditions on leading columns and a range or sort on the next columns often make an efficient access path. Match the order to recurring query shapes. An index on customer and time fits a customer's recent orders. Evaluate a time-only query separately using its plan.</p>`,
      CODE(`CREATE INDEX orders_customer_recent_idx
ON orders (customer_id, created_at DESC, id DESC);

SELECT id, external_ref, created_at
FROM orders
WHERE customer_id = 1
ORDER BY created_at DESC, id DESC
LIMIT 10;`, 'sql'),
      `<p><a href="https://www.postgresql.org/docs/16/indexes-multicolumn.html">PostgreSQL 16 multicolumn index documentation</a></p>`,
    ],
  },
  {
    id: 'pg-doc-partial-expression', title: 'Partial and expression indexes',
    body: [
      `<p>A partial index covers rows that satisfy a predicate. The planner must be able to establish that the query implies that predicate. An expression index stores computed values, such as <code>lower(email)</code>, and supports queries that use the indexed expression. Use a unique expression index only if that expression defines the desired uniqueness rule.</p>`,
      CODE(`CREATE INDEX orders_pending_idx ON orders (created_at, id)
WHERE state = 'pending';

CREATE INDEX customers_lower_email_idx ON customers (lower(email));

SELECT id FROM customers WHERE lower(email) = 'ada@example.test';`, 'sql'),
    ],
  },
  {
    id: 'pg-doc-jsonb', title: 'JSONB, containment and GIN',
    body: [
      `<p>Use <code>jsonb</code> for flexible attributes that have useful query patterns. <code>-&gt;&gt;</code> extracts a scalar as text, and <code>@&gt;</code> tests containment. A GIN index can support containment queries. Keep values with essential constraints or relationships in regular columns where those rules are easier to express.</p>`,
      CODE(`CREATE INDEX orders_metadata_gin_idx ON orders USING gin (metadata);

SELECT external_ref, metadata->>'channel' AS channel
FROM orders
WHERE metadata @> '{"channel":"web"}'
ORDER BY external_ref;`, 'sql'),
      `<p><a href="https://www.postgresql.org/docs/16/datatype-json.html">PostgreSQL 16 JSON types and indexes</a></p>`,
    ],
  },
  {
    id: 'pg-doc-explain', title: 'Reading EXPLAIN and EXPLAIN ANALYZE',
    body: [
      `<p><code>EXPLAIN</code> shows the chosen plan and estimated costs and rows. <code>EXPLAIN ANALYZE</code> executes the statement and adds actual measurements. Compare estimated and actual rows, check loop counts, and inspect buffer use and expensive sorts or joins. Use plain <code>EXPLAIN</code> when execution would cause unwanted effects.</p>`,
      CODE(`EXPLAIN (ANALYZE, BUFFERS)
SELECT external_ref, total
FROM orders
WHERE customer_id = 1
ORDER BY created_at DESC, id DESC
LIMIT 10;`, 'sql'),
      `<p><a href="https://www.postgresql.org/docs/16/using-explain.html">PostgreSQL 16 guide to using EXPLAIN</a></p>`,
    ],
  },
  {
    id: 'pg-doc-statistics', title: 'Planner statistics and row estimates',
    body: [
      `<p>PostgreSQL estimates how many rows match using statistics collected by <code>ANALYZE</code>. Major data changes or skew can make estimates less useful. Extended statistics can help with certain correlated columns. Check the direction and size of the estimation error before changing indexes or planner settings.</p>`,
      CODE(`CREATE STATISTICS orders_customer_state_stats (dependencies, mcv)
ON customer_id, state FROM orders;

ANALYZE orders;

EXPLAIN
SELECT id FROM orders WHERE customer_id = 1 AND state = 'paid';`, 'sql'),
    ],
  },
]);
