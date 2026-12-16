// MongoDB interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('mongodb', 'Documents and CRUD', [
  QA(B, 'What is BSON and how does it differ from JSON?',
    `<p>BSON is the binary document representation MongoDB uses. It supports nested objects and arrays, plus explicit types such as dates, ObjectId, Decimal128 and binary data. Two values that look similar in JSON can represent different BSON types.</p>`),
  QA(B, 'What is the purpose of the _id field?',
    `<p>It identifies a document. Standard collections create a unique index on <code>_id</code>. If an insert omits the field, a driver or MongoDB commonly supplies an ObjectId. For a sharded collection, global uniqueness needs special care if <code>_id</code> is outside the shard key.</p>`),
  QA(B, 'How do projection and filtering differ?',
    `<p>A filter chooses which documents match. A projection chooses which fields are returned for each match. An inclusion projection generally includes <code>_id</code> unless you explicitly exclude it.</p>`),
  QA(I, 'How would you distinguish a missing field from a scalar field set to null?',
    `<p>For a scalar field, use <code>$exists: false</code> for missing values and <code>$type: "null"</code> for explicit null values. A direct comparison to null matches both cases.</p>`),
  QA(I, 'Why use $elemMatch when filtering an array of embedded documents?',
    `<p>It requires one element to satisfy all predicates inside <code>$elemMatch</code>. Separate dotted predicates can match separate elements within the same document.</p>`),
  QA(I, 'How does an operator update differ from a replacement?',
    `<p>An operator update changes selected parts with operators such as <code>$set</code> and <code>$inc</code>. A replacement supplies a new document shape while preserving the existing immutable <code>_id</code>.</p>`),
  QA(A, 'How do you make a state transition safe against concurrent attempts?',
    `<p>Include the expected current state or version in the update filter, then set the new state and update the version in the same atomic write. Check whether a document matched. If another writer changed the state first, reload and decide whether the action is still valid.</p>`),
]);

addQA('mongodb', 'Modeling and aggregation', [
  QA(B, 'When would you embed data instead of referencing it?',
    `<p>Embed data that belongs to the parent, is read with it, and stays bounded. Reference data that is shared, changed independently or can grow without bound. Base the decision on common reads, updates and retention patterns.</p>`),
  QA(B, 'What is an aggregation pipeline?',
    `<p>It is an ordered set of stages that pass intermediate results to the next stage. A pipeline can filter, reshape, join and summarize documents before returning the final result.</p>`),
  QA(I, 'Why can an unbounded embedded array become a problem?',
    `<p>A growing array can reach the 16 MiB BSON document limit and make reads and index maintenance more expensive. Store unbounded items separately under a reference or use bounded buckets when the access pattern fits.</p>`),
  QA(I, 'How can a collection validator help with schema changes?',
    `<p>A validator can enforce required fields, types and allowed values for writes. Align validation with migration and rollout: decide which shapes to accept before and after the change and check existing data before tightening rules.</p>`),
  QA(I, 'What do $lookup and $unwind do when a customer record is missing?',
    `<p><code>$lookup</code> keeps the input order and adds an empty array of matches. Plain <code>$unwind</code> drops the row for that empty array. Use <code>preserveNullAndEmptyArrays: true</code> to retain the order.</p>`),
  QA(A, 'How can pagination skip less work as a collection grows?',
    `<p>Use a continuation built from the last document's sort fields and unique tie-breaker. Fetch the next range with an aligned index instead of scanning past an ever-larger offset. Decide what consistency is expected when documents change across requests.</p>`),
  QA(A, 'How would you design an import that can be rerun safely?',
    `<p>Choose a stable source record key and enforce it with a unique index. Upsert using that key. Put immutable initialization in <code>$setOnInsert</code> and choose deterministic updates for mutable fields. Report conflicting payloads according to the import contract.</p>`),
]);

addQA('mongodb', 'Indexes and performance', [
  QA(B, 'What trade-off comes with adding an index?',
    `<p>An index can reduce query work and sometimes provide the requested order. It consumes storage and memory and can add work to inserts, updates and deletes. Prioritize indexes that serve recurring queries.</p>`),
  QA(B, 'What does it mean for an index to be multikey?',
    `<p>MongoDB marks an index multikey when an indexed field contains arrays. A single document can contribute entries for several array values, which supports matching values inside arrays.</p>`),
  QA(I, 'How would you index the latest orders for a single customer?',
    `<p>One option is <code>{ customerId: 1, createdAt: -1, _id: -1 }</code>. The leading equality filter narrows the scan, and the remaining keys provide deterministic newest-first order. Check the plan with realistic data and the actual limit.</p>`),
  QA(I, 'When can MongoDB use a partial index?',
    `<p>The query must include or imply the partial filter so the index contains every document that might qualify. A pending-order index can support a query restricted to pending orders, while a query for all orders needs another plan.</p>`),
  QA(I, 'Does a TTL index enforce expiration at the exact timestamp?',
    `<p>Deletion is asynchronous. The timestamp determines eligibility, and the TTL monitor removes eligible documents later. Enforce the exact expiration in the application's read or authorization check when it matters.</p>`),
  QA(A, 'What would you inspect when a query examines far more documents than it returns?',
    `<p>Check the winning plan, keys and documents examined, and whether filters are applied during the index scan or after fetching. Review selectivity, compound key order, type consistency and the sort. Measure the revised query against representative data.</p>`),
  QA(A, 'How would you tune an aggregation that performs an expensive sort?',
    `<p>Reduce the input early where the pipeline semantics permit it. See whether an index can provide the required order after the initial filter. If the result only needs the top k documents, keep a compatible sort and limit together and verify the plan.</p>`),
]);

addQA('mongodb', 'Transactions, replication and sharding', [
  QA(B, 'What does a replica set provide?',
    `<p>A replica set maintains multiple copies of data. A primary normally handles writes, data-bearing secondaries replicate changes, and eligible members can elect a new primary when enough votes are available.</p>`),
  QA(B, 'How does sharding differ from replication?',
    `<p>Replication maintains copies of the same data for redundancy and availability. Sharding distributes different portions of a collection across shards to spread storage and workload. A shard is ordinarily a replica set itself.</p>`),
  QA(I, 'When would you use a multi-document transaction?',
    `<p>Use one when a business invariant requires several document writes to commit together and a single-document model cannot reasonably express the operation. Keep the transaction short and use a deployment that supports transactions.</p>`),
  QA(I, 'How do read preference, read concern and write concern differ?',
    `<p>Read preference controls which member can serve a read. Read concern controls the visibility or consistency properties of the read. Write concern specifies the acknowledgment requirements for a write.</p>`),
  QA(I, 'Can a secondary read immediately after a write return stale data?',
    `<p>Yes. A secondary can lag while applying changes. Route a read to the primary or use causally consistent sessions with the required read and write concerns when read-your-writes guarantees matter.</p>`),
  QA(A, 'How would you evaluate a shard key for an orders collection?',
    `<p>Measure the candidate's cardinality, value frequencies, write distribution and alignment with recurring queries. Check whether major customers create hot ranges and whether common filters allow targeted routing. Weigh range locality against distributing writes.</p>`),
  QA(A, 'How can a change stream consumer resume without repeating business effects?',
    `<p>Persist the resume token after the event's effects are durable. A crash between the effect and token save can cause replay, so make processing idempotent or commit a deduplication record with the effect. Plan recovery if the relevant oplog history expires.</p>`),
]);
})();
