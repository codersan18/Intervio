// MongoDB indexing, consistency and deployment examples.
addDocs('mongodb', 'Indexes and query plans', [
  {
    id: 'mongo-doc-compound', title: 'Compound indexes and field order',
    body: [
      `<p>A compound index can support queries on its leading fields. Start by considering equality filters, then the sort, then range filters. A highly selective range may justify a different order. Test the real filter, sort and limit together. The index below supports recent orders for one customer.</p>`,
      CODE(`db.orders.createIndex({ customerId: 1, createdAt: -1, _id: -1 });

db.orders.find({ customerId: 1 })
  .sort({ createdAt: -1, _id: -1 })
  .limit(10);`, 'js'),
      `<p><a href="https://www.mongodb.com/docs/manual/core/indexes/index-types/index-compound/">MongoDB compound index documentation</a></p>`,
    ],
  },
  {
    id: 'mongo-doc-multikey', title: 'Multikey indexes on array fields',
    body: [
      `<p>MongoDB makes an index multikey when an indexed field contains arrays. This supports matching values within those arrays, such as orders tagged <code>gift</code>. A compound multikey index restricts how many indexed fields in the same document can be arrays. Consider array size because one document can contribute multiple index keys.</p>`,
      CODE(`db.orders.createIndex({ tags: 1 });

db.orders.find(
  { tags: "gift" },
  { _id: 0, reference: 1 }
);`, 'js'),
    ],
  },
  {
    id: 'mongo-doc-partial', title: 'Partial indexes for targeted queries',
    body: [
      `<p>A partial index stores entries only for documents matching its filter. The query must imply the partial filter for the index to produce complete results. This example supports a queue of pending orders while avoiding entries for paid orders.</p>`,
      CODE(`db.orders.createIndex(
  { createdAt: 1, _id: 1 },
  { partialFilterExpression: { status: "pending" } }
);

db.orders.find({ status: "pending" })
  .sort({ createdAt: 1, _id: 1 })
  .limit(20);`, 'js'),
    ],
  },
  {
    id: 'mongo-doc-ttl', title: 'TTL indexes and expiration',
    body: [
      `<p>A TTL index can remove documents after a date field expires. With <code>expireAfterSeconds: 0</code>, the date value itself specifies when the document becomes eligible for removal. Cleanup is asynchronous. Enforce an expiration check when an application decision depends on the exact expiry time.</p>`,
      CODE(`db.scratchSessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

db.scratchSessions.insertOne({
  sessionLabel: "demo",
  expiresAt: new Date(Date.now() + 60_000)
});`, 'js'),
      `<p><a href="https://www.mongodb.com/docs/manual/core/index-ttl/">MongoDB TTL index documentation</a></p>`,
    ],
  },
  {
    id: 'mongo-doc-explain', title: 'Reading explain execution statistics',
    body: [
      `<p>Use <code>explain("executionStats")</code> to compare returned documents with examined keys and documents. Look for the winning plan, index or collection scans, and work such as a blocking sort. A collection scan can be a reasonable choice for a tiny collection. Validate tuning decisions at representative scale.</p>`,
      CODE(`const plan = db.orders.find({ customerId: 1 })
  .sort({ createdAt: -1, _id: -1 })
  .limit(10)
  .explain("executionStats");

printjson({
  returned: plan.executionStats.nReturned,
  keysExamined: plan.executionStats.totalKeysExamined,
  documentsExamined: plan.executionStats.totalDocsExamined
});`, 'js'),
    ],
  },
  {
    id: 'mongo-doc-pipeline-tuning', title: 'Tuning aggregation pipelines',
    body: [
      `<p>Filter early to reduce work for later stages. Check whether a compatible index can provide the initial match and sort. A sort followed by a limit can often be optimized into a top-k operation. Use explain on realistic data to see which optimizations apply and where memory or disk use grows.</p>`,
      CODE(`db.orders.createIndex({ status: 1, createdAt: -1, _id: -1 });

db.orders.explain("executionStats").aggregate([
  { $match: { status: "paid" } },
  { $sort: { createdAt: -1, _id: -1 } },
  { $limit: 5 },
  { $project: { _id: 0, reference: 1, totalCents: 1 } }
]);`, 'js'),
      `<p><a href="https://www.mongodb.com/docs/manual/core/aggregation-pipeline-optimization/">MongoDB aggregation optimization documentation</a></p>`,
    ],
  },
]);

