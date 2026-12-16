// pandas interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('pandas', 'DataFrames, indexes and selection', [
  QA(B, 'What is the difference between a Series and a DataFrame?',
    `<p>A Series is one-dimensional and has an index. A DataFrame has row and column labels and can contain columns of different dtypes. Selecting one uniquely named column normally gives a Series.</p>`),
  QA(B, 'What would you inspect first in an unfamiliar DataFrame?',
    `<p>Look at its shape, representative rows, column types, index and missing counts. Confirm the row grain and likely key columns, then inspect distributions or category frequencies for fields used in the analysis.</p>`),
  QA(B, 'How do loc and iloc differ?',
    `<p><code>loc</code> uses labels and a label slice includes the stopping label when present. <code>iloc</code> uses zero-based positions and excludes the stop position, like a Python list slice.</p>`),
  QA(B, 'How do you filter a DataFrame on several conditions?',
    `<p>Build a mask for each column comparison and combine them with <code>&amp;</code>, <code>|</code> or <code>~</code>. Parenthesize comparisons and select the result with <code>loc</code>.</p>`,
    `orders.loc[(orders["units"] >= 2) & orders["state"].eq("paid")]`),
  QA(I, 'Why might adding two Series introduce missing values?',
    `<p>pandas aligns the operands by index label. Labels found on just one side have a missing counterpart. Reindex explicitly or choose a fill value through <code>add()</code> when that fill has a valid domain meaning.</p>`),
  QA(I, 'How do you keep leading zeros in identifiers read from CSV?',
    `<p>Set the identifier's dtype to a string when loading. Once values like 001 and 1 have both been parsed as the integer 1, the original distinction is unavailable without the raw data.</p>`),
  QA(I, 'Why bother checking whether a DataFrame index is unique?',
    `<p>Some operations assume one row per label, but pandas allows duplicate labels. A label selection can return multiple rows, and reindexing can fail. Check uniqueness before treating index values as a key.</p>`),
]);

addQA('pandas', 'Cleaning and transformation', [
  QA(B, 'How should you detect missing values?',
    `<p>Use <code>isna()</code> and <code>notna()</code>. The actual marker depends on dtype. Direct equality checks with a missing marker are unreliable.</p>`),
  QA(B, 'When would you use dropna() rather than fillna()?',
    `<p>Drop rows when required data is absent and excluding those rows is appropriate for the analysis. Fill values when the replacement has an agreed interpretation. Measure how either choice changes the dataset.</p>`),
  QA(I, 'Why use nullable Int64 instead of int64 for some columns?',
    `<p>Nullable <code>Int64</code> represents integers alongside <code>pd.NA</code>. A NumPy-backed <code>int64</code> array has no missing-value representation for its elements. Nullable integers can keep the intended type instead of converting the column to floats.</p>`),
  QA(I, 'How do you find invalid values after a conversion with errors="coerce"?',
    `<p>Keep the raw input and compare <code>raw.notna()</code> to <code>parsed.isna()</code>. Their intersection shows values that were present and then became missing during parsing. Inspect and count those records.</p>`),
  QA(I, 'How do you set values safely for a filtered subset of rows?',
    `<p>Use a single assignment such as <code>df.loc[mask, "status"] = "ready"</code> to update the original DataFrame. Use <code>copy()</code> when the intended result is an independent subset.</p>`),
  QA(I, 'When should you use vectorized operations instead of iterating rows?',
    `<p>Use direct column operations or built-in methods when they express the task. They usually avoid Python overhead for each row. If a loop is necessary, benchmark it on the real workload and choose a suitable iterator.</p>`),
  QA(A, 'How would you deduplicate records while keeping the most recent version?',
    `<p>Define the business key, normalize the timestamp and decide how to resolve ties. Sort by the key, timestamp and tie-breaker, then use <code>drop_duplicates(subset=key, keep="last")</code>. Verify that the surviving keys are unique.</p>`),
]);

addQA('pandas', 'Aggregation, joins and reshape', [
  QA(B, 'What does groupby().agg() do?',
    `<p>It partitions rows by key and calculates summaries for each group. Named aggregation lets you specify an input column, a reduction and a descriptive result name.</p>`),
  QA(B, 'How do merge() and concat() differ?',
    `<p><code>merge()</code> combines related records using keys. <code>concat()</code> stacks objects along an axis and aligns their labels on the other axis. Stacking rows can add missing values when input columns differ.</p>`),
  QA(I, 'When should you use groupby().transform()?',
    `<p>Use it when a group operation should produce a result aligned with the original rows, such as attaching the regional mean or normalization denominator to each row.</p>`),
  QA(I, 'Why might a left merge return more rows than the left input?',
    `<p>A left row can match several right rows. Duplicate keys on both sides can multiply matches further. Use <code>validate="many_to_one"</code> when the right side must have one record per key and inspect join-key duplicates if validation fails.</p>`),
  QA(I, 'How do pandas merge() and SQL differ for missing join keys?',
    `<p>pandas can match a missing key on the left with a missing key on the right. A typical SQL equality join leaves NULL comparisons unknown. Filter, separate or otherwise handle missing keys before merging when null matches are unwanted.</p>`),
  QA(I, 'When would you choose pivot_table() over pivot()?',
    `<p><code>pivot()</code> needs a unique value for each index-column combination. Use <code>pivot_table()</code> when combinations repeat and you need a defined aggregation such as sum, count or mean.</p>`),
  QA(A, 'How would you diagnose a merge that changes a reporting total?',
    `<p>Confirm the row grain and uniqueness of the keys on both sides. Check row counts and sums before and after each merge, inspect unmatched keys with <code>indicator=True</code>, and identify keys that multiply rows. Aggregate or deduplicate at the right grain before joining.</p>`),
]);

addQA('pandas', 'Dates, performance and large files', [
  QA(B, 'What is the difference between a rolling window and resampling?',
    `<p>A rolling window computes a value for each position using neighboring observations. Resampling aggregates or reindexes a time series into time bins such as days or months.</p>`),
  QA(B, 'What does index=False do in to_csv()?',
    `<p>It omits row index labels from the CSV. Use it when the index is incidental, or first convert meaningful index levels to columns.</p>`),
  QA(I, 'How do tz_localize() and tz_convert() differ?',
    `<p><code>tz_localize()</code> assigns a time zone to naive clock readings. <code>tz_convert()</code> displays already aware instants in a different zone while preserving the instant.</p>`),
  QA(I, 'Why might categorical dtype use less memory for text?',
    `<p>It stores the distinct categories and encodes repeated labels as integer codes. This works well for a small set of repeating values. Measure with <code>memory_usage(deep=True)</code> before assuming a gain.</p>`),
  QA(I, 'How would you reduce memory when loading a large CSV?',
    `<p>Read only necessary columns, set appropriate dtypes and use chunks when the calculation can combine partial results. Consider persisting a typed format such as Parquet for recurring reads.</p>`),
  QA(A, 'How do you compute a global mean from chunks?',
    `<p>Accumulate the sum and count of valid observations in each chunk, then divide the grand sum by the grand count. A simple mean of chunk means can weight unequal chunks incorrectly.</p>`),
  QA(A, 'What pandas operations can be tricky to perform independently on file chunks?',
    `<p>Exact quantiles, global deduplication and order-dependent windows can require state across chunk boundaries. A chunked window needs carried observations from the previous chunk and a stable global order. Choose an algorithm or storage engine whose memory use fits the full calculation.</p>`),
]);
})();
