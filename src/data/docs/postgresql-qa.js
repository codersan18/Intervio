// PostgreSQL interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('postgresql', 'Schema, data types and queries', [
  QA(B, 'How do a primary key and a foreign key differ?',
    `<p>A primary key uniquely identifies a row and requires its key columns to be non-NULL. A foreign key enforces a reference to a key in another table or in the same table.</p>`),
  QA(B, 'When should you use numeric instead of double precision?',
    `<p>Use <code>numeric</code> when values need exact decimal arithmetic, such as an amount with a defined scale. Use <code>double precision</code> when approximate floating-point arithmetic suits the data and calculation.</p>`),
  QA(B, 'What does INSERT RETURNING give you?',
    `<p>It returns values from the rows written by the statement. An application can retrieve a generated ID, a default timestamp or other inserted columns without issuing a separate lookup.</p>`),
  QA(I, 'What is the difference between timestamp and timestamptz?',
    `<p><code>timestamp</code> represents a date and wall-clock time without a zone. <code>timestamptz</code> represents an instant and displays it in the session's time zone. Keep the original zone separately when it has business meaning.</p>`),
  QA(I, 'How do you implement an atomic insert-or-update?',
    `<p>Use <code>INSERT ... ON CONFLICT ... DO UPDATE</code> with a suitable unique index or constraint as conflict arbiter. Use <code>EXCLUDED</code> for proposed values and return the final row when the caller needs it.</p>`),
  QA(I, 'Why pair a CHECK constraint with NOT NULL?',
    `<p>A check expression passes when it evaluates to true or unknown. A NULL amount compared to zero produces unknown. Add <code>NOT NULL</code> when the field must have a value.</p>`),
  QA(A, 'Why index a foreign key’s referencing columns?',
    `<p>Parent updates and deletes may need to locate referencing rows. Indexing the referencing columns can avoid broad scans for those operations, and can also help joins. PostgreSQL automatically provides an index for a primary key, while the foreign key's referencing side calls for a separate design choice.</p>`),
]);

addQA('postgresql', 'Indexes and query performance', [
  QA(B, 'How can an index make writes more expensive?',
    `<p>Changes can require index maintenance in addition to changes to table pages. Indexes also use storage and increase the amount of data the database has to maintain. Measure the benefit for real queries.</p>`),
  QA(B, 'What queries suit B-tree and GIN indexes?',
    `<p>A B-tree often suits equality, range conditions and ordered retrieval. GIN is an inverted index that can support operators for multi-valued data such as JSONB containment or text search, depending on the operator class.</p>`),
  QA(I, 'How would you index a query that lists a customer’s latest orders?',
    `<p>Start with a B-tree on <code>(customer_id, created_at DESC, id DESC)</code> for customer equality and deterministic newest-first ordering. Compare plans on representative data and check whether the index also serves related workload queries.</p>`),
  QA(I, 'What is the difference between EXPLAIN and EXPLAIN ANALYZE?',
    `<p><code>EXPLAIN</code> shows the chosen plan and optimizer estimates. Adding <code>ANALYZE</code> runs the statement and reports observed rows and timing. Include <code>BUFFERS</code> to inspect page activity.</p>`),
  QA(I, 'When is a partial index a good fit?',
    `<p>Use it when a recurring query targets a selective subset, such as pending orders. Match the predicate to the query so the planner can establish that all qualifying rows fall within the index.</p>`),
  QA(A, 'Why might PostgreSQL prefer a sequential scan even when an index exists?',
    `<p>A small table, a query returning many rows, or costly random heap access can make scanning cheaper. Check actual versus estimated row counts and buffer use. The presence of an index alone says little about the cheapest plan.</p>`),
  QA(A, 'Why can an index-only scan still perform heap fetches?',
    `<p>The index contains values needed by the query, but row visibility information lives outside the index. PostgreSQL can skip a heap visibility check on pages marked all-visible. Write-heavy tables may have fewer such pages.</p>`),
]);

