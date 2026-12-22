// AI Engineering exercises use fixed inputs so checks can run in the browser.
(() => {
  const topic = 'ai-engineering';
  const test = (label, args, expected) => ({ label, args, expected });

  function exercise(id, title, difficulty, tags, signature, instructions, hint, starter, solution, tests) {
    const [fnName, parameters] = signature.slice(0, -1).split('(');
    const sample = tests[0];
    const inputs = Object.fromEntries(parameters.split(', ').map((name, index) => [name, sample.args[index]]));
    const program = body => 'def ' + signature + ':\n' +
      body.split('\n').map(line => line ? '    ' + line : '').join('\n') + '\n';
    return {
      id: topic + '-' + id, title, difficulty, tags, fnName, hint, tests,
      description: '<p>Complete <code>' + signature + '</code>.</p><p>' + instructions + '</p>',
      fixture: JSON.stringify({ inputs, expected: sample.expected }, null, 2),
      starter: { [topic]: program(starter) }, solution: { [topic]: program(solution) },
    };
  }

  const problems = [
    exercise('request-cost', 'Calculate token usage cost', 'Easy', ['Token usage', 'Cost'],
      'request_cost(usage, rates)',
      'Return the request cost in integer microdollars. The input token total already includes cached tokens. Charge uncached input, cached input, and output separately. The rates are in microdollars per token. If <code>cached_input_tokens</code> is missing, use zero. Counts are nonnegative and cached input never exceeds total input.',
      'Subtract cached tokens from the input total before applying the uncached input rate.',
      'return usage["input_tokens"] * rates["uncached_input"]',
      'cached = usage.get("cached_input_tokens", 0)\n' +
        'uncached = usage["input_tokens"] - cached\n' +
        'return (uncached * rates["uncached_input"] + cached * rates["cached_input"]\n' +
        '        + usage["output_tokens"] * rates["output"])', [
        test('Prices all three token categories', [
          { input_tokens: 100, cached_input_tokens: 40, output_tokens: 20 },
          { uncached_input: 4, cached_input: 1, output: 10 },
        ], 480),
        test('Treats missing cached usage as zero', [
          { input_tokens: 10, output_tokens: 3 }, { uncached_input: 3, cached_input: 1, output: 8 },
        ], 54),
        test('Prices fully cached input at the cached rate', [
          { input_tokens: 8, cached_input_tokens: 8, output_tokens: 0 },
          { uncached_input: 12, cached_input: 2, output: 7 },
        ], 16),
        test('Returns zero when no tokens were used', [
          { input_tokens: 0, cached_input_tokens: 0, output_tokens: 0 },
          { uncached_input: 8, cached_input: 2, output: 9 },
        ], 0),
      ]),
    exercise('cosine-retrieval', 'Rank passages by cosine similarity', 'Hard', ['Embeddings', 'Semantic search'],
      'rank_passages(query, passages, k)',
      'Each passage contains a unique <code>id</code> and a <code>vector</code> of the same length as the query. Return up to <code>k</code> IDs by descending cosine similarity, breaking ties by ascending ID. Cosine similarity is the dot product divided by the product of the vector lengths. Skip zero vectors and return an empty list for a zero query. <code>k</code> is nonnegative and negative similarity scores are valid.',
      'Compute the query length once. Sort pairs of negative score and passage ID to get both ordering rules.',
      'return [passage["id"] for passage in passages[:k]]',
      'from math import sqrt\n' +
        'query_length = sqrt(sum(value * value for value in query))\n' +
        'if query_length == 0:\n    return []\n' +
        'scores = []\n' +
        'for passage in passages:\n' +
        '    vector = passage["vector"]\n' +
        '    length = sqrt(sum(value * value for value in vector))\n' +
        '    if length == 0:\n        continue\n' +
        '    dot = sum(a * b for a, b in zip(query, vector))\n' +
        '    scores.append((-dot / (query_length * length), passage["id"]))\n' +
        'return [passage_id for _, passage_id in sorted(scores)[:k]]', [
        test('Ranks by direction and breaks tied scores by ID', [[1, 0], [
          { id: 'large', vector: [8, 8] }, { id: 'z', vector: [2, 0] },
          { id: 'a', vector: [1, 0] }, { id: 'other', vector: [0, 3] },
        ], 3], ['a', 'z', 'large']),
        test('Skips zero vectors and keeps negative scores', [[1, 0, 0], [
          { id: 'opposite', vector: [-1, 0, 0] }, { id: 'blank', vector: [0, 0, 0] },
          { id: 'side', vector: [0, 2, 0] },
        ], 5], ['side', 'opposite']),
        test('Returns no results for a zero query', [[0, 0], [{ id: 'a', vector: [1, 0] }], 1], []),
        test('Returns no results when k is zero', [[1, 0], [{ id: 'a', vector: [1, 0] }], 0], []),
      ]),
    exercise('structured-classification', 'Validate a structured model response', 'Medium', ['JSON', 'Validation'],
      'parse_classification(raw, labels)',
      'Parse <code>raw</code> as JSON. The decoded object must contain exactly <code>label</code> and <code>confidence</code>. The label must be an allowed string from <code>labels</code>. Confidence must be an integer from 0 through 100. Return <code>[label, confidence]</code> when valid and <code>None</code> otherwise.',
      'Catch json.JSONDecodeError, check the object keys, and use type(confidence) is int so True and False are rejected.',
      'return None',
      'import json\n' +
        'try:\n    data = json.loads(raw)\nexcept json.JSONDecodeError:\n    return None\n' +
        'if not isinstance(data, dict) or data.keys() != {"label", "confidence"}:\n    return None\n' +
        'label, confidence = data["label"], data["confidence"]\n' +
        'if not isinstance(label, str) or label not in labels:\n    return None\n' +
        'if type(confidence) is not int or not 0 <= confidence <= 100:\n    return None\n' +
        'return [label, confidence]', [
        test('Returns a valid classification with the chosen label', ['{"confidence": 87, "label": "billing"}', ['billing', 'login']], ['billing', 87]),
        test('Accepts zero confidence', ['{"label": "login", "confidence": 0}', ['login']], ['login', 0]),
        test('Accepts the upper bound', ['{"label": "login", "confidence": 100}', ['login']], ['login', 100]),
        test('Rejects malformed JSON', ['{"label": "login"', ['login']], null),
        test('Rejects a JSON array', ['["login", 70]', ['login']], null),
        test('Rejects an unexpected field', ['{"label":"login","confidence":70,"notes":"debug"}', ['login']], null),
        test('Rejects a missing field', ['{"label":"login"}', ['login']], null),
        test('Rejects a label outside the allowed list', ['{"label":"shipping","confidence":70}', ['login']], null),
        test('Rejects boolean confidence', ['{"label":"login","confidence":true}', ['login']], null),
        test('Rejects fractional confidence', ['{"label":"login","confidence":77.5}', ['login']], null),
        test('Rejects out-of-range confidence', ['{"label":"login","confidence":101}', ['login']], null),
      ]),
    exercise('citation-ids', 'Find citations missing from retrieved sources', 'Easy', ['RAG', 'Citations'],
      'unsupported_citations(answer, source_ids)',
      'Citations have the form <code>[S12]</code>, where <code>S</code> is uppercase and followed by one or more ASCII digits. Return each cited ID that is absent from <code>source_ids</code>, without brackets. Keep first-appearance order and return each missing ID once. Ignore other bracketed text.',
      'Find bracketed IDs with a regular expression, then use sets for allowed IDs and IDs already reported.',
      'return []',
      'import re\n' +
        'allowed = set(source_ids)\nseen = set()\nmissing = []\n' +
        'for source_id in re.findall(r"\\[(S[0-9]+)\\]", answer):\n' +
        '    if source_id not in allowed and source_id not in seen:\n' +
        '        missing.append(source_id)\n        seen.add(source_id)\n' +
        'return missing', [
        test('Reports missing citations in first-appearance order', ['See [S9], [S2], [S3], then [S9] again.', ['S2']], ['S9', 'S3']),
        test('Ignores bracketed text that does not match a citation', ['[s2] [S] [S3a] S4 [note] [S 1] [S٢] [S12]', []], ['S12']),
        test('Returns no unsupported citations when all sources exist', ['[S3] [S1] [S3]', ['S1', 'S3']], []),
        test('Handles an answer without citations', ['No references here.', ['S1']], []),
      ]),
    exercise('retrieval-recall', 'Measure retrieval recall at k', 'Medium', ['Retrieval', 'Evaluation'],
      'recall_at_k(retrieved, relevant, k)',
      'Look at the first <code>k</code> retrieved positions. Divide the number of distinct relevant IDs present in that prefix by the number of distinct relevant IDs overall. Return the result rounded to three decimal places with Python <code>round</code>. Return zero if the relevance list is empty. Repeated retrieved IDs still occupy positions and <code>k</code> is nonnegative.',
      'Slice before converting retrieved IDs to a set. Intersect that set with the set of relevant IDs.',
      'return 0',
      'targets = set(relevant)\n' +
        'if not targets:\n    return 0\n' +
        'hits = set(retrieved[:k]) & targets\n' +
        'return round(len(hits) / len(targets), 3)', [
        test('Measures the fraction of relevant IDs in the first k positions', [['b', 'a', 'z', 'c'], ['a', 'b', 'c'], 3], 0.667),
        test('Counts duplicate results once without looking past k', [['a', 'a', 'b'], ['a', 'a', 'b'], 2], 0.5),
        test('Handles fewer results than k', [['a', 'b'], ['a', 'b'], 10], 1),
        test('Returns zero when there are no relevant IDs', [['a'], [], 1], 0),
        test('Returns zero for k equal to zero', [['a'], ['a'], 0], 0),
      ]),
    exercise('answer-regressions', 'Find regressions between model versions', 'Medium', ['Model evaluation', 'Exact match'],
      'find_regressions(cases)',
      'Each case contains an <code>id</code>, an <code>accepted</code> list of answer strings, and <code>baseline</code> and <code>candidate</code> answers. An answer passes when it exactly matches any accepted answer after Unicode case folding, trimming, and replacing each internal whitespace run with one space. A <code>None</code> answer always fails. Return IDs in input order where the baseline passes and the candidate fails.',
      'Normalize every accepted answer and both outputs the same way. Use casefold() and " ".join(text.split()).',
      'return [case["id"] for case in cases if case["baseline"] != case["candidate"]]',
      'def normalize(text):\n    return " ".join(text.casefold().split())\n\n' +
        'def passes(answer, accepted):\n    return answer is not None and normalize(answer) in accepted\n\n' +
        'regressions = []\n' +
        'for case in cases:\n' +
        '    accepted = {normalize(answer) for answer in case["accepted"]}\n' +
        '    if passes(case["baseline"], accepted) and not passes(case["candidate"], accepted):\n' +
        '        regressions.append(case["id"])\n' +
        'return regressions', [
        test('Finds baseline passes that became incorrect without counting improvements', [[
          { id: 'city', accepted: ['New York', 'NYC'], baseline: '  new\tYORK ', candidate: 'Boston' },
          { id: 'count', accepted: ['four', '4'], baseline: 'Five', candidate: '4' },
          { id: 'route', accepted: ['north', 'N'], baseline: 'N', candidate: ' NORTH ' },
          { id: 'total', accepted: ['12'], baseline: '12', candidate: null },
        ]], ['city', 'total']),
        test('Uses Unicode case folding and rejects partial matches', [[
          { id: 'word', accepted: ['Straße'], baseline: 'STRASSE', candidate: 'Straßen' },
          { id: 'abbr', accepted: ['AI'], baseline: 'A', candidate: 'a' },
        ]], ['word']),
        test('Distinguishes a missing answer from an accepted empty string', [[
          { id: 'blank', accepted: [''], baseline: '  ', candidate: null },
          { id: 'missing', accepted: [''], baseline: null, candidate: '' },
        ]], ['blank']),
        test('Handles an empty evaluation set', [[]], []),
      ]),
  ];

  window.AiEngineeringPractice = { problems };
})();
