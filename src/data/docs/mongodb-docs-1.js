// MongoDB shell examples. The first page seeds a scratch database.
addDocs('mongodb', 'Documents and CRUD', [
  {
    id: 'mongo-doc-start', title: 'Documents, collections and BSON',
    body: [
      `<p>A collection stores BSON documents. BSON supports nested documents, arrays and types such as dates, object IDs and decimals. Each document in a standard collection has an <code>_id</code>. These examples use <code>mongosh</code> with a MongoDB 8.0 scratch deployment. Run the seed once in an empty scratch database.</p>`,
      CODE(`db = db.getSiblingDB("intervio_mongo_scratch");

db.customers.insertMany([
  { _id: 1, name: "Ada", email: "ada@example.test" },
  { _id: 2, name: "Sam", email: "sam@example.test" }
]);

db.orders.insertMany([
  {
    _id: 101, customerId: 1, reference: "web-101", status: "paid", totalCents: 2500,
    createdAt: ISODate("2026-01-03T09:00:00Z"), tags: ["web", "gift"],
    items: [{ sku: "A-7", quantity: 2 }, { sku: "B-4", quantity: 1 }]
  },
  {
    _id: 102, customerId: 1, reference: "app-102", status: "pending", totalCents: 1800,
    createdAt: ISODate("2026-01-08T10:00:00Z"), tags: ["app"], note: null,
    items: [{ sku: "A-7", quantity: 1 }, { sku: "B-4", quantity: 3 }]
  },
  {
    _id: 103, customerId: 2, reference: "web-103", status: "paid", totalCents: 4200,
    createdAt: ISODate("2026-02-02T12:00:00Z"), tags: ["web"],
    items: [{ sku: "C-2", quantity: 3 }]
  }
]);`, 'js'),
    ],
  },
  {
    id: 'mongo-doc-query', title: 'Find, filter, project and sort',
    body: [
      `<p><code>find()</code> returns a cursor. A filter narrows results and a projection selects fields to return. An inclusion projection retains <code>_id</code> by default unless you explicitly exclude it. Add a unique tie-breaker to the sort when result order matters.</p>`,
      CODE(`db.orders.find(
  { status: "paid", totalCents: { $gte: 2500 } },
  { _id: 0, reference: 1, totalCents: 1 }
).sort({ createdAt: -1, _id: -1 });`, 'js'),
    ],
  },
  {
    id: 'mongo-doc-null', title: 'Missing fields, null and BSON types',
    body: [
      `<p>The filter <code>{ note: null }</code> matches an explicit null or a document where the field is missing. For this scalar field, use <code>$type: "null"</code> for explicit nulls and <code>$exists: false</code> for missing values. Keep BSON types consistent to make filters and validation predictable.</p>`,
      CODE(`db.orders.find({ note: { $type: "null" } }, { _id: 1 });
db.orders.find({ note: { $exists: false } }, { _id: 1 });`, 'js'),
      `<p><a href="https://www.mongodb.com/docs/manual/tutorial/query-for-null-fields/">MongoDB guide to null and missing fields</a></p>`,
    ],
  },
  {
    id: 'mongo-doc-write', title: 'Insert, update and delete',
    body: [
      `<p>Use <code>insertOne()</code> to add a document, <code>updateOne()</code> with update operators to change fields, and <code>deleteOne()</code> with a selective filter to remove one document. <code>replaceOne()</code> supplies a full replacement. Check write result counts when a state transition depends on a matching document.</p>`,
      CODE(`db.orderDrafts.insertOne({ _id: "draft-1", customerId: 1, revision: 0 });

db.orderDrafts.updateOne(
  { _id: "draft-1" },
  { $set: { title: "Draft order" }, $inc: { revision: 1 } }
);

db.orderDrafts.deleteOne({ _id: "draft-1" });`, 'js'),
    ],
  },
  {
    id: 'mongo-doc-array-query', title: 'Arrays and same-element matches',
    body: [
      `<p>Use <code>$elemMatch</code> when several predicates must match the same array element. Separate dotted filters can match different elements in the same document. In this example, an order qualifies only if one item has both the requested SKU and the minimum quantity.</p>`,
      CODE(`db.orders.find(
  { items: { $elemMatch: { sku: "A-7", quantity: { $gte: 2 } } } },
  { _id: 0, reference: 1 }
);`, 'js'),
    ],
  },
  {
    id: 'mongo-doc-array-update', title: 'Updating selected array elements',
    body: [
      `<p>The filtered positional operator <code>$[item]</code> updates array entries that satisfy the corresponding <code>arrayFilters</code> predicate. Pair it with a narrow document filter. <code>$addToSet</code> adds an array value only when an equal value is absent.</p>`,
      CODE(`db.orders.updateOne(
  { _id: 101, "items.sku": "A-7" },
  { $set: { "items.$[item].giftWrap": true } },
  { arrayFilters: [{ "item.sku": "A-7" }] }
);

db.orders.findOne({ _id: 101 }, { _id: 0, items: 1 });`, 'js'),
    ],
  },
]);

