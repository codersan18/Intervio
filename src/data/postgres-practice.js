// PostgreSQL practice runs each case in a fresh in-memory database.
(() => {
  const exercise = (id, title, difficulty, tags, description, hint, schema, starter, solution, tests) => ({
    id: 'postgresql-' + id,
    title, difficulty, tags, description, hint, schema, tests,
    fixture: schema + '\n\n' + tests[0].setup,
    starter: { postgresql: starter },
    solution: { postgresql: solution },
  });

  window.PostgresPractice = [
    exercise(
      'jsonb', "Filter a catalogue by JSONB fields", 'Easy', ["JSONB","Containment"],
      `<p>Return <code>id</code> and <code>title</code> for products whose <code>attributes</code> contain the category <code>book</code> and the JSON boolean <code>true</code> for <code>active</code>. Extract the title as text. Sort by ID ascending.</p>`,
      "Use JSONB containment for a typed match and the ->> operator to return text.",
      `CREATE TABLE products (id integer PRIMARY KEY, attributes jsonb NOT NULL);`,
      `SELECT id, attributes ->> 'title' AS title FROM products ORDER BY id;`,
      `SELECT id, attributes ->> 'title' AS title
FROM products
WHERE attributes @> '{"category":"book","active":true}'::jsonb
ORDER BY id;`,
      [
        { label: "Returns only active books",
          setup: `INSERT INTO products VALUES
(3, '{"category":"book","active":true,"title":"Atlas"}'),
(1, '{"category":"pen","active":true,"title":"Blue pen"}'),
(2, '{"category":"book","active":false,"title":"Old guide"}'),
(4, '{"category":"book","active":true,"title":"Field guide"}');`,
          expected: {"columns":["id","title"],"rows":[[3,"Atlas"],[4,"Field guide"]]} },
        { label: "Distinguishes a boolean from a string and a missing field",
          setup: `INSERT INTO products VALUES
(8, '{"category":"book","active":"true","title":"Draft"}'),
(9, '{"category":"book","title":"Unlisted"}');`,
          expected: {"columns":["id","title"],"rows":[]} },
      ]
    ),
    exercise(
      'latest-order', "Find the latest order for each customer", 'Easy', ["DISTINCT ON","Tie-breaking"],
      `<p>Return one row per customer with <code>customer_id</code> and <code>order_id</code>. Choose the latest order by <code>placed_at</code>, then the larger order ID for a timestamp tie. Sort by customer ID ascending.</p>`,
      "With DISTINCT ON, put customer_id first in ORDER BY, followed by the ordering that chooses the winning row.",
      `CREATE TABLE orders (id integer PRIMARY KEY, customer_id integer NOT NULL, placed_at timestamp NOT NULL);`,
      `SELECT customer_id, id AS order_id FROM orders ORDER BY customer_id;`,
      `SELECT DISTINCT ON (customer_id) customer_id, id AS order_id
FROM orders
ORDER BY customer_id, placed_at DESC, id DESC;`,
      [
        { label: "Chooses the most recent order even when its ID is smaller",
          setup: `INSERT INTO orders VALUES (9,1,'2026-01-02'), (4,1,'2026-01-04'), (6,2,'2026-01-03');`,
          expected: {"columns":["customer_id","order_id"],"rows":[[1,4],[2,6]]} },
        { label: "Breaks timestamp ties with the higher ID",
          setup: `INSERT INTO orders VALUES (3,2,'2026-01-04'), (7,2,'2026-01-04'), (2,1,'2026-01-04');`,
          expected: {"columns":["customer_id","order_id"],"rows":[[1,2],[2,7]]} },
      ]
    ),
    exercise(
      'left-join', "Count matching orders and keep zero totals", 'Easy', ["LEFT JOIN","Aggregates"],
      `<p>Return <code>customer_id</code> and <code>paid_orders</code> for every customer, including customers with zero paid orders. Count only orders whose state is <code>paid</code> and sort by customer ID ascending.</p>`,
      "Use a LEFT JOIN and count a non-null order column for matching paid orders.",
      `CREATE TABLE customers (id integer PRIMARY KEY);
CREATE TABLE orders (id integer PRIMARY KEY, customer_id integer NOT NULL REFERENCES customers(id), state text NOT NULL);`,
      `SELECT customers.id AS customer_id, count(orders.id) AS paid_orders
FROM customers
JOIN orders ON orders.customer_id = customers.id
GROUP BY customers.id
ORDER BY customers.id;`,
      `SELECT customers.id AS customer_id, count(orders.id) AS paid_orders
FROM customers
LEFT JOIN orders ON orders.customer_id = customers.id AND orders.state = 'paid'
GROUP BY customers.id
ORDER BY customers.id;`,
      [
        { label: "Counts paid orders and shows customers without orders",
          setup: `INSERT INTO customers VALUES (1), (2), (3); INSERT INTO orders VALUES (1,1,'paid'), (2,1,'paid'), (3,1,'void'), (4,2,'pending');`,
          expected: {"columns":["customer_id","paid_orders"],"rows":[[1,2],[2,0],[3,0]]} },
        { label: "Returns a zero for every customer when orders are absent",
          setup: `INSERT INTO customers VALUES (12), (7);`,
          expected: {"columns":["customer_id","paid_orders"],"rows":[[7,0],[12,0]]} },
      ]
    ),
    exercise(
      'dense-rank', "Rank sales within each category", 'Medium', ["Window functions","DENSE_RANK"],
      `<p>Assign rank 1 to the highest sales in each category. Products with equal sales share a rank, and ranks have no gaps. Return only the first two ranks as <code>category</code>, <code>product_id</code> and <code>sales_rank</code>, sorted by category, rank and product ID ascending.</p>`,
      "Compute DENSE_RANK in a CTE or subquery and filter after ranking.",
      `CREATE TABLE sales (product_id integer PRIMARY KEY, category text NOT NULL, units integer NOT NULL);`,
      `SELECT category, product_id, 1 AS sales_rank FROM sales ORDER BY category, product_id;`,
      `WITH ranked AS (
  SELECT category, product_id,
         dense_rank() OVER (PARTITION BY category ORDER BY units DESC) AS sales_rank
  FROM sales
)
SELECT category, product_id, sales_rank
FROM ranked
WHERE sales_rank <= 2
ORDER BY category, sales_rank, product_id;`,
      [
        { label: "Retains ties and restarts ranks for each category",
          setup: `INSERT INTO sales VALUES (1,'books',10),(2,'books',10),(3,'books',8),(4,'books',4),(5,'pens',3),(6,'pens',1);`,
          expected: {"columns":["category","product_id","sales_rank"],"rows":[["books",1,1],["books",2,1],["books",3,2],["pens",5,1],["pens",6,2]]} },
        { label: "Keeps all rows tied for second place",
          setup: `INSERT INTO sales VALUES (5,'books',9),(3,'books',7),(8,'books',7),(1,'books',4);`,
          expected: {"columns":["category","product_id","sales_rank"],"rows":[["books",5,1],["books",3,2],["books",8,2]]} },
      ]
    ),
    exercise(
      'upsert', "Merge an incoming stock adjustment", 'Medium', ["UPSERT","RETURNING"],
      `<p>Apply the single row in <code>incoming</code> to <code>inventory</code> in one statement. Insert the SKU and its units if it is new. If the SKU exists, add the incoming units to its current quantity. Return the resulting <code>sku</code> and <code>quantity</code>. The checks also inspect stored inventory.</p>`,
      "Use INSERT ... SELECT with ON CONFLICT (sku). The EXCLUDED row contains the proposed values.",
      `CREATE TABLE inventory (sku text PRIMARY KEY, quantity integer NOT NULL);
CREATE TABLE incoming (sku text NOT NULL, units integer NOT NULL);`,
      `SELECT sku, units AS quantity FROM incoming;`,
      `INSERT INTO inventory (sku, quantity)
SELECT sku, units FROM incoming
ON CONFLICT (sku) DO UPDATE
SET quantity = inventory.quantity + EXCLUDED.quantity
RETURNING sku, quantity;`,
      [
        { label: "Inserts new stock without changing another SKU",
          setup: `INSERT INTO inventory VALUES ('pen',4); INSERT INTO incoming VALUES ('pad',7);`,
          verify: `SELECT sku, quantity FROM inventory ORDER BY sku;`,
          expected: {"returned":{"columns":["sku","quantity"],"rows":[["pad",7]]},"stored":{"columns":["sku","quantity"],"rows":[["pad",7],["pen",4]]}} },
        { label: "Adds the adjustment when inventory already exists",
          setup: `INSERT INTO inventory VALUES ('pen',4), ('pad',2); INSERT INTO incoming VALUES ('pen',3);`,
          verify: `SELECT sku, quantity FROM inventory ORDER BY sku;`,
          expected: {"returned":{"columns":["sku","quantity"],"rows":[["pen",7]]},"stored":{"columns":["sku","quantity"],"rows":[["pad",2],["pen",7]]}} },
      ]
    ),
    exercise(
      'returning', "Ship only paid orders and return their IDs", 'Medium', ["Conditional UPDATE","RETURNING"],
      `<p>Use one statement to set <code>status</code> to <code>shipped</code> for every order currently marked <code>paid</code>. Return the changed <code>id</code> and <code>status</code> rows in ascending ID order. The checks inspect the stored rows as well as the returned result.</p>`,
      "Put UPDATE ... RETURNING in a WITH clause, then select from that result with ORDER BY.",
      `CREATE TABLE orders (id integer PRIMARY KEY, status text NOT NULL);`,
      `SELECT id, status FROM orders WHERE status = 'paid' ORDER BY id;`,
      `WITH shipped AS (
  UPDATE orders
  SET status = 'shipped'
  WHERE status = 'paid'
  RETURNING id, status
)
SELECT id, status FROM shipped ORDER BY id;`,
      [
        { label: "Ships paid orders and leaves other states untouched",
          setup: `INSERT INTO orders VALUES (9,'paid'), (3,'paid'), (8,'pending'), (7,'shipped');`,
          verify: `SELECT id, status FROM orders ORDER BY id;`,
          expected: {"returned":{"columns":["id","status"],"rows":[[3,"shipped"],[9,"shipped"]]},"stored":{"columns":["id","status"],"rows":[[3,"shipped"],[7,"shipped"],[8,"pending"],[9,"shipped"]]}} },
        { label: "Returns no rows when nothing is ready",
          setup: `INSERT INTO orders VALUES (2,'pending'),(1,'shipped');`,
          verify: `SELECT id, status FROM orders ORDER BY id;`,
          expected: {"returned":{"columns":["id","status"],"rows":[]},"stored":{"columns":["id","status"],"rows":[[1,"shipped"],[2,"pending"]]}} },
      ]
    ),
  ];
})();
