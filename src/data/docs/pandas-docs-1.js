// Every example includes its own data and runs in Pyodide with pandas.
addDocs('pandas', 'DataFrames and selection', [
  {
    id: 'pandas-doc-start', title: 'Series, DataFrames and your first analysis',
    body: [
      `<p>A Series holds one labeled dimension. A DataFrame is a table with row and column labels, and its columns can have different types. Each example creates a small dataset and prints the result. The first run downloads pandas and its dependencies into your browser.</p>`,
      TRY(`import pandas as pd

orders = pd.DataFrame({"city": ["Pune", "Chennai", "Pune"], "units": [3, 2, 4]})
print(orders)
print("Total units:", orders["units"].sum())`),
      `<p><a href="https://pandas.pydata.org/docs/user_guide/10min.html">pandas getting-started guide</a></p>`,
    ],
  },
  {
    id: 'pandas-doc-csv', title: 'Reading CSV with explicit types',
    body: [
      `<p>Use <code>read_csv</code> to read a path or a file-like object. Set <code>dtype</code> for identifiers, such as codes with leading zeros, and nullable fields whose types matter. Use <code>usecols</code> to read only the columns you need. This example uses an in-memory file.</p>`,
      TRY(`from io import StringIO
import pandas as pd

source = StringIO("""order_id,units,notes
0014,3,first
0015,,second
""")
orders = pd.read_csv(source, usecols=["order_id", "units"],
                     dtype={"order_id": "string", "units": "Int64"})
print(orders.to_string(index=False))
print(orders.dtypes)`),
    ],
  },
  {
    id: 'pandas-doc-inspect', title: 'Inspecting shape, types and summary statistics',
    body: [
      `<p>Start with <code>shape</code>, <code>head()</code> and <code>dtypes</code>. Inspect missing counts and distributions before choosing transformations. <code>describe()</code> summarizes columns selected by dtype, and <code>info()</code> prints a compact overview.</p>`,
      TRY(`import pandas as pd

orders = pd.DataFrame({"units": [2, 5, None], "region": ["north", "south", "north"]})
print("Rows and columns:", orders.shape)
print(orders.isna().sum().to_dict())
print(orders["units"].describe())`),
    ],
  },
  {
    id: 'pandas-doc-indexing', title: 'Selecting with loc and iloc',
    body: [
      `<p><code>loc</code> selects by label, and label ranges include the stopping label when present. <code>iloc</code> selects by integer position and follows Python's exclusive stop convention. Integer labels can differ from integer positions.</p>`,
      TRY(`import pandas as pd

orders = pd.DataFrame({"units": [2, 5, 8]}, index=[10, 20, 30])
print("Label 20:", orders.loc[20, "units"])
print("First position:", orders.iloc[0, 0])
print("Label slice:", orders.loc[10:20, "units"].to_list())
print("Position slice:", orders.iloc[0:1, 0].to_list())`),
    ],
  },
  {
    id: 'pandas-doc-filter', title: 'Boolean filters and membership',
    body: [
      `<p>Use a Boolean mask to keep rows that meet a condition. Combine masks with <code>&amp;</code> for AND, <code>|</code> for OR and <code>~</code> for negation. Parenthesize each comparison. Use <code>isin()</code> to test membership in a list of allowed values.</p>`,
      TRY(`import pandas as pd

orders = pd.DataFrame({
    "state": ["paid", "cancelled", "shipped", "paid"],
    "units": [2, 9, 5, 1],
})
keep = orders["state"].isin(["paid", "shipped"]) & (orders["units"] >= 2)
print(orders.loc[keep, ["state", "units"]].to_string(index=False))`),
    ],
  },
  {
    id: 'pandas-doc-alignment', title: 'Index alignment and reindexing',
    body: [
      `<p>Arithmetic on labeled pandas objects aligns compatible axes by their labels. A value can become missing if its label appears on only one side. Use <code>reindex()</code> to align an object to an explicit set of labels, or use an arithmetic method such as <code>add()</code> with a deliberate fill value.</p>`,
      TRY(`import pandas as pd

first = pd.Series({"north": 3, "south": 5})
second = pd.Series({"south": 8, "west": 2})
print(first + second)
print(first.add(second, fill_value=0))`),
    ],
  },
]);

