// MongoDB query exercises use predictable in-memory document fixtures.
(() => {
  const exercise = (id, title, difficulty, tags, description, hint, collection, kind, starter, solution, tests) => ({
    id: 'mongodb-' + id,
    title, difficulty, tags, description, hint, kind, tests,
    fixture: JSON.stringify({ [collection]: tests[0].documents, ...tests[0].collections }, null, 2),
    starter: { mongodb: starter },
    solution: { mongodb: solution },
  });

  window.MongoPractice = [
    exercise(
      'paid-orders', "Find orders with nested filters", 'Easy', ["Filters","Dot notation"],
      "<p>Enter a JSON filter that matches orders shipped to <code>CA</code>, in either <code>paid</code> or <code>shipped</code> status, with a numeric total of at least <code>100</code>. The checker compares the IDs of matching documents.</p>",
      "Combine dot notation with $in for statuses and $gte for the lower bound.",
      'orders', 'filter',
      `{
  "shipping.country": "CA"
}`,
      `{
  "shipping.country": "CA",
  "status": {
    "$in": [
      "paid",
      "shipped"
    ]
  },
  "total": {
    "$gte": 100
  }
}`,
      [
        { label: "Combines country, status and price",
          documents: [{"_id":1,"shipping":{"country":"CA"},"status":"paid","total":100},{"_id":2,"shipping":{"country":"CA"},"status":"shipped","total":140},{"_id":3,"shipping":{"country":"CA"},"status":"pending","total":150},{"_id":4,"shipping":{"country":"US"},"status":"paid","total":200},{"_id":5,"shipping":{"country":"CA"},"status":"paid","total":99}],
          expected: [1,2] },
        { label: "Returns no matches when each order misses a requirement",
          documents: [{"_id":7,"shipping":{"country":"CA"},"status":"cancelled","total":120},{"_id":8,"shipping":{"country":"CA"},"status":"shipped","total":60},{"_id":9,"shipping":{"country":"US"},"status":"paid","total":120}],
          expected: [] },
      ]
    ),
    exercise(
      'array-match', "Match conditions on one array item", 'Easy', ["Arrays","$elemMatch"],
      "<p>Enter a JSON filter for orders with a single <code>lines</code> element whose <code>sku</code> is <code>pen</code> and whose <code>quantity</code> is at least <code>3</code>. Both conditions must apply to the same array element.</p>",
      "Use $elemMatch on lines so conditions cannot match separate elements.",
      'orders', 'filter',
      `{
  "lines.sku": "pen"
}`,
      `{
  "lines": {
    "$elemMatch": {
      "sku": "pen",
      "quantity": {
        "$gte": 3
      }
    }
  }
}`,
      [
        { label: "Matches the SKU and quantity on the same line",
          documents: [{"_id":1,"lines":[{"sku":"pen","quantity":3}]},{"_id":2,"lines":[{"sku":"pen","quantity":1},{"sku":"pad","quantity":5}]},{"_id":3,"lines":[{"sku":"pad","quantity":7},{"sku":"pen","quantity":5}]}],
          expected: [1,3] },
        { label: "Ignores empty and unrelated lines",
          documents: [{"_id":4,"lines":[]},{"_id":5,"lines":[{"sku":"pencil","quantity":7}]},{"_id":6,"lines":[{"sku":"pen","quantity":2}]}],
          expected: [] },
      ]
    ),
    exercise(
      'missing-email', "Find missing fields without matching null", 'Easy', ["Field existence","Null"],
      "<p>Enter a JSON filter for members whose nested <code>contact.email</code> field is absent. An explicitly null or empty email value counts as a present field.</p>",
      "Use $exists with false. Matching null also includes fields explicitly set to null.",
      'members', 'filter',
      `{
  "contact.email": null
}`,
      `{
  "contact.email": {
    "$exists": false
  }
}`,
      [
        { label: "Distinguishes missing fields from null and empty values",
          documents: [{"_id":1,"contact":{}},{"_id":2,"contact":{"email":null}},{"_id":3,"contact":{"email":""}},{"_id":4},{"_id":5,"contact":{"email":"reader@example.test"}}],
          expected: [1,4] },
        { label: "Excludes all members when every email field exists",
          documents: [{"_id":6,"contact":{"email":null}},{"_id":7,"contact":{"email":"team@example.test"}}],
          expected: [] },
      ]
    ),
    exercise(
      'paid-revenue', "Group revenue from paid orders", 'Medium', ["Aggregation","$match","$group"],
      "<p>Enter a JSON aggregation pipeline that includes only paid orders, groups them by <code>category</code>, and sums <code>total</code> as <code>revenue</code>. Return <code>_id</code> for the category and <code>revenue</code>. Sort by revenue descending and then by category ascending.</p>",
      "Filter before grouping. Add a sort after $group to make ties deterministic.",
      'orders', 'pipeline',
      `[
  {
    "$group": {
      "_id": "$category",
      "revenue": {
        "$sum": "$total"
      }
    }
  }
]`,
      `[
  {"$match":{"status":"paid"}},
  {"$group":{"_id":"$category","revenue":{"$sum":"$total"}}},
  {"$sort":{"revenue":-1,"_id":1}}
]`,
      [
        { label: "Sums paid orders and ignores cancelled orders",
          documents: [{"_id":1,"category":"books","status":"paid","total":20},{"_id":2,"category":"books","status":"paid","total":5},{"_id":3,"category":"pens","status":"paid","total":40},{"_id":4,"category":"books","status":"cancelled","total":100}],
          expected: [{"_id":"pens","revenue":40},{"_id":"books","revenue":25}] },
        { label: "Sorts tied totals by category",
          documents: [{"_id":5,"category":"pens","status":"paid","total":10},{"_id":6,"category":"books","status":"paid","total":10},{"_id":7,"category":"paper","status":"pending","total":99}],
          expected: [{"_id":"books","revenue":10},{"_id":"pens","revenue":10}] },
        { label: "Produces no groups when there are no paid orders",
          documents: [{"_id":8,"category":"pens","status":"pending","total":20}],
          expected: [] },
      ]
    ),
    exercise(
      'unwind-lines', "Count units across line items", 'Medium', ["Aggregation","$unwind","$sum"],
      "<p>Enter a JSON aggregation pipeline that counts units sold per SKU across <code>paid</code> orders. Each order has a <code>lines</code> array. Return one row per SKU with <code>_id</code> set to the SKU and <code>units</code> set to the sum of its quantities. Sort by SKU ascending.</p>",
      "Filter paid orders, unwind the lines array and group by lines.sku.",
      'orders', 'pipeline',
      `[
  {
    "$unwind": "$lines"
  }
]`,
      `[
  {"$match":{"status":"paid"}},
  {"$unwind":"$lines"},
  {"$group":{"_id":"$lines.sku","units":{"$sum":"$lines.quantity"}}},
  {"$sort":{"_id":1}}
]`,
      [
        { label: "Sums units across orders without counting unpaid lines",
          documents: [{"_id":1,"status":"paid","lines":[{"sku":"pen","quantity":2},{"sku":"pad","quantity":1}]},{"_id":2,"status":"paid","lines":[{"sku":"pen","quantity":3}]},{"_id":3,"status":"pending","lines":[{"sku":"pen","quantity":9}]}],
          expected: [{"_id":"pad","units":1},{"_id":"pen","units":5}] },
        { label: "Handles empty arrays and repeated SKUs in one order",
          documents: [{"_id":4,"status":"paid","lines":[]},{"_id":5,"status":"paid","lines":[{"sku":"pad","quantity":2},{"sku":"pad","quantity":4}]}],
          expected: [{"_id":"pad","units":6}] },
      ]
    ),
    exercise(
      'customer-lookup', "Join customers with their order counts", 'Medium', ["Aggregation","$lookup","$project"],
      "<p>Enter a JSON aggregation pipeline on <code>customers</code>. Join the supplied <code>orders</code> collection by customer <code>_id</code> and order <code>customerId</code>. Return <code>_id</code>, <code>name</code>, and <code>orderCount</code> for every customer, including those with no orders. Sort by customer ID ascending.</p>",
      "Join with $lookup, then use $size on the joined array in $project.",
      'customers', 'pipeline',
      `[
  {
    "$sort": {
      "_id": 1
    }
  }
]`,
      `[
  {"$lookup":{"from":"orders","localField":"_id","foreignField":"customerId","as":"orders"}},
  {"$project":{"_id":1,"name":1,"orderCount":{"$size":"$orders"}}},
  {"$sort":{"_id":1}}
]`,
      [
        { label: "Counts orders and keeps customers with zero",
          documents: [{"_id":2,"name":"Grace"},{"_id":1,"name":"Ada"}],
          collections: {"orders":[{"_id":10,"customerId":1},{"_id":11,"customerId":1},{"_id":12,"customerId":99}]},
          expected: [{"_id":1,"name":"Ada","orderCount":2},{"_id":2,"name":"Grace","orderCount":0}] },
        { label: "Handles an empty orders collection",
          documents: [{"_id":3,"name":"Lin"}],
          collections: {"orders":[]},
          expected: [{"_id":3,"name":"Lin","orderCount":0}] },
      ]
    ),
  ];
})();
