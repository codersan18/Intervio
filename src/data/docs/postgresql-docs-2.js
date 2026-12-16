// PostgreSQL concurrency, maintenance and operations.
addDocs('postgresql', 'Transactions and concurrency', [
  {
    id: 'pg-doc-savepoints', title: 'Transactions and savepoints',
    body: [
      `<p>Use <code>BEGIN</code> and <code>COMMIT</code> to group statements into a transaction. <code>ROLLBACK</code> discards the transaction's changes. A savepoint lets you discard changes after one step and keep the earlier work eligible to commit. This demonstration rolls back the whole transaction at the end.</p>`,
      CODE(`BEGIN;
UPDATE orders SET state = 'paid' WHERE external_ref = 'app-102';

SAVEPOINT before_adjustment;
UPDATE orders SET total = total + 5 WHERE external_ref = 'app-102';
ROLLBACK TO SAVEPOINT before_adjustment;

SELECT state, total FROM orders WHERE external_ref = 'app-102';
ROLLBACK;`, 'sql'),
    ],
  },
  {
    id: 'pg-doc-mvcc', title: 'MVCC and snapshots',
    body: [
      `<p>Multi-version concurrency control lets normal reads see an appropriate row version for their snapshot while concurrent transactions change the table. Row versions that may still be visible to an active snapshot must remain available. Long-lived transactions can delay cleanup. Inspect the age and state of transactions while investigating retention.</p>`,
      CODE(`SELECT pid, state, xact_start, backend_xmin
FROM pg_stat_activity
WHERE datname = current_database()
  AND pid <> pg_backend_pid()
  AND xact_start IS NOT NULL
ORDER BY xact_start;`, 'sql'),
    ],
  },
  {
    id: 'pg-doc-isolation', title: 'Read Committed, Repeatable Read and Serializable',
    body: [
      `<p>Read Committed is the default and ordinary reads get a new snapshot for each statement. Repeatable Read keeps a transaction-level snapshot from its first relevant statement and can still allow serialization anomalies. Serializable protects against those anomalies by aborting some conflicting transactions. On a serialization failure, retry the complete transaction with fresh reads.</p>`,
      CODE(`BEGIN ISOLATION LEVEL REPEATABLE READ;

SELECT count(*) FROM orders WHERE state = 'pending';
-- In another session, commit a change to which orders are pending.
SELECT count(*) FROM orders WHERE state = 'pending';

COMMIT;`, 'sql'),
      `<p><a href="https://www.postgresql.org/docs/16/transaction-iso.html">PostgreSQL 16 transaction isolation documentation</a></p>`,
    ],
  },
  {
    id: 'pg-doc-locks', title: 'Row locks, lock order and deadlocks',
    body: [
      `<p><code>SELECT FOR UPDATE</code> locks selected rows against conflicting modifications until the transaction ends. A deadlock can happen when transactions wait on one another in a cycle. PostgreSQL aborts one of them. Lock resources in a consistent order and keep transactions short to reduce the risk.</p>`,
      CODE(`BEGIN;
SELECT id, state
FROM orders
WHERE external_ref = 'app-102'
FOR UPDATE;

UPDATE orders SET state = 'paid'
WHERE external_ref = 'app-102' AND state = 'pending';
ROLLBACK;`, 'sql'),
    ],
  },
  {
    id: 'pg-doc-skip-locked', title: 'Claiming work with SKIP LOCKED',
    body: [
      `<p>Queue-style workers can use <code>FOR UPDATE SKIP LOCKED</code> to find rows that other workers have not locked. Select and mark the claim in the same transaction. Commit before slow external work and design recovery for abandoned claims. Skipping a locked earlier row can change processing order.</p>`,
      CODE(`CREATE TEMP TABLE pg_jobs (
  id bigint PRIMARY KEY,
  state text NOT NULL
);
INSERT INTO pg_jobs VALUES (1, 'queued'), (2, 'queued');

WITH next_job AS (
  SELECT id FROM pg_jobs
  WHERE state = 'queued'
  ORDER BY id
  LIMIT 1
  FOR UPDATE SKIP LOCKED
)
UPDATE pg_jobs AS j
SET state = 'running'
FROM next_job
WHERE j.id = next_job.id
RETURNING j.id, j.state;`, 'sql'),
    ],
  },
  {
    id: 'pg-doc-vacuum', title: 'VACUUM, autovacuum and transaction ID age',
    body: [
      `<p>Ordinary <code>VACUUM</code> makes space held by removable row versions available for reuse and helps prevent transaction ID wraparound. Autovacuum schedules this work and can also update planner statistics through autoanalyze. <code>VACUUM FULL</code> rewrites the table with an exclusive lock. Run manual vacuum outside a transaction block.</p>`,
      CODE(`VACUUM (ANALYZE) orders;

SELECT relname, n_dead_tup, last_autovacuum, last_autoanalyze
FROM pg_stat_user_tables
WHERE relname = 'orders';`, 'sql'),
      `<p><a href="https://www.postgresql.org/docs/16/routine-vacuuming.html">PostgreSQL 16 routine vacuuming documentation</a></p>`,
    ],
  },
]);

