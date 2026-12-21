// Interpret the Java return-expression subset used by these exercises. No submitted code is eval'd.
(() => {
  const precedence = new Map([
    ['||', 1], ['&&', 2], ['==', 3], ['!=', 3], ['<', 4], ['<=', 4], ['>', 4], ['>=', 4],
    ['+', 5], ['-', 5], ['*', 6], ['/', 6], ['%', 6],
  ]);
  const identifier = /^[a-zA-Z_$][\w$]*$/;
  const syntax = (message, token) => new Error(message + (token ? ' Near ' + token + '.' : '.'));

  function parse(code) {
    const scanner = /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\\r\n]|\\["\\bfnrt])*"|[a-zA-Z_$][\w$]*|0|[1-9]\d*|&&|\|\||==|!=|<=|>=|[+\-*/%!?=:<>()[\].,;]/y;
    const tokens = [];
    while (scanner.lastIndex < code.length) {
      const start = scanner.lastIndex;
      const match = scanner.exec(code);
      if (!match) throw new Error('Unsupported Java syntax at character ' + (start + 1) + '.');
      if (!/^\s|^\/[/*]/.test(match[0])) tokens.push(match[0]);
    }
    let position = 0;
    const peek = () => tokens[position];
    const take = token => {
      if (peek() !== token) return false;
      position++;
      return true;
    };
    const expect = token => { if (!take(token)) throw syntax('Expected ' + token, peek()); };

    function prefix() {
      const token = peek();
      let node;
      if (['!', '+', '-'].includes(token)) {
        position++;
        return ['unary', token, prefix()];
      }
      if (take('(')) {
        node = expression();
        expect(')');
      } else if (token?.startsWith('"')) {
        position++;
        node = ['string', JSON.parse(token)];
      } else if (/^\d+$/.test(token)) {
        position++;
        const value = Number(token);
        if (value > 2147483647) throw syntax('Use a 32-bit int literal', token);
        node = ['literal', value];
      } else if (['true', 'false', 'null'].includes(token)) {
        position++;
        node = ['literal', { true: true, false: false, null: null }[token]];
      } else if (identifier.test(token ?? '')) {
        position++;
        node = ['name', token];
      } else {
        throw syntax('Expected a Java expression', token);
      }
      for (;;) {
        if (take('[')) {
          node = ['index', node, expression()];
          expect(']');
        } else if (take('.')) {
          const name = peek();
          if (!identifier.test(name ?? '')) throw syntax('Expected a field or method name', name);
          position++;
          if (take('(')) {
            const args = [];
            if (!take(')')) {
              do { args.push(expression()); } while (take(','));
              expect(')');
            }
            node = ['call', node, name, args];
          } else {
            node = ['field', node, name];
          }
        } else {
          return node;
        }
      }
    }

    function expression(minimum = 1) {
      let left = prefix();
      while ((precedence.get(peek()) ?? 0) >= minimum) {
        const op = tokens[position++];
        left = ['binary', op, left, expression(precedence.get(op) + 1)];
      }
      if (minimum === 1 && take('?')) {
        const yes = expression();
        expect(':');
        left = ['condition', left, yes, expression()];
      }
      return left;
    }

    expect('return');
    const tree = expression();
    expect(';');
    if (peek() !== undefined) throw syntax('Write one return statement', peek());
    return tree;
  }

  class JavaString {
    constructor(value) { this.value = value; }
  }

  class JavaInteger {
    constructor(value) { this.value = value; }
  }

  const int = value => {
    const number = value instanceof JavaInteger ? value.value : value;
    if (!Number.isInteger(number)) throw new Error('Expected a non-null int.');
    return number;
  };
  const bool = value => {
    if (typeof value !== 'boolean') throw new Error('Expected a boolean condition.');
    return value;
  };
  const string = value => {
    if (!(value instanceof JavaString)) throw new Error('Expected a non-null String.');
    return value.value;
  };
  const valueEquals = (a, b) => a === b ||
    (a instanceof JavaString && b instanceof JavaString && a.value === b.value) ||
    (a instanceof JavaInteger && (b instanceof JavaInteger || typeof b === 'number') && a.value === int(b)) ||
    (b instanceof JavaInteger && typeof a === 'number' && a === b.value);
  const convert = (type, value) => {
    if (value === null) return null;
    if (type === 'String') return new JavaString(value);
    if (type === 'int[]') return { array: value };
    if (type === 'List<String>') return { list: value.map(item => convert('String', item)) };
    if (type === 'Map<String, Integer>') {
      return { map: new Map(Object.entries(value).map(([key, number]) => [key, new JavaInteger(number)])) };
    }
    return value;
  };
  const classes = {
    Math: Symbol('Math'), Objects: Symbol('Objects'), Collections: Symbol('Collections'), Locale: Symbol('Locale'),
  };
  const rootLocale = Symbol('Locale.ROOT');
  const javaWhitespace = /^[\u0009-\u000D\u001C-\u0020\u1680\u2000-\u2006\u2008-\u200A\u2028\u2029\u205F\u3000]+|[\u0009-\u000D\u001C-\u0020\u1680\u2000-\u2006\u2008-\u200A\u2028\u2029\u205F\u3000]+$/gu;
  const stripped = (receiver, text) => text === receiver.value ? receiver : new JavaString(text);
  const element = (items, index) => {
    const i = int(index);
    if (i < 0 || i >= items.length) throw new Error('Index ' + i + ' is out of bounds.');
    return items[i];
  };

  function call(receiver, method, args) {
    const [a, b] = args;
    const n = args.length;
    if (receiver === classes.Math && n === 2) {
      if (method === 'min') return Math.min(int(a), int(b));
      if (method === 'max') return Math.max(int(a), int(b));
    }
    if (receiver === classes.Objects && method === 'equals' && n === 2) return valueEquals(a, b);
    if (receiver === classes.Collections && method === 'frequency' && n === 2 && a?.list) {
      return a.list.filter(item => valueEquals(item, b)).length;
    }
    if (receiver instanceof JavaString) {
      if (method === 'equals' && n === 1) return valueEquals(receiver, a);
      if (method === 'strip' && n === 0) return stripped(receiver, receiver.value.replace(javaWhitespace, ''));
      if (method === 'trim' && n === 0) return stripped(receiver, receiver.value.replace(/^[\u0000-\u0020]+|[\u0000-\u0020]+$/g, ''));
      if (method === 'toLowerCase' && (n === 0 || (n === 1 && a === rootLocale))) {
        return stripped(receiver, receiver.value.toLowerCase());
      }
      if (method === 'length' && n === 0) return receiver.value.length;
      if (method === 'isEmpty' && n === 0) return receiver.value.length === 0;
    }
    if (receiver?.map) {
      if (method === 'containsKey' && n === 1) return receiver.map.has(a instanceof JavaString ? a.value : a);
      if (method === 'get' && n === 1) return receiver.map.get(a instanceof JavaString ? a.value : a) ?? null;
      if (method === 'getOrDefault' && n === 2) {
        const fallback = b === null || b instanceof JavaInteger ? b : new JavaInteger(int(b));
        return receiver.map.get(a instanceof JavaString ? a.value : a) ?? fallback;
      }
      if (method === 'size' && n === 0) return receiver.map.size;
    }
    if (receiver?.list) {
      if (method === 'get' && n === 1) return element(receiver.list, a);
      if (method === 'size' && n === 0) return receiver.list.length;
      if (method === 'isEmpty' && n === 0) return receiver.list.length === 0;
    }
    if (receiver === null) throw new Error('A method was called on null.');
    throw new Error('This practice checker does not support that call to ' + method + '().');
  }

  function binary(op, left, right) {
    if (op === '==' || op === '!=') {
      let equal;
      if (typeof left === 'number' || typeof right === 'number') equal = int(left) === int(right);
      else if (typeof left === 'boolean' || typeof right === 'boolean') equal = bool(left) === bool(right);
      else equal = left === right;
      return op === '==' ? equal : !equal;
    }
    const a = int(left), b = int(right);
    switch (op) {
      case '+': return (a + b) | 0;
      case '-': return (a - b) | 0;
      case '*': return Math.imul(a, b);
      case '/':
      case '%':
        if (b === 0) throw new Error('Division by zero.');
        return (op === '/' ? a / b : a % b) | 0;
      case '<': return a < b;
      case '<=': return a <= b;
      case '>': return a > b;
      case '>=': return a >= b;
    }
  }

  function evaluate(tree, scope, literals) {
    const [kind, first, second, third] = tree;
    const evalNode = node => evaluate(node, scope, literals);
    switch (kind) {
      case 'literal': return first;
      case 'string':
        if (!literals.has(first)) literals.set(first, new JavaString(first));
        return literals.get(first);
      case 'name':
        if (!scope.has(first)) throw new Error('Unknown name ' + first + '.');
        return scope.get(first);
      case 'unary': {
        const value = evalNode(second);
        if (first === '!') return !bool(value);
        return first === '-' ? -int(value) | 0 : int(value);
      }
      case 'binary': {
        const left = evalNode(second);
        if (first === '&&') return bool(left) && bool(evalNode(third));
        if (first === '||') return bool(left) || bool(evalNode(third));
        return binary(first, left, evalNode(third));
      }
      case 'condition': return evalNode(bool(evalNode(first)) ? second : third);
      case 'field': {
        const value = evalNode(first);
        if (value === classes.Locale && second === 'ROOT') return rootLocale;
        if (value?.array && second === 'length') return value.array.length;
        throw new Error('Unsupported field ' + second + '.');
      }
      case 'index': {
        const receiver = evalNode(first);
        if (!receiver?.array) throw new Error('Use brackets to index an int array.');
        return element(receiver.array, evalNode(second));
      }
      case 'call': return call(evalNode(first), second, third.map(evalNode));
    }
  }

  function grade(code, problem) {
    if (code.length > 2400) return { ok: false, error: 'Use one return statement of up to 2,400 characters.' };
    let tree;
    try { tree = parse(code); } catch (error) { return { ok: false, error: error.message }; }
    return {
      ok: true,
      results: problem.tests.map(({ label, args, expected }) => {
        try {
          const scope = new Map(Object.entries(classes));
          problem.params.forEach(([type, name], index) => scope.set(name, convert(type, args[index])));
          const output = evaluate(tree, scope, new Map());
          const got = { int, boolean: bool, String: string }[problem.returnType](output);
          return { label, pass: got === expected, got, expected };
        } catch (error) {
          return { label, pass: false, error: error.message, expected };
        }
      }),
    };
  }

  const sample = (label, args, expected) => ({ label, args, expected });
  function javaValue(type, value) {
    if (value === null) return 'null';
    if (type === 'String') return JSON.stringify(value);
    if (type === 'int[]') return 'new int[] { ' + value.join(', ') + ' }';
    if (type === 'List<String>') return 'List.of(' + value.map(item => javaValue('String', item)).join(', ') + ')';
    if (type === 'Map<String, Integer>') {
      return 'Map.of(' + Object.entries(value).flatMap(([key, count]) => [javaValue('String', key), count]).join(', ') + ')';
    }
    return String(value);
  }
  function invocation(problem, { args }, distinctStrings = false) {
    const values = problem.params.map(([type], index) => {
      const value = javaValue(type, args[index]);
      return distinctStrings && type === 'String' && args[index] !== null ? 'new String(' + value + ')' : value;
    });
    return problem.name + '(' + values.join(', ') + ')';
  }
  function exercise(id, title, difficulty, tags, description, hint, returnType, name, params, starter, solution, tests) {
    const signature = 'static ' + returnType + ' ' + name + '(' + params.map(p => p.join(' ')).join(', ') + ')';
    const example = tests[0];
    return {
      id: 'java-' + id, title, difficulty, tags, description, hint, name, returnType, params, signature, tests,
      fixture: 'import java.util.*;\n\n' + signature + ' {\n    // Your return statement goes here.\n}\n\n' +
        '// ' + invocation({ name, params }, example, true) + ' → ' + javaValue(returnType, example.expected),
      starter: { java: starter }, solution: { java: solution },
    };
  }

  const problems = [
    exercise('clamp-int', 'Clamp an integer to a range', 'Easy', ['int', 'Math'],
      '<p>Return <code>value</code> clamped to the inclusive range from <code>lower</code> to <code>upper</code>. The lower bound is always less than or equal to the upper bound.</p>',
      'Compose Math.min and Math.max, or use conditional expressions.',
      'int', 'clamp', [['int', 'value'], ['int', 'lower'], ['int', 'upper']],
      'return value;', 'return Math.max(lower, Math.min(value, upper));', [
        sample('Keeps a value inside the range', [6, 2, 9], 6),
        sample('Raises a value below a negative lower bound', [-12, -8, -2], -8),
        sample('Lowers a value above the upper bound', [51, -2, 10], 10),
        sample('Handles equal bounds', [4, -3, -3], -3),
      ]),
    exercise('null-safe-equals', 'Compare two strings safely', 'Easy', ['String', 'Null'],
      '<p>Return whether <code>left</code> and <code>right</code> have the same text. Two nulls count as equal. A null and a non-null string count as different.</p>',
      'Objects.equals can compare two nullable references. String == compares identity.',
      'boolean', 'sameText', [['String', 'left'], ['String', 'right']],
      'return left == right;', 'return Objects.equals(left, right);', [
        sample('Matches the text of two distinct String objects', ['pear', 'pear'], true),
        sample('Keeps the comparison case-sensitive', ['Pear', 'pear'], false),
        sample('Treats two nulls as equal', [null, null], true),
        sample('Does not call a method on a null left value', [null, 'pear'], false),
        sample('Handles a null right value', ['pear', null], false),
      ]),
    exercise('normalize-label', 'Normalize a search label', 'Easy', ['String', 'Locale'],
      '<p>Remove leading and trailing Java whitespace from <code>label</code> and convert the remaining text to lowercase. Keep whitespace inside the label.</p>',
      'Use strip() for Java whitespace and toLowerCase(Locale.ROOT) for locale-neutral text.',
      'String', 'normalize', [['String', 'label']],
      'return label.trim();', 'return label.strip().toLowerCase(Locale.ROOT);', [
        sample('Trims outer spaces and keeps inner spaces', ['  Hello   WORLD  '], 'hello   world'),
        sample('Strips tabs and Unicode em spaces', ['\u2003\tJAVA\u2003'], 'java'),
        sample('Returns an empty string for only whitespace', ['\n\t \u2003'], ''),
        sample('Keeps nonbreaking spaces, which Java strip does not remove', ['\u00A0ABC\u00A0'], '\u00A0abc\u00A0'),
      ]),
    exercise('map-count', 'Read a count with a default', 'Easy', ['Map', 'Collections'],
      '<p>Return the integer count associated with <code>key</code>. If the key is absent, return <code>0</code>. The map has no null keys or values.</p>',
      'Map.getOrDefault takes a key and a fallback. You can also guard get() with containsKey().',
      'int', 'countFor', [['Map<String, Integer>', 'counts'], ['String', 'key']],
      'return counts.size();', 'return counts.getOrDefault(key, 0);', [
        sample('Reads the requested key, independent of map size', [{ open: 14, closed: 2 }, 'open'], 14),
        sample('Returns zero for a missing key in a populated map', [{ open: 4 }, 'closed'], 0),
        sample('Reads an explicit zero', [{ open: 0, closed: 5 }, 'open'], 0),
        sample('Handles an empty map', [{}, 'open'], 0),
      ]),
    exercise('safe-last', 'Read the last array element safely', 'Medium', ['Arrays', 'Conditionals'],
      '<p>Return the last element of <code>values</code>. If the array is empty, return <code>fallback</code>. The array itself is never null.</p>',
      'Use values.length to test for an empty array before accessing the last index.',
      'int', 'lastOr', [['int[]', 'values'], ['int', 'fallback']],
      'return fallback;', 'return values.length == 0 ? fallback : values[values.length - 1];', [
        sample('Uses the fallback for an empty array', [[], 17], 17),
        sample('Returns the only element in a one-element array', [[5], -1], 5),
        sample('Returns the last element of a longer array', [[3, 7, -4], 12], -4),
        sample('Keeps a final zero', [[9, 0], 42], 0),
      ]),
    exercise('count-matches', 'Count occurrences in a list', 'Medium', ['List', 'Collections'],
      '<p>Return how many elements of <code>words</code> equal <code>target</code> by text. Matching is case-sensitive. The list and target contain no nulls.</p>',
      'Collections.frequency takes a collection and the value to count.',
      'int', 'countMatches', [['List<String>', 'words'], ['String', 'target']],
      'return words.size();', 'return Collections.frequency(words, target);', [
        sample('Counts repeated matches in different positions', [['blue', 'red', 'blue', 'green', 'blue'], 'blue'], 3),
        sample('Distinguishes upper and lowercase text', [['blue', 'Blue', 'Blue'], 'blue'], 1),
        sample('Returns zero for an absent target', [['blue', 'red'], 'green'], 0),
        sample('Returns zero for an empty list', [[], 'red'], 0),
      ]),
  ];

  window.JavaPractice = { problems, grade, invocation, javaValue };
})();
