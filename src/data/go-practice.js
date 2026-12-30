// Interpret the Go return expressions and standard-library calls used in practice.
(() => {
  const { parse } = window.ReturnPractice;
  const encoder = new TextEncoder();
  const int = value => {
    if (typeof value !== 'bigint') throw new Error('Expected an int.');
    return value;
  };
  const bool = value => {
    if (typeof value !== 'boolean') throw new Error('Expected a bool.');
    return value;
  };
  const text = value => {
    if (typeof value !== 'string') throw new Error('Expected a string.');
    return value;
  };
  const min = Symbol('min'), max = Symbol('max'), len = Symbol('len');
  const utf8 = Symbol('utf8'), slices = Symbol('slices'), errors = Symbol('errors');
  const builtins = { min, max, len, utf8, slices, errors };

  function convert(type, value, fixtures) {
    if (type === 'int') return BigInt(value);
    if (type === '[]int') return { slice: value === null ? null : value.map(BigInt) };
    if (type === '[]string') return { slice: value };
    if (type === 'map[string]int') {
      return { entries: value === null ? null : new Map(Object.entries(value).map(([key, n]) => [key, BigInt(n)])) };
    }
    if (type === 'error') {
      if (value === null) return null;
      if (typeof value === 'string') return fixtures.get(value);
      return value.messages.reduce((cause, message) => ({ error: message, cause }), fixtures.get(value.base));
    }
    return value;
  }

  function length(container) {
    if (typeof container === 'string') return BigInt(encoder.encode(container).length);
    if (container && Object.hasOwn(container, 'slice')) return BigInt(container.slice?.length ?? 0);
    if (container && Object.hasOwn(container, 'entries')) return BigInt(container.entries?.size ?? 0);
    throw new Error('len needs a slice, map, or string.');
  }

  function invoke(fn, args) {
    if (fn === len && args.length === 1) return length(args[0]);
    if ((fn === min || fn === max) && args.length) {
      const values = args.map(int);
      return values.reduce((best, value) => {
        const improves = fn === min ? value < best : value > best;
        return improves ? value : best;
      });
    }
    throw new Error('Use len, min, max, or a supported package function.');
  }

  function call(pkg, name, args) {
    const [a, b] = args;
    if (pkg === utf8 && name === 'RuneCountInString' && args.length === 1) {
      return BigInt(Array.from(text(a)).length);
    }
    if (pkg === slices && name === 'Contains' && args.length === 2 && a && Object.hasOwn(a, 'slice')) {
      return a.slice?.includes(b) ?? false;
    }
    if (pkg === errors && name === 'Unwrap' && args.length === 1) return a?.cause ?? null;
    if (pkg === errors && name === 'Is' && args.length === 2) {
      if (b === null) return a === null;
      for (let current = a; current; current = current.cause) {
        if (current === b) return true;
      }
      return false;
    }
    throw new Error('This practice checker does not support that call to ' + name + '().');
  }

  function binary(op, left, right) {
    if (op === '==' || op === '!=') {
      const isNil = value => value === null || value?.slice === null || value?.entries === null;
      const container = value => value && (Object.hasOwn(value, 'slice') || Object.hasOwn(value, 'entries'));
      if (left !== null && right !== null && (container(left) || container(right))) {
        throw new Error('Slices and maps can only be compared with nil.');
      }
      const equal = left === null || right === null ? isNil(left) && isNil(right) : left === right;
      return op === '==' ? equal : !equal;
    }
    const a = int(left), b = int(right);
    switch (op) {
      case '+': return BigInt.asIntN(64, a + b);
      case '-': return BigInt.asIntN(64, a - b);
      case '*': return BigInt.asIntN(64, a * b);
      case '/':
      case '%':
        if (b === 0n) throw new Error('Integer division by zero.');
        return BigInt.asIntN(64, op === '/' ? a / b : a % b);
      case '<': return a < b;
      case '<=': return a <= b;
      case '>': return a > b;
      case '>=': return a >= b;
    }
  }

  function evaluate(tree, scope) {
    const [kind, first, second, third] = tree;
    const value = node => evaluate(node, scope);
    switch (kind) {
      case 'literal':
      case 'string': return first;
      case 'name':
        if (!scope.has(first)) throw new Error('Unknown name ' + first + '.');
        return scope.get(first);
      case 'unary': {
        const operand = value(second);
        if (first === '!') return !bool(operand);
        return first === '-' ? BigInt.asIntN(64, -int(operand)) : int(operand);
      }
      case 'binary': {
        const left = value(second);
        if (first === '&&') return bool(left) && bool(value(third));
        if (first === '||') return bool(left) || bool(value(third));
        return binary(first, left, value(third));
      }
      case 'invoke': return invoke(value(first), second.map(value));
      case 'pair': return [value(first), value(second)];
      case 'call': return call(value(first), second, third.map(value));
      case 'slice': {
        const receiver = value(first);
        if (!receiver || !Object.hasOwn(receiver, 'slice')) throw new Error('Slice an input slice.');
        const start = second ? int(value(second)) : 0n;
        const end = third ? int(value(third)) : length(receiver);
        if (start < 0n || end < start || end > length(receiver)) throw new Error('Slice bounds are out of range.');
        return { slice: receiver.slice === null ? null : receiver.slice.slice(Number(start), Number(end)) };
      }
      case 'index': {
        const receiver = value(first);
        const index = value(second);
        if (receiver && Object.hasOwn(receiver, 'entries')) {
          const key = text(index);
          return receiver.entries?.get(key) ?? 0n;
        }
        if (!receiver || !Object.hasOwn(receiver, 'slice')) throw new Error('Index a slice or a map.');
        const offset = int(index);
        if (offset < 0n || offset >= length(receiver)) throw new Error('Index is outside the slice.');
        return receiver.slice[Number(offset)];
      }
      default: throw new Error('This Go practice checker does not support that expression.');
    }
  }

  function checkedOutput(value, type) {
    if (type === '(int, int)' && Array.isArray(value)) {
      return value.map(item => checkedOutput(item, 'int'));
    }
    if (type === 'int') {
      const number = int(value);
      const asNumber = Number(number);
      return Number.isSafeInteger(asNumber) ? asNumber : number.toString();
    }
    if (type === 'bool') return bool(value);
    if (type === '[]int') {
      if (value === null || value?.slice === null) return null;
      if (Array.isArray(value?.slice)) return value.slice.map(item => checkedOutput(item, 'int'));
    }
    throw new Error('Expected a ' + type + ' result.');
  }

  function grade(code, problem) {
    if (code.length > 1600) return { ok: false, error: 'Use one return statement of up to 1,600 characters.' };
    let tree;
    try { tree = parse(code, 'Go'); } catch (error) { return { ok: false, error: error.message }; }
    return {
      ok: true,
      results: problem.tests.map(({ label, args, expected }) => {
        try {
          const scope = new Map(Object.entries(builtins));
          const fixtures = new Map([
            ['errMissing', { error: 'missing' }], ['errLookalike', { error: 'missing' }], ['errDenied', { error: 'denied' }],
          ]);
          problem.params.forEach(([type, name], index) => scope.set(name, convert(type, args[index], fixtures)));
          const got = checkedOutput(evaluate(tree, scope), problem.returnType);
          return { label, pass: JSON.stringify(got) === JSON.stringify(expected), got, expected };
        } catch (error) {
          return { label, pass: false, error: error.message, expected };
        }
      }),
    };
  }

  const sample = (label, args, expected) => ({ label, args, expected });
  function goValue(type, value) {
    if (value === null) return type === '[]int' ? '[]int(nil)' : 'nil';
    if (type === 'string') return JSON.stringify(value);
    if (type === '[]int' || type === '[]string') {
      return type + '{' + value.map(item => goValue(type.slice(2), item)).join(', ') + '}';
    }
    if (type === 'map[string]int') {
      return 'map[string]int{' + Object.entries(value).map(([key, n]) => goValue('string', key) + ': ' + n).join(', ') + '}';
    }
    if (type === 'error' && typeof value !== 'string') {
      return value.messages.reduce((cause, message) => 'fmt.Errorf(' + JSON.stringify(message + ': %w') + ', ' + cause + ')', value.base);
    }
    return String(value);
  }
  function invocation(problem, { args }) {
    return problem.name + '(' + problem.params.map(([type], i) => goValue(type, args[i])).join(', ') + ')';
  }
  function exercise(id, title, difficulty, tags, description, hint, returnType, name, params, starter, solution, tests, packageName) {
    const signature = 'func ' + name + '(' + params.map(([type, param]) => param + ' ' + type).join(', ') + ') ' + returnType;
    const example = tests[0];
    return {
      id: 'go-' + id, title, difficulty, tags, description, hint, name, returnType, params, signature, tests,
      fixture: (packageName ? 'import "' + packageName + '"\n\n' : '') +
        (packageName === 'errors' ? 'var errMissing = errors.New("missing")\n\n' : '') +
        signature + ' {\n    // Your return statement goes here.\n}\n\n// ' +
        invocation({ name, params }, example) + ' → ' + goValue(returnType, example.expected),
      starter: { golang: starter }, solution: { golang: solution },
    };
  }

  const problems = [
    exercise('retry-delay', 'Cap a linear retry delay', 'Easy', ['int', 'min'],
      '<p>Multiply <code>base</code> by <code>attempt</code>, and cap the result at <code>limit</code>. All inputs are nonnegative, and the uncapped result fits in an <code>int</code> on 64-bit Go.</p>',
      'Use the predeclared min function to choose between the computed delay and the cap.',
      'int', 'retryDelay', [['int', 'base'], ['int', 'attempt'], ['int', 'limit']],
      'return base * attempt', 'return min(base*attempt, limit)', [
        sample('Keeps a delay below the cap', [3, 2, 12], 6),
        sample('Caps a larger delay', [4, 5, 12], 12),
        sample('Handles the zero attempt', [5, 0, 12], 0),
        sample('Keeps a value larger than a signed 32-bit int when the cap allows it', [1400000000, 2, 3000000000], 2800000000),
      ]),
    exercise('rune-count', 'Count UTF-8 runes in a string', 'Easy', ['UTF-8', 'Runes'],
      '<p>Count Unicode code points in the valid UTF-8 string <code>text</code>. Count combining marks as separate code points.</p>',
      'len(text) counts bytes. Use utf8.RuneCountInString for runes.',
      'int', 'runeCount', [['string', 'text']],
      'return len(text)', 'return utf8.RuneCountInString(text)', [
        sample('Counts ASCII text', ['dock'], 4),
        sample('Counts multi-byte characters as one rune each', ['café🌿'], 5),
        sample('Counts a combining mark as its own rune', ['e\u0301'], 2),
        sample('Counts no runes in an empty string', [''], 0),
      ], 'unicode/utf8'),
    exercise('map-zero', 'Read a map count with its zero value', 'Easy', ['Maps', 'Zero values'],
      '<p>Return the count for <code>key</code> in <code>counts</code>. For an absent key or a nil map, return zero.</p>',
      'A one-value lookup in a map[string]int returns zero for an absent key.',
      'int', 'readCount', [['map[string]int', 'counts'], ['string', 'key']],
      'return len(counts)', 'return counts[key]', [
        sample('Returns the stored count', [{ open: 12, closed: 4 }, 'open'], 12),
        sample('Uses zero for an absent key in a populated map', [{ open: 5 }, 'closed'], 0),
        sample('Preserves an explicit zero', [{ queued: 0 }, 'queued'], 0),
        sample('Reads a nil map without panicking', [null, 'queued'], 0),
      ]),
    exercise('slice-prefix', 'Take a bounded prefix of a slice', 'Medium', ['Slices', 'Bounds'],
      '<p>Return the first <code>limit</code> elements of <code>values</code>, or all elements when it is shorter. The limit is nonnegative. A nil input should stay nil.</p>',
      'Clamp the upper bound with min and slice with values[:upper].',
      '[]int', 'takePrefix', [['[]int', 'values'], ['int', 'limit']],
      'return values[:limit]', 'return values[:min(len(values), limit)]', [
        sample('Returns only the requested prefix', [[3, 5, 8], 2], [3, 5]),
        sample('Uses the available length for a larger limit', [[2], 4], [2]),
        sample('Keeps a nil slice nil', [null, 6], null),
        sample('Keeps an empty non-nil slice non-nil', [[], 0], []),
        sample('Takes zero items from a nonempty slice', [[19], 0], []),
      ]),
    exercise('slice-membership', 'Look for a tag in a slice', 'Easy', ['Slices', 'Membership'],
      '<p>Return whether <code>tags</code> contains <code>wanted</code>. Match the entire string with case sensitivity. An empty or nil slice contains no tags.</p>',
      'Use slices.Contains with the slice and the search value.',
      'bool', 'hasTag', [['[]string', 'tags'], ['string', 'wanted']],
      'return len(tags) > 0', 'return slices.Contains(tags, wanted)', [
        sample('Finds a tag beyond the first position', [['api', 'worker', 'db'], 'worker'], true),
        sample('Does not match a substring', [['api-v2'], 'api'], false),
        sample('Matches case sensitively', [['API'], 'api'], false),
        sample('Returns false for a nil slice', [null, 'api'], false),
        sample('Finds an explicitly empty tag', [[''], ''], true),
      ], 'slices'),
    exercise('wrapped-error', 'Match an error through wrapping', 'Medium', ['Errors', 'Wrapping'],
      '<p>Return whether <code>err</code> matches <code>target</code>, including through ordinary <code>%w</code> wrappers. Errors with the same text can still be distinct.</p>',
      'Use errors.Is instead of direct equality or comparing error messages. It follows wrapping links.',
      'bool', 'matchesError', [['error', 'err'], ['error', 'target']],
      'return err == target', 'return errors.Is(err, target)', [
        sample('Matches the same error directly', ['errMissing', 'errMissing'], true),
        sample('Follows more than one wrapper', [{ base: 'errMissing', messages: ['read', 'load'] }, 'errMissing'], true),
        sample('Rejects a distinct error with the same message', ['errLookalike', 'errMissing'], false),
        sample('Rejects a wrapper around a different error', [{ base: 'errDenied', messages: ['read'] }, 'errMissing'], false),
        sample('Matches two nil errors', [null, null], true),
        sample('Rejects a nil error against a sentinel', [null, 'errMissing'], false),
        sample('Rejects a non-nil error against a nil target', ['errMissing', null], false),
      ], 'errors'),
  ];

  window.GoPractice = { problems, grade, invocation, goValue };
})();
