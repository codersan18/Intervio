(() => {
  const exercise = window.pythonPracticeExercise.bind(null, 'python');
  const test = (label, args, expected) => ({ label, args, expected });

  const problems = [
    exercise('team-badges', 'Prepare a sorted list of team badges', 'Easy', ['Comprehensions', 'Sorting'],
      'build_badges(people)',
      'Each record has a string <code>name</code>, a boolean <code>active</code> flag, and an optional <code>team</code>. Keep active records with nonblank names. Trim both strings and use <code>General</code> for a missing, null, or blank team. Return <code>[name, team]</code> pairs sorted by case-folded team, then case-folded name. For equal sort keys, keep input order.',
      'Build the badge pairs first, then sort with a key function that returns a tuple of the case-folded team and name.',
      'return [[person["name"], person.get("team", "General")] for person in people]',
      'badges = []\n' +
        'for person in people:\n' +
        '    name = person["name"].strip()\n' +
        '    if person["active"] and name:\n' +
        '        team = (person.get("team") or "").strip() or "General"\n' +
        '        badges.append([name, team])\n' +
        'return sorted(badges, key=lambda badge: (badge[1].casefold(), badge[0].casefold()))', [
        test('Trims labels, filters inactive people and sorts by team then name', [[
          { name: ' Ren ', team: 'Ops', active: true },
          { name: '  Mia', team: ' dev ', active: true },
          { name: 'Ada', team: 'Dev', active: true },
          { name: 'Bo', team: 'Data', active: false },
        ]], [['Ada', 'Dev'], ['Mia', 'dev'], ['Ren', 'Ops']]),
        test('Uses General for absent, null and blank teams and skips blank names', [[
          { name: 'Sam', active: true },
          { name: 'Bo', team: null, active: true },
          { name: 'Lin', team: ' \t ', active: true },
          { name: '  ', team: 'Data', active: true },
        ]], [['Bo', 'General'], ['Lin', 'General'], ['Sam', 'General']]),
        test('Uses Unicode case folding and keeps ties in input order', [[
          { name: 'Straße', team: 'Dev', active: true },
          { name: 'STRASSE', team: 'DEV', active: true },
          { name: 'STRASSEN', team: 'dev', active: true },
        ]], [['Straße', 'Dev'], ['STRASSE', 'DEV'], ['STRASSEN', 'dev']]),
        test('Returns no badges for an empty input', [[]], []),
      ]),
    exercise('word-frequencies', 'Return the most common words', 'Easy', ['Counter', 'Regular expressions'],
      'common_words(text, limit)',
      'Treat each run of ASCII letters as a word. Count words case-insensitively and return up to <code>limit</code> pairs of <code>[word, count]</code>. Sort by count descending, then by lowercase word alphabetically. The limit is nonnegative.',
      'Use re.findall to extract words and collections.Counter to count them. Use a sort key that combines the negative count and the word.',
      'return [[word, 1] for word in text.lower().split()[:limit]]',
      'import re\n' +
        'from collections import Counter\n\n' +
        'words = [word.lower() for word in re.findall(r"[A-Za-z]+", text)]\n' +
        'counts = Counter(words)\n' +
        'return sorted(counts.items(), key=lambda pair: (-pair[1], pair[0]))[:limit]', [
        test('Counts punctuation-separated words and sorts tied counts alphabetically', ['Pear, apple. PEAR! APPLE? Plum.', 3], [['apple', 2], ['pear', 2], ['plum', 1]]),
        test('Splits words at digits, underscores and non-ASCII letters', ['z9a_a café', 2], [['a', 2], ['caf', 1]]),
        test('Keeps the highest frequency even when its word comes later alphabetically', ['ape zebra zebra cat', 1], [['zebra', 2]]),
        test('Returns no entries when the limit is zero', ['apple apple pear', 0], []),
        test('Returns no entries when there are no words', ['123!?', 8], []),
      ]),
    exercise('csv-expenses', 'Read valid expenses from CSV text', 'Medium', ['CSV', 'Exceptions'],
      'read_expenses(csv_text)',
      'The CSV header contains <code>description</code> and <code>cents</code> in any order. Return <code>[description, cents]</code> pairs in row order, ignoring extra columns. Trim the description and skip rows where it is missing or blank. Convert the amount using Python <code>int</code> and skip rows where it is missing, invalid, or negative. Keep zero. Respect quoted fields, including commas and quotes inside a description.',
      'Use csv.DictReader with io.StringIO. Handle ValueError and TypeError when converting a row’s amount.',
      'return []',
      'import csv\n' +
        'from io import StringIO\n\n' +
        'expenses = []\n' +
        'for row in csv.DictReader(StringIO(csv_text, newline="")):\n' +
        '    description = (row.get("description") or "").strip()\n' +
        '    try:\n' +
        '        cents = int(row.get("cents"))\n' +
        '    except (TypeError, ValueError):\n' +
        '        continue\n' +
        '    if description and cents >= 0:\n' +
        '        expenses.append([description, cents])\n' +
        'return expenses', [
        test('Preserves quotes and commas, trims fields and keeps zero amounts', [
          'description,cents,category\n" Tea, milk ", 275 ,food\n"Notebook ""A""",0,office\n',
        ], [['Tea, milk', 275], ['Notebook "A"', 0]]),
        test('Skips malformed amounts, missing values and blank descriptions', [
          'description,cents\nTaxi,-125\nTrain,4.50\nBook\nSnack,\n ,200\nCoffee,250\n',
        ], [['Coffee', 250]]),
        test('Uses header names and preserves a quoted newline', [
          'cents,description\r\n500,"Ticket\nchange"\r\n',
        ], [['Ticket\nchange', 500]]),
        test('Handles just the header', ['description,cents\n'], []),
      ]),
    exercise('date-ranges', 'Merge overlapping calendar dates', 'Medium', ['datetime', 'Sorting'],
      'merge_date_ranges(ranges)',
      'Each pair contains inclusive start and end dates in <code>YYYY-MM-DD</code> format, with the start on or before the end. Return sorted date pairs. Merge overlapping ranges and ranges that touch on consecutive calendar days. Keep gaps of at least one full day. Use the same date format in the output.',
      'Parse the dates with date.fromisoformat. Compare the number of days between the current end and the next start.',
      'return ranges',
      'from datetime import date\n\n' +
        'ordered = sorted((date.fromisoformat(start), date.fromisoformat(end)) for start, end in ranges)\n' +
        'merged = []\n' +
        'for start, end in ordered:\n' +
        '    if not merged or (start - merged[-1][1]).days > 1:\n' +
        '        merged.append([start, end])\n' +
        '    else:\n' +
        '        merged[-1][1] = max(merged[-1][1], end)\n' +
        'return [[start.isoformat(), end.isoformat()] for start, end in merged]', [
        test('Merges consecutive dates across leap day and leaves a gap', [[
          ['2024-03-01', '2024-03-02'], ['2024-02-28', '2024-02-29'], ['2024-03-04', '2024-03-08'],
        ]], [['2024-02-28', '2024-03-02'], ['2024-03-04', '2024-03-08']]),
        test('Keeps the outer end when a range is fully contained', [[
          ['2026-06-02', '2026-06-03'], ['2026-06-01', '2026-06-10'], ['2026-06-10', '2026-06-11'],
        ]], [['2026-06-01', '2026-06-11']]),
        test('Merges a range ending on the greatest representable date', [[
          ['9999-12-31', '9999-12-31'], ['9999-12-30', '9999-12-31'],
        ]], [['9999-12-30', '9999-12-31']]),
        test('Returns an empty list for no ranges', [[]], []),
      ]),
    exercise('lazy-batches', 'Batch an iterable lazily', 'Medium', ['Generators', 'itertools'],
      'batches(values, size)',
      'Return an iterator that yields lists of up to <code>size</code> items in input order. Yield the final partial batch and omit empty batches. Accept any iterable, including an iterator that can only be read once. Delay reading the input until the returned iterator advances and read only enough elements for the next batch. Raise <code>ValueError</code> for a nonpositive size.',
      'Turn the input into an iterator once. Use itertools.islice to read up to the requested size on each iteration.',
      'return iter(())',
      'from itertools import islice\n\n' +
        'if size <= 0:\n    raise ValueError("size must be positive")\n' +
        'source = iter(values)\n' +
        'while True:\n' +
        '    batch = list(islice(source, size))\n' +
        '    if not batch:\n        return\n' +
        '    yield batch', [
        test('Keeps a partial final batch', [[1, 2, 3, 4, 5], 2, null], [0, [[1, 2], [3, 4], [5]], 5]),
        test('Consumes exactly one batch when only one is requested', [[1, 2, 3, 4, 5], 2, 1], [0, [[1, 2]], 2]),
        test('Consumes nothing before the iterator advances', [[1, 2, 3], 2, 0], [0, [], 0]),
        test('Never yields an empty batch', [[], 2, null], [0, [], 0]),
        test('Raises ValueError for zero without consuming the source', [[1, 2], 0, null], ['invalid_size', 0]),
        test('Raises ValueError for a negative size', [[1, 2], -2, null], ['invalid_size', 0]),
      ], {
        fixture: 'list(batches(iter([1, 2, 3, 4, 5]), 2))\nExpected [[1, 2], [3, 4], [5]]',
        harness: `
def check_practice(values, size, take):
    from itertools import islice
    pulled = []

    def source():
        for value in values:
            pulled.append(value)
            yield value

    try:
        iterator = batches(source(), size)
        if iter(iterator) is not iterator:
            return ["not_iterator", len(pulled)]
        initial = len(pulled)
        collected = list(iterator if take is None else islice(iterator, take))
    except ValueError:
        return ["invalid_size", len(pulled)]
    return [initial, collected, len(pulled)]`.trim(),
      }),
    exercise('temporary-setting', 'Restore a setting with a context manager', 'Hard', ['Context managers', 'try/finally'],
      'temporary_setting(settings, key, value)',
      'Return a context manager that sets <code>settings[key]</code> to <code>value</code> within a <code>with</code> block. Restore the previous value on exit, even if the block raises an exception. If the key was absent, remove it on exit. Support nested overrides of the same key, preserve changes to other keys, and let exceptions propagate.',
      'Record whether the setting was present before changing it. A contextmanager with a finally block can restore the value or remove the key.',
      'from contextlib import contextmanager\n\n' +
        '@contextmanager\n' +
        'def apply_setting():\n' +
        '    settings[key] = value\n' +
        '    yield\n\n' +
        'return apply_setting()',
      'from contextlib import contextmanager\n\n' +
        '@contextmanager\n' +
        'def apply_setting():\n' +
        '    present = key in settings\n' +
        '    previous = settings.get(key)\n' +
        '    settings[key] = value\n' +
        '    try:\n' +
        '        yield\n' +
        '    finally:\n' +
        '        if present:\n' +
        '            settings[key] = previous\n' +
        '        else:\n' +
        '            settings.pop(key, None)\n\n' +
        'return apply_setting()', [
        test('Restores an existing value and preserves edits to other keys', [
          { mode: 'basic' }, 'mode', 'preview', false, null,
        ], [false, [[true, 'preview']], [['audit', 'kept'], ['mode', 'basic']], false]),
        test('Removes a previously absent key and propagates an exception', [
          {}, 'mode', 'preview', false, 'raise',
        ], [false, [[true, 'preview']], [['audit', 'kept']], true]),
        test('Handles nested overrides and restores a previous None value', [
          { mode: null }, 'mode', 'outer', true, null,
        ], [false, [[true, 'outer'], [true, 'inner'], [true, 'outer']], [['audit', 'kept'], ['mode', null]], false]),
        test('Restores a falsy value if the key is deleted inside the block', [
          { mode: false }, 'mode', null, false, 'delete_and_raise',
        ], [false, [[true, null]], [['audit', 'kept'], ['mode', false]], true]),
        test('Removes a previously absent key on normal exit', [
          {}, 'mode', 'preview', false, null,
        ], [false, [[true, 'preview']], [['audit', 'kept']], false]),
      ], {
        fixture: 'settings = {"mode": "basic"}\nwith temporary_setting(settings, "mode", "preview"):\n    print(settings["mode"])  # preview\nprint(settings["mode"])      # basic',
        harness: `
def check_practice(settings, key, value, nested, failure):
    before = settings.copy()
    manager = temporary_setting(settings, key, value)
    changed_early = settings != before
    seen = []
    raised = False
    try:
        with manager:
            seen.append([key in settings, settings.get(key)])
            settings["audit"] = "kept"
            if nested:
                with temporary_setting(settings, key, "inner"):
                    seen.append([key in settings, settings.get(key)])
                seen.append([key in settings, settings.get(key)])
            if failure == "delete_and_raise":
                settings.pop(key, None)
            if failure:
                raise RuntimeError("body failed")
    except RuntimeError as error:
        if str(error) != "body failed":
            raise
        raised = True
    return [changed_early, seen, sorted(settings.items()), raised]`.trim(),
      }),
  ];

  window.PythonPractice = { problems };
})();
