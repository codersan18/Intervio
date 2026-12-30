// Parse the return statements used by Java, C# and Go practice without executing submitted code.
(() => {
  const precedence = new Map([
    ['??', 1], ['||', 2], ['&&', 3], ['==', 4], ['!=', 4], ['<', 5], ['<=', 5], ['>', 5], ['>=', 5],
    ['+', 6], ['-', 6], ['*', 7], ['/', 7], ['%', 7],
  ]);
  const identifier = /^[a-zA-Z_$][\w$]*$/;
  const syntax = (message, token) => new Error(message + (token ? ' Near ' + token + '.' : '.'));

  function parse(code, language) {
    const csharp = language === 'C#';
    const go = language === 'Go';
    const scanner = /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\\r\n]|\\["\\bfnrt])*"|[a-zA-Z_$][\w$]*|0|[1-9]\d*|\?\?|\?\.|=>|&&|\|\||==|!=|<=|>=|[+\-*/%!?^=:<>()[\].,;]/y;
    const tokens = [];
    let previousEnd = 0;
    while (scanner.lastIndex < code.length) {
      const start = scanner.lastIndex;
      const match = scanner.exec(code);
      if (!match) throw new Error('Unsupported ' + language + ' syntax at character ' + (start + 1) + '.');
      if (/^\s|^\/[/*]/.test(match[0])) continue;
      if (go && /\n/.test(code.slice(previousEnd, start)) &&
        /^(?:[\w$]+|".*"|[)\]])$/.test(tokens.at(-1) ?? '')) {
        tokens.push(';');
      }
      tokens.push(match[0]);
      previousEnd = scanner.lastIndex;
    }
    let position = 0;
    const peek = () => tokens[position];
    const take = token => {
      if (peek() !== token) return false;
      position++;
      return true;
    };
    const expect = token => { if (!take(token)) throw syntax('Expected ' + token, peek()); };

    function readArguments() {
      const args = [];
      if (peek() !== ')') {
        do {
          if (go && peek() === ')' && args.length) break;
          args.push(expression());
        } while (take(','));
      }
      expect(')');
      return args;
    }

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
        if (csharp) node = ['group', node];
      } else if (token?.startsWith('"')) {
        position++;
        node = ['string', JSON.parse(token)];
      } else if (/^\d+$/.test(token)) {
        position++;
        const value = go ? BigInt(token) : Number(token);
        if (go ? value > 9223372036854775807n : value > 2147483647) {
          throw syntax(go ? 'Use a 64-bit int literal' : 'Use a 32-bit int literal', token);
        }
        node = ['literal', value];
      } else if (['true', 'false', go ? 'nil' : 'null'].includes(token)) {
        position++;
        node = ['literal', { true: true, false: false, null: null, nil: null }[token]];
      } else if (identifier.test(token ?? '')) {
        position++;
        node = ['name', token];
      } else {
        throw syntax('Expected a ' + language + ' expression', token);
      }
      for (;;) {
        const optional = csharp && take('?.');
        if (!optional && take('[')) {
          const indexKind = csharp && take('^') ? 'indexFromEnd' : 'index';
          const start = go && peek() === ':' ? null : expression();
          if (go && take(':')) node = ['slice', node, start, peek() === ']' ? null : expression()];
          else node = [indexKind, node, start];
          expect(']');
        } else if (optional || take('.')) {
          const name = peek();
          if (!identifier.test(name ?? '')) throw syntax('Expected a field or method name', name);
          position++;
          if (take('(')) {
            node = ['call', node, name, readArguments(), optional];
          } else {
            node = ['field', node, name, optional];
          }
        } else if (go && take('(')) {
          node = ['invoke', node, readArguments()];
        } else {
          return node;
        }
      }
    }

    function expression(minimum = 0) {
      if (csharp && minimum === 0) {
        const open = peek() === '(';
        const name = tokens[position + Number(open)];
        const arrow = open ? tokens[position + 2] === ')' && tokens[position + 3] === '=>' : tokens[position + 1] === '=>';
        if (arrow && identifier.test(name ?? '')) {
          position += open ? 4 : 2;
          return ['lambda', name, expression()];
        }
      }
      let left = prefix();
      while ((precedence.get(peek()) ?? -1) >= minimum && (csharp || peek() !== '??')) {
        const op = tokens[position++];
        left = ['binary', op, left, expression(precedence.get(op) + Number(op !== '??'))];
      }
      if (!go && minimum === 0 && take('?')) {
        const yes = expression();
        expect(':');
        left = ['condition', left, yes, expression()];
      }
      return left;
    }

    expect('return');
    let tree = expression();
    if (go && take(',')) tree = ['pair', tree, expression()];
    if (go) take(';');
    else expect(';');
    if (peek() !== undefined) throw syntax('Write one return statement', peek());
    return tree;
  }

  function integerOperation(op, left, right) {
    switch (op) {
      case '+': return (left + right) | 0;
      case '-': return (left - right) | 0;
      case '*': return Math.imul(left, right);
      case '/':
      case '%':
        if (right === 0) throw new Error('Division by zero.');
        return (op === '/' ? left / right : left % right) | 0;
      case '<': return left < right;
      case '<=': return left <= right;
      case '>': return left > right;
      case '>=': return left >= right;
    }
  }

  window.ReturnPractice = { parse, integerOperation };
})();
