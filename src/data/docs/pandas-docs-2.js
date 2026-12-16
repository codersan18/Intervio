// Aggregation, joins, time series, and file handling.
addDocs('pandas', 'Grouping, joining and reshaping', [
  {
    id: 'pandas-doc-groupby', title: 'GroupBy and named aggregation',
    body: [
      `<p><code>groupby()</code> splits rows by key. <code>agg()</code> reduces each group to summaries. Use named aggregation to give each result a clear column name. Set <code>dropna=False</code> when missing group keys should form their own group.</p>`,
      TRY(`import pandas as pd

orders = pd.DataFrame({"region": ["east", "west", "east", None], "units": [3, 8, 5, 2]})
summary = orders.groupby("region", dropna=False).agg(
    order_count=("units", "size"),
    total_units=("units", "sum"),
)
print(summary)`),
    ],
  },
  {
    id: 'pandas-doc-transform', title: 'Transform versus aggregate',
    body: [
      `<p>An aggregate produces a reduced result, usually one value per group and selected statistic. <code>transform()</code> returns a result aligned to the input index. Use it to attach a per-group threshold or total to individual rows.</p>`,
      TRY(`import pandas as pd

orders = pd.DataFrame({"region": ["east", "east", "west"], "units": [1, 3, 5]})
group_total = orders.groupby("region")["units"].transform("sum")
orders["share"] = orders["units"] / group_total
print(orders.to_string(index=False))`),
    ],
  },
  {
    id: 'pandas-doc-merge', title: 'Merge keys, cardinality and unmatched rows',
    body: [
      `<p>Use <code>merge()</code> with explicit keys and join type. Set <code>validate</code> to match the expected cardinality and <code>indicator=True</code> when auditing unmatched rows. A many-to-many join can multiply rows. pandas can also match missing keys to missing keys, unlike a typical SQL equality join.</p>`,
      TRY(`import pandas as pd

orders = pd.DataFrame({"customer_id": [1, 1, 3], "units": [3, 5, 2]})
customers = pd.DataFrame({"customer_id": [1, 2], "name": ["Ada", "Sam"]})
enriched = orders.merge(customers, on="customer_id", how="left",
                        validate="many_to_one", indicator=True)
print(enriched.to_string(index=False))`),
      `<p><a href="https://pandas.pydata.org/docs/user_guide/merging.html">pandas guide to merging and concatenation</a></p>`,
    ],
  },
  {
    id: 'pandas-doc-concat', title: 'Concatenating batches',
    body: [
      `<p>Use <code>concat()</code> to stack batches along an axis. In a row-wise concatenation, pandas aligns by column name and can insert missing values for absent columns. If the input indexes carry no meaning, use <code>ignore_index=True</code> to assign fresh row labels. Collect batches and concatenate once to avoid repeatedly copying a growing result.</p>`,
      TRY(`import pandas as pd

january = pd.DataFrame({"order_id": [1, 2], "units": [10, 12]})
february = pd.DataFrame({"units": [8], "order_id": [3]})
orders = pd.concat([january, february], ignore_index=True)
print(orders.to_string(index=False))`),
    ],
  },
  {
    id: 'pandas-doc-pivot', title: 'Pivoting and summarizing repeated keys',
    body: [
      `<p><code>pivot()</code> reshapes data when every row-column pair is unique. <code>pivot_table()</code> can aggregate repeated pairs. Choose the aggregation explicitly. Use a fill value only when an absent combination can be represented by that value.</p>`,
      TRY(`import pandas as pd

sales = pd.DataFrame({
    "region": ["east", "east", "east", "west"],
    "channel": ["web", "web", "store", "web"],
    "units": [2, 3, 4, 6],
})
table = sales.pivot_table(index="region", columns="channel", values="units",
                          aggfunc="sum", fill_value=0, observed=True)
print(table)`),
    ],
  },
  {
    id: 'pandas-doc-melt', title: 'Melting wide data into a long table',
    body: [
      `<p>Use <code>melt()</code> to turn headers that encode a value, such as a month, into rows. Keep identifiers with <code>id_vars</code>. Long tables are convenient for grouping, filtering and plotting the encoded dimension.</p>`,
      TRY(`import pandas as pd

wide = pd.DataFrame({"region": ["east", "west"], "jan": [4, 6], "feb": [5, 3]})
long = wide.melt(id_vars="region", var_name="month", value_name="units")
print(long.sort_values(["region", "month"]).to_string(index=False))`),
    ],
  },
]);