addDocs('postgresql', 'Security and operations', [
  {
    id: 'pg-doc-roles', title: 'Roles, grants and row-level security',
    body: [
      `<p>Privileges determine whether a role can access a table. Row-level security policies narrow which rows that role can access. An enabled policy set defaults to denying access when no policy matches. Owners typically bypass policies, and superusers and roles with <code>BYPASSRLS</code> do as well. Test with the application's actual role. Run this scratch demonstration as the table owner with role creation and role-switching permissions.</p>`,
      CODE(`BEGIN;
CREATE ROLE shop_docs_reader NOLOGIN;
GRANT USAGE ON SCHEMA public TO shop_docs_reader;
GRANT SELECT ON orders TO shop_docs_reader;

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY paid_orders ON orders FOR SELECT TO shop_docs_reader
USING (state = 'paid');

SET LOCAL ROLE shop_docs_reader;
SELECT external_ref FROM orders ORDER BY id;
RESET ROLE;
ROLLBACK;`, 'sql'),
      `<p><a href="https://www.postgresql.org/docs/16/ddl-rowsecurity.html">PostgreSQL 16 row security documentation</a></p>`,
    ],
  },
  {
    id: 'pg-doc-partitioning', title: 'Range partitioning and pruning',
    body: [
      `<p>Partitioning divides a table into child tables with defined bounds. Range bounds include the lower value and exclude the upper value. Filters on the partition key can let the planner or executor skip irrelevant partitions. Use partitioning for a demonstrated maintenance or query need, such as managing a large date-based history.</p>`,
      CODE(`CREATE TABLE order_events (
  occurred_on date NOT NULL,
  order_id bigint NOT NULL,
  kind text NOT NULL
) PARTITION BY RANGE (occurred_on);

CREATE TABLE order_events_2026_01 PARTITION OF order_events
FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');

CREATE TABLE order_events_2026_02 PARTITION OF order_events
FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');

EXPLAIN SELECT order_id FROM order_events
WHERE occurred_on >= '2026-02-01' AND occurred_on < '2026-03-01';`, 'sql'),
      `<p><a href="https://www.postgresql.org/docs/16/ddl-partitioning.html">PostgreSQL 16 table partitioning documentation</a></p>`,
    ],
  },
  {
    id: 'pg-doc-pooling', title: 'Connections and pooling',
    body: [
      `<p>Backend connections consume database resources. A pool can reuse a bounded set of connections and absorb short bursts by queueing requests. In transaction pooling, a client may use different server connections between transactions. Confirm that any use of session-local state works with the pool mode and configuration.</p>`,
      CODE(`SELECT state, count(*) AS sessions
FROM pg_stat_activity
WHERE datname = current_database() AND backend_type = 'client backend'
GROUP BY state
ORDER BY sessions DESC;`, 'sql'),
    ],
  },
  {
    id: 'pg-doc-wal-replication', title: 'Write-ahead logging and replication',
    body: [
      `<p>PostgreSQL records changes in write-ahead log (WAL) before flushing the corresponding data pages. Physical standbys replay WAL. Logical replication streams selected table changes to a subscriber. Asynchronous replicas can lag, so queries that require read-your-writes may need the primary or a wait for replication progress.</p>`,
      CODE(`SELECT application_name, state, sync_state,
       pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn) AS bytes_behind
FROM pg_stat_replication;`, 'sql'),
      `<p>Run this view query on a primary. It returns one row for each connected WAL sender visible to the caller. <a href="https://www.postgresql.org/docs/16/warm-standby.html">PostgreSQL 16 standby and replication documentation</a></p>`,
    ],
  },
  {
    id: 'pg-doc-backups', title: 'Logical backups, restore tests and recovery',
    body: [
      `<p>Use <code>pg_dump</code> for a logical snapshot of one database. Restore it into a separate database to validate the backup. Point-in-time recovery needs a suitable base backup and archived WAL. Set connection options such as <code>PGHOST</code> and <code>PGPORT</code> for the intended scratch server. The commands use <code>shop_scratch</code> as the source database and create a new <code>shop_restore_check</code> database.</p>`,
      CODE(`pg_dump --format=custom --file=shop-scratch.dump --dbname=shop_scratch
createdb shop_restore_check
pg_restore --exit-on-error --dbname=shop_restore_check shop-scratch.dump
psql --dbname=shop_restore_check --command="SELECT count(*) FROM orders;"`, 'shell'),
      `<p><a href="https://www.postgresql.org/docs/16/backup.html">PostgreSQL 16 backup and restore documentation</a></p>`,
    ],
  },
  {
    id: 'pg-doc-observability', title: 'Investigating blocked and slow queries',
    body: [
      `<p>Separate time spent waiting on locks from time spent executing. Inspect <code>pg_stat_activity</code> and <code>pg_blocking_pids()</code> for current blockers. If <code>pg_stat_statements</code> is enabled, use it to see normalized query patterns by calls and execution time. Check database role permissions when inspecting sessions from other users.</p>`,
      CODE(`SELECT pid, wait_event_type, wait_event, xact_start,
       pg_blocking_pids(pid) AS blocking_pids
FROM pg_stat_activity
WHERE datname = current_database()
  AND wait_event_type = 'Lock'
ORDER BY xact_start;`, 'sql'),
    ],
  },
]);