addDocs('mongodb', 'Modeling and aggregation', [
  {
    id: 'mongo-doc-modeling', title: 'Embedding, references and access patterns',
    body: [
      `<p>Embed bounded values that are commonly read and updated with their parent, such as an order's line items. Use references for shared data or relationships that can grow without bound. A BSON document has a 16 MiB size limit. Decide whether copied fields represent historical snapshots or must stay synchronized with the original.</p>`,
      CODE(`db.orders.findOne(
  { _id: 101 },
  { _id: 0, customerId: 1, items: 1 }
);
// Line items are embedded. customerId references customers._id.`, 'js'),
    ],
  },
  {
    id: 'mongo-doc-upsert', title: 'Upserts and unique business keys',
    body: [
      `<p>An upsert updates a matching document or inserts one from the filter and update. Use <code>$setOnInsert</code> for fields that should be initialized only on insertion. A unique index on a business key protects against duplicate records, including concurrent attempts. Handle duplicate-key errors according to the business rule.</p>`,
      CODE(`db.importedOrders.createIndex({ reference: 1 }, { unique: true });

db.importedOrders.updateOne(
  { reference: "feed-201" },
  {
    $set: { status: "pending" },
    $setOnInsert: { source: "partner-feed" }
  },
  { upsert: true }
);`, 'js'),
    ],
  },
  {
    id: 'mongo-doc-validation', title: 'Schema validation with $jsonSchema',
    body: [
      `<p>Collection validators can require fields, enforce BSON types and constrain allowed values. Introduce validation alongside a data migration when older documents may have a different shape. This validator covers required fields and permits additional properties.</p>`,
      CODE(`db.createCollection("validatedEvents", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["eventType", "occurredAt"],
      properties: {
        eventType: { enum: ["OrderPlaced", "OrderPaid"] },
        occurredAt: { bsonType: "date" }
      }
    }
  }
});

db.validatedEvents.insertOne({
  eventType: "OrderPlaced",
  occurredAt: ISODate("2026-02-01T12:00:00Z")
});`, 'js'),
      `<p><a href="https://www.mongodb.com/docs/manual/core/schema-validation/">MongoDB schema validation documentation</a></p>`,
    ],
  },
  {
    id: 'mongo-doc-pagination', title: 'Cursor-based pagination',
    body: [
      `<p>For deep pages, use a range query after the last result instead of skipping a growing number of records. Use a deterministic sort and include every sort field in the continuation. This example assumes the preceding page ended at order 102. Document how concurrent writes affect what users see between requests.</p>`,
      CODE(`const lastDate = ISODate("2026-01-08T10:00:00Z");
const lastId = 102;

db.orders.find({
  $or: [
    { createdAt: { $lt: lastDate } },
    { createdAt: lastDate, _id: { $lt: lastId } }
  ]
}).sort({ createdAt: -1, _id: -1 }).limit(20);`, 'js'),
    ],
  },
  {
    id: 'mongo-doc-group', title: 'Aggregation with $match and $group',
    body: [
      `<p>A pipeline passes documents through stages. A selective <code>$match</code> near the start reduces work and can use an index. <code>$group</code> combines results by key. Sort explicitly after a group when output order matters.</p>`,
      CODE(`db.orders.aggregate([
  { $match: { status: "paid" } },
  {
    $group: {
      _id: "$customerId",
      revenueCents: { $sum: "$totalCents" },
      orderCount: { $sum: 1 }
    }
  },
  { $sort: { revenueCents: -1, _id: 1 } }
]);`, 'js'),
    ],
  },
  {
    id: 'mongo-doc-lookup', title: 'Joining and expanding results',
    body: [
      `<p><code>$lookup</code> adds an array of matches from another collection. <code>$unwind</code> emits a separate result for each element. Use <code>preserveNullAndEmptyArrays</code> to retain an order when no customer matches. Check join fan-out and index the foreign field when the query shape and workload benefit.</p>`,
      CODE(`db.orders.aggregate([
  { $match: { status: "paid" } },
  {
    $lookup: {
      from: "customers", localField: "customerId", foreignField: "_id", as: "customer"
    }
  },
  { $unwind: { path: "$customer", preserveNullAndEmptyArrays: true } },
  { $project: { _id: 0, reference: 1, customerName: "$customer.name" } },
  { $sort: { reference: 1 } }
]);`, 'js'),
    ],
  },
]);