addQA('postgresql', 'Transactions, MVCC and locking', [
  QA(B, 'What is a savepoint for?',
    `<p>It marks a position within a transaction. <code>ROLLBACK TO SAVEPOINT</code> undoes changes after that point and allows the transaction to continue.</p>`),
  QA(B, 'What does MVCC let a reader see?',
    `<p>It lets the reader see row versions that are visible to its snapshot. Normal readers and writers can often proceed concurrently, while conflicting locks and writes follow separate concurrency rules.</p>`),
  QA(I, 'How can two SELECT statements in a Read Committed transaction see different results?',
    `<p>Each ordinary SELECT obtains a new snapshot when the statement starts. A transaction committed between the two statements can make changes visible to the second SELECT.</p>`),
  QA(I, 'When would you use SELECT FOR UPDATE?',
    `<p>Use it when you need to inspect selected rows and keep conflicting transactions from changing or locking them incompatibly until your transaction finishes. When a single conditional UPDATE can enforce the rule, that can avoid a separate lock-and-read step.</p>`),
  QA(I, 'How does a deadlock differ from an ordinary lock wait?',
    `<p>A lock wait can resolve when the holder releases the lock. A deadlock is a cycle of waits. PostgreSQL detects the cycle and aborts a participant so the other transactions can continue.</p>`),
  QA(A, 'How should an application handle a serialization failure?',
    `<p>Retry the entire transaction, including its reads and business decisions, using a bounded policy. Keep external actions replay-safe or move them after a durable commit so retries do not duplicate side effects.</p>`),
  QA(A, 'Why can a long transaction cause table bloat despite autovacuum?',
    `<p>Older row versions may still be visible to the transaction's snapshot. Vacuum must keep them until that snapshot no longer needs them. Investigate transaction age and retained visibility before changing vacuum settings.</p>`),
]);

addQA('postgresql', 'Security, reliability and operations', [
  QA(B, 'How do grants and row-level security work together?',
    `<p>Grants allow a command at the object level. Row-level security policies constrain which rows a subject role can access or change. Test the policy with a role that is subject to it, since table owners typically bypass it.</p>`),
  QA(B, 'Why use a connection pool?',
    `<p>Pooling reuses connections and bounds the concurrent connection load on the server. It can absorb brief bursts by queueing work. Choose the pool size for the actual database capacity and observe wait times.</p>`),
  QA(I, 'When does declarative partitioning help?',
    `<p>It can help manage large tables with natural boundaries and queries that filter on the partition key. PostgreSQL can prune irrelevant partitions, and retention jobs can detach old partitions. Excessive partition counts can increase planning and maintenance work.</p>`),
  QA(I, 'What read consistency issue can occur with a replica?',
    `<p>An asynchronous replica may not have replayed a recent commit. A user can write to the primary and then see older data from a replica. Route reads that require immediate visibility to the primary or wait for adequate replay progress.</p>`),
  QA(I, 'What is the difference between VACUUM and ANALYZE?',
    `<p><code>VACUUM</code> reclaims reusable space and performs maintenance such as freezing old transaction IDs. <code>ANALYZE</code> refreshes planner statistics about table contents. <code>VACUUM (ANALYZE)</code> does both.</p>`),
  QA(A, 'How do a logical dump and point-in-time recovery differ?',
    `<p>A logical dump can recreate the selected database objects and data from its snapshot. Point-in-time recovery restores a base backup and replays archived WAL up to a chosen target. Test the restore path for the recovery time and data-loss goals you need.</p>`),
  QA(A, 'How would you investigate sudden query latency without assuming the plan changed?',
    `<p>Check system load, current wait events and blocking sessions. Compare latency and workload patterns using query statistics when available. If execution is the bottleneck, compare the plan on representative inputs and inspect row estimate errors, loops and buffers.</p>`),
]);
})();
