(() => {
  const table = (columns, rows) => ({ columns: columns.split(' '), rows });
  const test = (label, args, expected) => ({ label, args, expected });

  function exercise(id, title, difficulty, tags, instructions, hint, signature, starter, solution, tests) {
    const [fnName, parameters] = signature.slice(0, -1).split('(');
    const example = tests[0];
    const sample = Object.fromEntries(parameters.split(', ').map((name, i) => [name, example.args[i]]));
    const program = body => 'import pandas as pd\n\ndef ' + signature + ':\n' +
      body.split('\n').map(line => '    ' + line).join('\n');
    return {
      id: 'pandas-' + id, title, difficulty, tags, fnName, tests, hint,
      description: '<p>Implement <code>' + signature + '</code> and return a DataFrame.</p><p>' + instructions + '</p>',
      fixture: Object.entries({ ...sample, expected: example.expected })
        .map(([name, { columns, rows }]) => name + '\n  ' + JSON.stringify(columns) +
          rows.map(row => '\n  ' + JSON.stringify(row)).join('')).join('\n\n'),
      starter: { pandas: program(starter) }, solution: { pandas: program(solution) },
    };
  }

  const shipments = rows => table('id region days', rows);
  const contacts = rows => table('id email', rows);
  const orders = rows => table('order_id region status amount_cents', rows);
  const totals = rows => table('region order_count revenue_cents', rows);
  const inventory = rows => table('sku units', rows);
  const products = rows => table('sku name', rows);
  const stockReport = rows => table('sku name units', rows);
  const readings = rows => table('sensor morning evening', rows);
  const longReadings = rows => table('sensor period reading', rows);
  const events = rows => table('timestamp', rows);
  const counts = rows => table('day count', rows);

  const problems = [
    exercise('late-shipments', 'Find late shipments', 'Easy', ['Boolean masks', 'Sorting'],
      'Keep shipments in the <code>north</code> region that took more than three days. Return <code>id</code> and <code>days</code>, ordered by longest delay first, then lowest ID. A missing duration does not qualify.',
      'Combine both conditions with & and parentheses, then sort by both columns.',
      'late_shipments(shipments)',
      'return shipments[["id", "days"]].sort_values("id")',
      'late = shipments.loc[(shipments["region"] == "north") & (shipments["days"] > 3), ["id", "days"]]\n' +
        'return late.sort_values(["days", "id"], ascending=[False, True])', [
        test('Filters by region and duration and sorts tied delays',
          [shipments([[7, 'north', 6], [3, 'south', 12], [8, 'north', 3], [4, 'north', 6], [2, 'north', 8]])],
          table('id days', [[2, 8], [4, 6], [7, 6]])),
        test('Preserves output columns when no shipment qualifies',
          [shipments([[1, 'north', null], [2, 'south', 5], [3, 'north', 3]])], table('id days', [])),
      ]),
    exercise('clean-emails', 'Clean contact email addresses', 'Easy', ['String methods', 'Missing values'],
      'Trim surrounding whitespace from each email and lowercase it. Treat blank and missing emails as missing values. Keep every row and return <code>id</code> and <code>email</code> in the incoming order.',
      'Convert the Series to pandas StringDtype before using .str, then replace the empty string with pd.NA.',
      'clean_emails(contacts)',
      'return contacts[["id", "email"]].copy()',
      'cleaned = contacts["email"].astype("string").str.strip().str.lower()\n' +
        'return contacts[["id"]].assign(email=cleaned.replace("", pd.NA))', [
        test('Normalizes email text and keeps blank and missing values',
          [contacts([[3, '  ANA@example.COM\t'], [1, null], [2, '  '], [4, 'b@example.com']])],
          contacts([[3, 'ana@example.com'], [1, null], [2, null], [4, 'b@example.com']])),
        test('Handles an all-missing email column',
          [contacts([[13, null], [11, null]])], contacts([[13, null], [11, null]])),
      ]),
    exercise('regional-revenue', 'Summarize paid orders by region', 'Medium', ['GroupBy', 'Named aggregation'],
      'Use only <code>paid</code> orders. Return <code>region</code>, <code>order_count</code> and <code>revenue_cents</code> for regions with paid orders. Count each paid row, including zero-value orders. Sort alphabetically by region.',
      'Filter before grouping, then use named aggregations with size for the count and sum for the revenue.',
      'regional_revenue(orders)',
      'return orders.groupby("region", as_index=False).agg(\n' +
        '    order_count=("order_id", "size"), revenue_cents=("amount_cents", "sum")\n' +
        ')',
      'paid = orders.loc[orders["status"] == "paid"]\n' +
        'return paid.groupby("region", as_index=False, sort=True).agg(\n' +
        '    order_count=("order_id", "size"), revenue_cents=("amount_cents", "sum")\n' +
        ')', [
        test('Counts zero-value paid rows and leaves out unpaid totals and regions',
          [orders([[1, 'west', 'paid', 900], [2, 'east', 'paid', 300], [3, 'west', 'paid', 0],
            [4, 'east', 'pending', 700], [5, 'north', 'void', 2000], [6, 'east', 'paid', 500]])],
          totals([['east', 2, 800], ['west', 2, 900]])),
        test('Returns an empty DataFrame with the requested columns when nothing was paid',
          [orders([[8, 'east', 'pending', 1], [9, 'west', 'void', 4]])], totals([])),
      ]),
    exercise('inventory-join', 'Attach product names to inventory', 'Medium', ['Merge', 'Left join'],
      'Match each inventory row to the product catalog by <code>sku</code>. Catalog SKUs are unique. Keep every inventory row, including repeated SKUs and unmatched rows. Use <code>Unknown product</code> when a SKU is missing from the catalog. Return <code>sku</code>, <code>name</code> and <code>units</code> in inventory order.',
      'Start with inventory, use a left merge on sku and fill in missing names.',
      'label_inventory(inventory, products)',
      'joined = inventory.merge(products, on="sku")\nreturn joined[["sku", "name", "units"]]',
      'joined = inventory.merge(products, on="sku", how="left", sort=False, validate="many_to_one")\n' +
        'joined["name"] = joined["name"].fillna("Unknown product")\nreturn joined[["sku", "name", "units"]]', [
        test('Keeps duplicates, unmatched inventory and incoming order',
          [inventory([['B', 4], ['Z', 0], ['A', 5], ['B', 2]]),
            products([['A', 'Adapter'], ['B', 'Battery'], ['C', 'Cable']])],
          stockReport([['B', 'Battery', 4], ['Z', 'Unknown product', 0], ['A', 'Adapter', 5], ['B', 'Battery', 2]])),
        test('Handles an empty product catalog',
          [inventory([['D', 2], ['A', 0]]), products([])],
          stockReport([['D', 'Unknown product', 2], ['A', 'Unknown product', 0]])),
      ]),
    exercise('sensor-readings', 'Reshape sensor readings to long format', 'Medium', ['Melt', 'Missing values'],
      'Turn the morning and evening columns into rows. Drop missing readings and keep zeros. Return <code>sensor</code>, <code>period</code> and <code>reading</code>, sorted by sensor and then by period alphabetically.',
      'Use melt with sensor as the identifier, then drop rows where reading is missing and sort.',
      'reshape_readings(readings)',
      'return readings.melt(id_vars="sensor", var_name="period", value_name="reading")',
      'long = readings.melt(id_vars="sensor", value_vars=["morning", "evening"],\n' +
        '                     var_name="period", value_name="reading")\n' +
        'return long.dropna(subset=["reading"]).sort_values(["sensor", "period"])', [
        test('Drops only missing readings and sorts both labels',
          [readings([['B', 8, null], ['A', 0, 6], ['C', null, 0]])],
          longReadings([['A', 'evening', 6], ['A', 'morning', 0], ['B', 'morning', 8], ['C', 'evening', 0]])),
        test('Returns the requested columns when all readings are missing',
          [readings([['B', null, null]])], longReadings([])),
      ]),
    exercise('daily-events', 'Count daily events and fill calendar gaps', 'Hard', ['Datetime parsing', 'Resampling'],
      'Parse timestamps in <code>YYYY-MM-DD HH:MM</code> format. Ignore missing and invalid timestamps. Count events for every calendar day from the first valid event through the last, including days with zero events. Return <code>day</code> as <code>YYYY-MM-DD</code> text and <code>count</code> in ascending date order. If there are no valid timestamps, return an empty DataFrame with those columns.',
      'Use to_datetime with errors="coerce", remove NaT, then resample a DatetimeIndex with daily frequency and count rows with size.',
      'daily_events(events)',
      'parsed = pd.to_datetime(events["timestamp"], format="%Y-%m-%d %H:%M", errors="coerce").dropna()\n' +
        'return parsed.dt.strftime("%Y-%m-%d").value_counts().rename_axis("day").reset_index(name="count")',
      'parsed = pd.to_datetime(events["timestamp"], format="%Y-%m-%d %H:%M", errors="coerce").dropna()\n' +
        'if parsed.empty:\n    return pd.DataFrame(columns=["day", "count"])\n' +
        'daily = pd.Series(1, index=pd.DatetimeIndex(parsed)).resample("D").size()\n' +
        'return pd.DataFrame({"day": daily.index.strftime("%Y-%m-%d"), "count": daily.to_numpy()})', [
        test('Fills a missing day across month end and counts duplicate timestamps',
          [events([['2026-04-02 08:30'], ['2026-03-31 23:59'], ['bad'], ['2026-04-02 08:30'], [null]])],
          counts([['2026-03-31', 1], ['2026-04-01', 0], ['2026-04-02', 2]])),
        test('Keeps the empty result schema when all timestamps are invalid',
          [events([['2026-02-30 09:00'], [null]])], counts([])),
        test('Counts a single day without adding leading or trailing days',
          [events([['2026-06-10 23:59'], ['2026-06-10 00:00']])], counts([['2026-06-10', 2]])),
      ]),
  ];

  window.PandasPractice = { problems };
})();