addDocs('pandas', 'Dates, windows and larger datasets', [
  {
    id: 'pandas-doc-dates', title: 'Parsing timestamps and handling time zones',
    body: [
      `<p>Parse timestamps with <code>to_datetime()</code>. <code>utc=True</code> converts offset-aware inputs to UTC and treats naive inputs as UTC. If a naive input represents a local clock reading, localize it to that zone first. Use <code>tz_convert()</code> to represent an aware timestamp in a different zone.</p>`,
      TRY(`import pandas as pd

timestamps = pd.Series(["2026-01-03T09:00:00+00:00", "2026-01-03T14:30:00+05:30"])
utc = pd.to_datetime(timestamps, utc=True)
print(utc.to_list())
print(utc.dt.tz_convert("Asia/Kolkata").dt.strftime("%H:%M %z").to_list())`),
    ],
  },
  {
    id: 'pandas-doc-resample', title: 'Resampling time series',
    body: [
      `<p><code>resample()</code> groups records into time bins for an aggregate such as a total or mean. Use a DatetimeIndex or provide a datetime column with <code>on</code>. Choose the rule and boundaries deliberately. <code>MS</code> labels monthly bins at the start of each month.</p>`,
      TRY(`import pandas as pd

sales = pd.DataFrame({
    "date": pd.to_datetime(["2026-01-03", "2026-01-24", "2026-02-04"]),
    "units": [3, 5, 2],
})
print(sales.resample("MS", on="date")["units"].sum())`),
    ],
  },
  {
    id: 'pandas-doc-rolling', title: 'Rolling windows and cumulative calculations',
    body: [
      `<p>A rolling calculation uses a window around the current row. An integer window counts observations. A time-based window uses timestamp distance and may contain a varying number of observations. Sort into the intended order first and set <code>min_periods</code> to define how much data a result requires.</p>`,
      TRY(`import pandas as pd

units = pd.Series([2, 5, 7, 4])
print("Three-row rolling mean:", units.rolling(3, min_periods=1).mean().round(2).to_list())
print("Cumulative units:", units.cumsum().to_list())`),
    ],
  },
  {
    id: 'pandas-doc-memory', title: 'Memory usage and categorical data',
    body: [
      `<p>Inspect deep memory usage when object columns hold strings or other Python objects. A categorical dtype stores repeated labels as category codes and can use less memory when the number of distinct labels is small. Measure the effect on realistic data and choose categories based on how the column is used.</p>`,
      TRY(`import pandas as pd

regions = pd.Series(["east", "west", "north"] * 1000)
encoded = regions.astype("category")
print("Labels:", encoded.cat.categories.to_list())
print("Bytes before:", regions.memory_usage(deep=True))
print("Bytes after:", encoded.memory_usage(deep=True))`),
    ],
  },
  {
    id: 'pandas-doc-chunks', title: 'Reading large CSV files in chunks',
    body: [
      `<p><code>read_csv(..., chunksize=...)</code> yields batches. Combine partial results for operations such as sums and counts. To compute a global mean, combine sums and counts before dividing. A mean of means weights chunks equally and can be wrong if their sizes differ.</p>`,
      TRY(`from io import StringIO
import pandas as pd

source = StringIO("""units
4
6
8
2
10
""")
total, count = 0, 0
for chunk in pd.read_csv(source, usecols=["units"], chunksize=2):
    total += int(chunk["units"].sum())
    count += int(chunk["units"].count())
print("Total:", total, "Mean:", total / count)`),
    ],
  },
  {
    id: 'pandas-doc-export', title: 'Exporting clean data and checking a round trip',
    body: [
      `<p>CSV stores values as text. If types such as leading-zero IDs matter, specify the schema when importing again. Pass <code>index=False</code> when row labels are incidental. Parquet can preserve richer types when a supported engine is installed. This CSV example uses a string to keep the export in memory.</p>`,
      TRY(`from io import StringIO
import pandas as pd

orders = pd.DataFrame({"order_id": pd.Series(["001", "002"], dtype="string"), "units": [3, 5]})
csv_text = orders.to_csv(index=False)
reloaded = pd.read_csv(StringIO(csv_text), dtype={"order_id": "string"})
print(csv_text.strip())
print("Preserved IDs:", reloaded["order_id"].to_list())`),
    ],
  },
]);
