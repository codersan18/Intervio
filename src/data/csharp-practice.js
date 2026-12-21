// Evaluate the C# expressions and library calls covered by these exercises.
(() => {
  const { parse, integerOperation } = window.ReturnPractice;
  const stringType = Symbol('String');
  const comparisonType = Symbol('StringComparison');
  const enumerable = Symbol('Enumerable');
  const ordinal = Symbol('Ordinal');
  const ordinalIgnoreCase = Symbol('OrdinalIgnoreCase');
  const nullChain = Symbol('null conditional');
  const classes = { string: stringType, String: stringType, StringComparison: comparisonType, Enumerable: enumerable };
  const unwrap = value => value === nullChain ? null : value;

  function typed(value, type, check) {
    if (!check(value)) throw new Error('Expected ' + type + '.');
    return value;
  }
  const int = value => typed(value, 'an int', Number.isInteger);
  const bool = value => typed(value, 'a bool', x => typeof x === 'boolean');
  const text = value => typed(value, 'a non-null string', x => typeof x === 'string');
  const whitespace = /^\p{White_Space}+|\p{White_Space}+$/gu;
  const scrub = value => text(value).replace(whitespace, '');
  const foldAscii = value => value.replace(/[a-z]/g, letter => letter.toUpperCase());

  function field(value, name) {
    if (value === comparisonType && name === 'Ordinal') return ordinal;
    if (value === comparisonType && name === 'OrdinalIgnoreCase') return ordinalIgnoreCase;
    if (value === stringType && name === 'Empty') return '';
    if ((typeof value === 'string' || Array.isArray(value)) && name === 'Length') return value.length;
    if (value instanceof Map && name === 'Count') return value.size;
    throw new Error('Unsupported field or property ' + name + '.');
  }

  function call(receiver, method, args) {
    const [a, b] = args;
    const n = args.length;
    if (receiver === stringType) {
      if (method === 'IsNullOrEmpty' && n === 1) return a === null || text(a) === '';
      if (method === 'IsNullOrWhiteSpace' && n === 1) return a === null || scrub(a) === '';
    }
    if (typeof receiver === 'string') {
      if (method === 'Trim' && n === 0) return scrub(receiver);
      if (method === 'StartsWith' && (n === 1 || (n === 2 && [ordinal, ordinalIgnoreCase].includes(b)))) {
        const prefix = text(a);
        return b === ordinalIgnoreCase ? foldAscii(receiver).startsWith(foldAscii(prefix)) : receiver.startsWith(prefix);
      }
      if (method === 'ToUpperInvariant' && n === 0) return foldAscii(receiver);
      if (method === 'ToLowerInvariant' && n === 0) return receiver.replace(/[A-Z]/g, letter => letter.toLowerCase());
    }
    if (receiver instanceof Map) {
      if (method === 'ContainsKey' && n === 1) return receiver.has(text(a));
      if (method === 'GetValueOrDefault' && (n === 1 || n === 2)) {
        const key = text(a);
        const fallback = n === 2 ? int(b) : 0;
        return receiver.has(key) ? receiver.get(key) : fallback;
      }
    }
    if (method === 'Count' && ((receiver === enumerable && n >= 1 && n <= 2) || (Array.isArray(receiver) && n <= 1))) {
      const sequence = receiver === enumerable ? a : receiver;
      const predicate = receiver === enumerable ? b : a;
      if (!Array.isArray(sequence)) throw new Error('Count needs an array.');
      if (predicate === undefined) return sequence.length;
      if (typeof predicate === 'function') return sequence.filter(item => bool(predicate(item))).length;
    }
    if (receiver === null) throw new Error('A method was called on null.');
    throw new Error('This practice checker does not support that call to ' + method + '().');
  }

  function evaluate(tree, scope) {
    const [kind, first, second, third, fourth] = tree;
    const visit = node => evaluate(node, scope);
    const value = node => unwrap(visit(node));
    switch (kind) {
      case 'literal':
      case 'string': return first;
      case 'name':
        if (!scope.has(first)) throw new Error('Unknown name ' + first + '.');
        return scope.get(first);
      case 'group': return value(first);
      case 'unary': {
        const operand = value(second);
        if (first === '!') return !bool(operand);
        return first === '-' ? -int(operand) | 0 : int(operand);
      }
      case 'binary': {
        const left = value(second);
        if (first === '??') return left ?? value(third);
        if (first === '&&') return bool(left) && bool(value(third));
        if (first === '||') return bool(left) || bool(value(third));
        const right = value(third);
        if (first === '==') return left === right;
        if (first === '!=') return left !== right;
        if (first === '/' && left === -2147483648 && right === -1) throw new Error('Integer division overflow.');
        return integerOperation(first, int(left), int(right));
      }
      case 'condition': return value(bool(value(first)) ? second : third);
      case 'lambda': return argument => evaluate(second, new Map([...scope, [first, argument]]));
      case 'field':
      case 'call': {
        const receiver = visit(first);
        const optional = kind === 'field' ? third : fourth;
        if (receiver === nullChain || (optional && receiver === null)) return nullChain;
        return kind === 'field' ? field(receiver, second) : call(receiver, second, third.map(value));
      }
      case 'index':
      case 'indexFromEnd': {
        const receiver = visit(first);
        if (receiver === nullChain) return nullChain;
        const index = value(second);
        if (receiver instanceof Map && kind === 'index') {
          const key = text(index);
          if (!receiver.has(key)) throw new Error('The dictionary does not contain that key.');
          return receiver.get(key);
        }
        if (!Array.isArray(receiver)) throw new Error('Use brackets to index an int array.');
        const offset = kind === 'index' ? int(index) : receiver.length - int(index);
        if (kind === 'indexFromEnd' && index < 0) throw new Error('An index from the end cannot be negative.');
        if (offset < 0 || offset >= receiver.length) throw new Error('Index is outside the array.');
        return receiver[offset];
      }
    }
  }

  function grade(code, problem) {
    if (code.length > 1600) return { ok: false, error: 'Use one return statement of up to 1,600 characters.' };
    let tree;
    try { tree = parse(code, 'C#'); } catch (error) { return { ok: false, error: error.message }; }
    return {
      ok: true,
      results: problem.tests.map(({ label, args, expected }) => {
        try {
          const scope = new Map(Object.entries(classes));
          problem.params.forEach(([type, name], index) => {
            const input = args[index];
            scope.set(name, type === 'IReadOnlyDictionary<string, int>' ? new Map(Object.entries(input)) : input);
          });
          const output = unwrap(evaluate(tree, scope));
          const got = { int, bool, string: text }[problem.returnType](output);
          return { label, pass: got === expected, got, expected };
        } catch (error) {
          return { label, pass: false, error: error.message, expected };
        }
      }),
    };
  }

  const sample = (label, args, expected) => ({ label, args, expected });
  function csharpValue(type, value) {
    if (value === null) return 'null';
    if (type === 'string' || type === 'string?') return JSON.stringify(value);
    if (type === 'int[]') return 'new int[] { ' + value.join(', ') + ' }';
    if (type === 'IReadOnlyDictionary<string, int>') {
      return 'new Dictionary<string, int> { ' + Object.entries(value)
        .map(([key, count]) => '[' + csharpValue('string', key) + '] = ' + count).join(', ') + ' }';
    }
    return String(value);
  }
  function invocation(problem, { args }) {
    return problem.name + '(' + problem.params.map(([type], index) => csharpValue(type, args[index])).join(', ') + ')';
  }
  function exercise(id, title, difficulty, tags, description, hint, returnType, name, params, starter, solution, tests) {
    const signature = 'static ' + returnType + ' ' + name + '(' + params.map(p => p.join(' ')).join(', ') + ')';
    const example = tests[0];
    return {
      id: 'csharp-' + id, title, difficulty, tags, description, hint, name, returnType, params, signature, tests,
      fixture: 'using System;\nusing System.Collections.Generic;\nusing System.Linq;\n\n' +
        signature + ' {\n    // Your return statement goes here.\n}\n\n// ' +
        invocation({ name, params }, example) + ' → ' + csharpValue(returnType, example.expected),
      starter: { csharp: starter }, solution: { csharp: solution },
    };
  }

  const problems = [
    exercise('batch-count', 'Count batches with integer division', 'Easy', ['int', 'Division'],
      '<p>Return how many batches are needed for <code>items</code> when each batch can hold <code>capacity</code> items. Include a final partial batch. The item count is nonnegative and capacity is positive.</p>',
      'Compute the full batches with / and use % to decide if you need one more. This also works for large item counts.',
      'int', 'BatchCount', [['int', 'items'], ['int', 'capacity']],
      'return items / capacity;', 'return items / capacity + (items % capacity == 0 ? 0 : 1);', [
        sample('Includes a final partial batch', [11, 5], 3),
        sample('Handles an exact multiple', [20, 5], 4),
        sample('Needs no batches for an empty workload', [0, 4], 0),
        sample('Rounds up without overflowing when items is large', [2147483647, 2], 1073741824),
      ]),
    exercise('optional-label', 'Trim an optional string', 'Easy', ['Nullable references', 'Null coalescing'],
      '<p>Return <code>label</code> with outer whitespace removed. Use <code>fallback</code> only when <code>label</code> is null. Keep an empty string when the supplied label is empty or all whitespace.</p>',
      'Let label?.Trim() produce null when the label is missing, then use ?? to supply the fallback.',
      'string', 'DisplayLabel', [['string?', 'label'], ['string', 'fallback']],
      'return label ?? fallback;', 'return label?.Trim() ?? fallback;', [
        sample('Trims the outside and preserves interior spaces', ['  Urgent  work  ', 'None'], 'Urgent  work'),
        sample('Uses the fallback for a null label', [null, 'None'], 'None'),
        sample('Keeps an empty string', ['', 'None'], ''),
        sample('Trims tabs and nonbreaking spaces without using the fallback', ['\u00A0\t', 'None'], ''),
      ]),
    exercise('ordinal-prefix', 'Match an identifier prefix regardless of case', 'Easy', ['StringComparison', 'Strings'],
      '<p>Return whether the ASCII <code>id</code> begins with the ASCII <code>prefix</code>, ignoring letter case. Treat a null identifier as a non-match.</p>',
      'Use StartsWith with StringComparison.OrdinalIgnoreCase. A null conditional call can fall back to false.',
      'bool', 'HasPrefix', [['string?', 'id'], ['string', 'prefix']],
      'return id?.StartsWith(prefix, StringComparison.Ordinal) ?? false;',
      'return id?.StartsWith(prefix, StringComparison.OrdinalIgnoreCase) ?? false;', [
        sample('Matches ASCII letters with different case', ['API-v2', 'api-'], true),
        sample('Requires a prefix at the start', ['v2-api', 'api'], false),
        sample('Returns false for a missing identifier', [null, 'api'], false),
        sample('Matches an empty prefix against an existing identifier', ['api', ''], true),
        sample('Rejects a prefix longer than the identifier', ['ap', 'api'], false),
      ]),
    exercise('dictionary-default', 'Read an inventory quantity with a fallback', 'Easy', ['Dictionaries', 'Extensions'],
      '<p>Return the quantity for <code>sku</code> from <code>stock</code>, or <code>fallback</code> for a missing key. An entry with quantity zero still exists.</p>',
      'Use GetValueOrDefault with the provided fallback, or guard the indexer with ContainsKey.',
      'int', 'StockLevel', [['IReadOnlyDictionary<string, int>', 'stock'], ['string', 'sku'], ['int', 'fallback']],
      'return stock.GetValueOrDefault(sku);', 'return stock.GetValueOrDefault(sku, fallback);', [
        sample('Returns a stored quantity', [{ 'box-a': 12, 'box-b': 4 }, 'box-a', -1], 12),
        sample('Keeps a stored zero', [{ 'box-a': 0 }, 'box-a', -1], 0),
        sample('Uses the fallback for a missing key', [{ 'box-a': 12 }, 'box-b', -1], -1),
        sample('Handles an empty dictionary', [{}, 'box-a', 99], 99),
      ]),
    exercise('end-index', 'Read the newest sample from an array', 'Medium', ['Arrays', 'Index from end'],
      '<p>Return the newest sample, which is at the end of <code>samples</code>. Return <code>fallback</code> when the array is empty. The array is never null.</p>',
      'Check Length before indexing. In C#, ^1 is the index of the last element.',
      'int', 'LatestSample', [['int[]', 'samples'], ['int', 'fallback']],
      'return fallback;', 'return samples.Length == 0 ? fallback : samples[^1];', [
        sample('Reads the last value of multiple samples', [[7, 5, -2], 8], -2),
        sample('Returns the fallback for an empty array', [[], 24], 24),
        sample('Reads a single sample', [[14], 12], 14),
        sample('Keeps a final zero', [[2, 0], -1], 0),
      ]),
    exercise('linq-threshold', 'Count qualifying samples with LINQ', 'Medium', ['LINQ', 'Lambda expressions'],
      '<p>Count every element of <code>samples</code> that is greater than or equal to <code>threshold</code>. Count duplicate values separately. The array is never null.</p>',
      'Pass a predicate to Count, such as value => value >= threshold.',
      'int', 'CountQualifying', [['int[]', 'samples'], ['int', 'threshold']],
      'return samples.Length;', 'return samples.Count(value => value >= threshold);', [
        sample('Counts both elements equal to the threshold', [[2, 5, 5, 7], 5], 3),
        sample('Works with negative thresholds', [[-8, -3, 0, -4], -3], 2),
        sample('Returns zero when none qualify', [[1, 2], 3], 0),
        sample('Returns zero for an empty array', [[], 1], 0),
      ]),
  ];

  window.CsharpPractice = { problems, grade, invocation, csharpValue };
})();