addDocs('pandas', 'Cleaning and transforming data', [
  {
    id: 'pandas-doc-missing', title: 'Missing values and nullable dtypes',
    body: [
      `<p>Use <code>isna()</code> and <code>notna()</code> to detect missing values. Depending on dtype, pandas can represent missing data with <code>pd.NA</code>, <code>NaN</code> or <code>NaT</code>. Nullable <code>Int64</code> can preserve integer values alongside missing ones. Only fill a value when the replacement has a valid meaning.</p>`,
      TRY(`import pandas as pd

units = pd.Series([2, None, 7], dtype="Int64")
print("Missing rows:", units.index[units.isna()].to_list())
print("Zero-filled:", units.fillna(0).to_list())
print("Known units:", int(units.sum()))`),
    ],
  },
  {
    id: 'pandas-doc-conversion', title: 'Converting types and auditing bad inputs',
    body: [
      `<p><code>astype()</code> casts values to a requested dtype. Use <code>to_numeric()</code> or <code>to_datetime()</code> when raw input needs parsing. With <code>errors="coerce"</code>, invalid inputs become missing. Track how many values were newly lost so malformed input stays visible.</p>`,
      TRY(`import pandas as pd

raw = pd.Series(["4", "unknown", "8", None], dtype="string")
parsed = pd.to_numeric(raw, errors="coerce").astype("Int64")
invalid = raw.notna() & parsed.isna()
print("Parsed values:", parsed.to_list())
print("Invalid inputs:", raw[invalid].to_list())`),
    ],
  },
  {
    id: 'pandas-doc-string', title: 'Cleaning strings with the str accessor',
    body: [
      `<p>Use <code>.str</code> methods to clean a Series without a Python loop. A nullable string dtype preserves missing values during text operations. Set <code>regex=False</code> for replacement or search patterns that should be treated as literal text.</p>`,
      TRY(`import pandas as pd

raw = pd.Series([" North-East ", "south-east", None], dtype="string")
normalized = raw.str.strip().str.lower().str.replace("-", "_", regex=False)
print(normalized.to_list())`),
    ],
  },
  {
    id: 'pandas-doc-duplicates', title: 'Detecting and removing duplicates',
    body: [
      `<p>Choose the columns that define a duplicate. <code>duplicated(..., keep=False)</code> identifies every row in a duplicate group. To keep the latest row for each key, sort by time and a deterministic tie-breaker before dropping duplicates.</p>`,
      TRY(`import pandas as pd

events = pd.DataFrame({
    "order_id": [7, 9, 7], "sequence": [1, 1, 2],
    "status": ["pending", "paid", "paid"],
})
print(events.loc[events.duplicated("order_id", keep=False)].to_string(index=False))
latest = events.sort_values(["order_id", "sequence"]).drop_duplicates("order_id", keep="last")
print(latest[["order_id", "status"]].to_string(index=False))`),
    ],
  },
  {
    id: 'pandas-doc-assignment', title: 'Assignment and Copy-on-Write',
    body: [
      `<p>Update an existing DataFrame with one <code>loc</code> operation when selecting rows and a column together. Use <code>copy()</code> when you want an independent subset. Copy-on-Write is the default in pandas 3.0. The browser's pandas 2.x runtime can also use these patterns.</p>`,
      TRY(`import pandas as pd

orders = pd.DataFrame({"units": [2, 0, 5], "status": ["ready", "ready", "ready"]})
orders.loc[orders["units"].eq(0), "status"] = "empty"
subset = orders.loc[orders["status"].eq("ready"), ["units"]].copy()
subset["double_units"] = subset["units"] * 2
print(orders["status"].to_list())
print(subset.to_string(index=False))`),
      `<p><a href="https://pandas.pydata.org/docs/user_guide/copy_on_write.html">pandas Copy-on-Write guide</a></p>`,
    ],
  },
  {
    id: 'pandas-doc-vectorized', title: 'Vectorized calculations, map and apply',
    body: [
      `<p>Start with column expressions or built-in methods for arithmetic and common transformations. Use <code>map()</code> to translate a Series through a dictionary or function. Use <code>apply()</code> for custom work that needs its axis-based interface, after checking whether a built-in operation already expresses the calculation.</p>`,
      TRY(`import pandas as pd

orders = pd.DataFrame({"state": ["P", "S", "P"], "units": [2, 1, 4], "price": [10, 15, 5]})
orders["state_name"] = orders["state"].map({"P": "paid", "S": "shipped"})
orders["total"] = orders["units"] * orders["price"]
print(orders[["state_name", "total"]].to_string(index=False))`),
    ],
  },
]);
