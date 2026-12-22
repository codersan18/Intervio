// This Python checker runs in both the Pyodide worker and the content validator.
const PANDAS_CHECK = `
import json
import pandas as pd

def check_pandas(namespace, function_name, args_json):
    frames = [pd.DataFrame(table["rows"], columns=table["columns"])
              for table in json.loads(args_json)]
    result = namespace[function_name](*frames)
    if not isinstance(result, pd.DataFrame):
        raise TypeError("Return a pandas DataFrame.")
    values = result.astype(object).where(result.notna(), None)
    return json.dumps({
        "columns": result.columns.tolist(),
        "rows": values.to_numpy().tolist(),
    }, allow_nan=False)
`;