addDocs('mongodb', 'Consistency and deployment', [
  {
    id: 'mongo-doc-atomicity', title: 'Atomic writes and concurrent updates',
    body: [
      `<p>An update is atomic within one document. Include the expected state in the filter when one transition should win. Use an atomic operator such as <code>$inc</code> when concurrent increments should compose. Check <code>matchedCount</code> to determine whether a transition applied.</p>`,
      CODE(`db.deliveryChecks.insertOne({ _id: "delivery-1", status: "ready" });

const result = db.deliveryChecks.updateOne(
  { _id: "delivery-1", status: "ready" },
  { $set: { status: "shipped" } }
);
printjson({ matched: result.matchedCount, modified: result.modifiedCount });`, 'js'),
      `<p><a href="https://www.mongodb.com/docs/manual/core/write-operations-atomicity/">MongoDB atomicity documentation</a></p>`,
    ],
  },
  {
    id: 'mongo-doc-transactions', title: 'Multi-document transactions',
    body: [
      `<p>On a replica set or sharded cluster, use a transaction when changes across documents must commit together. Keep it short, use collection handles associated with the session, and follow driver retry guidance for transient errors and uncertain commits. Create the scratch collections and seed below before starting the transaction.</p>`,
      CODE(`db.createCollection("demoReservations");
db.demoStock.insertOne({ _id: "demo-sku", available: 5 });

const session = db.getMongo().startSession();
const shop = session.getDatabase(db.getName());
try {
  session.startTransaction();
  const stock = shop.demoStock.updateOne(
    { _id: "demo-sku", available: { $gte: 2 } },
    { $inc: { available: -2 } }
  );
  if (stock.matchedCount !== 1) throw new Error("Out of stock");
  shop.demoReservations.insertOne({ _id: "res-1", sku: "demo-sku", quantity: 2 });
  session.commitTransaction();
} finally {
  session.endSession();
}`, 'js'),
      `<p><a href="https://www.mongodb.com/docs/manual/core/transactions/">MongoDB transactions documentation</a></p>`,
    ],
  },
  {
    id: 'mongo-doc-replica', title: 'Replica sets and elections',
    body: [
      `<p>A replica set has a primary for writes and data-bearing secondaries that apply changes from the oplog. Eligible members can elect a new primary when enough votes are available. Elections can briefly interrupt writes. Secondary reads can return older data. Run the diagnostic below on a replica-set member with permission to inspect status.</p>`,
      CODE(`const status = rs.status();
printjson(status.members.map(member => ({
  name: member.name,
  state: member.stateStr,
  healthy: member.health === 1
})));`, 'js'),
    ],
  },
  {
    id: 'mongo-doc-concerns', title: 'Read preference, read concern and write concern',
    body: [
      `<p>Read preference chooses where a read can run. Read concern controls the consistency or visibility properties of its result. Write concern controls the acknowledgments required for a write. Majority-committed data can still be older than the latest application write. Use the session and concern settings appropriate for the consistency guarantees your application needs.</p>`,
      CODE(`// Run on the primary of the scratch replica set.
db.deliveryChecks.updateOne(
  { _id: "delivery-1" },
  { $set: { verified: true } },
  { writeConcern: { w: "majority" } }
);

db.runCommand({
  find: "deliveryChecks",
  filter: { _id: "delivery-1" },
  readConcern: { level: "majority" }
});`, 'js'),
      `<p><a href="https://www.mongodb.com/docs/manual/core/read-isolation-consistency-recency/">MongoDB read consistency documentation</a></p>`,
    ],
  },
  {
    id: 'mongo-doc-sharding', title: 'Sharding and shard-key design',
    body: [
      `<p>Sharding distributes a collection across shards. A router can target requests when their filters give it enough shard-key information. Otherwise it may query several shards. Evaluate cardinality, value frequency, insertion order and common query shapes. Hashing can spread writes across shard-key values, with a trade-off for range locality. The query below illustrates a filter that includes a proposed customer-based key.</p>`,
      CODE(`// Example query shape for a proposed shard key on customerId.
db.orders.find({
  customerId: 1,
  createdAt: { $gte: ISODate("2026-01-01T00:00:00Z") }
}).sort({ createdAt: -1, _id: -1 }).limit(20);`, 'js'),
      `<p><a href="https://www.mongodb.com/docs/manual/core/sharding-choose-a-shard-key/">MongoDB guide to choosing a shard key</a></p>`,
    ],
  },
  {
    id: 'mongo-doc-change-streams', title: 'Change streams and resume tokens',
    body: [
      `<p>Change streams report changes on replica sets and sharded clusters. Persist the resume token after processing an event durably. Resume only while the required history remains available, and make processing safe if recovery replays an event. The example waits for a single batch and closes the cursor. It can print null when no matching change arrives.</p>`,
      CODE(`const stream = db.orders.watch(
  [{ $match: { operationType: "update" } }],
  { maxAwaitTimeMS: 1000 }
);
try {
  printjson(stream.tryNext());
} finally {
  stream.close();
}`, 'js'),
      `<p><a href="https://www.mongodb.com/docs/manual/changeStreams/">MongoDB change stream documentation</a></p>`,
    ],
  },
]);
