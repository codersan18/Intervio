// A small Node.js-compatible runtime for documentation examples and practice, running in a browser worker.
// It provides CommonJS and ES module imports of the common core modules (events, fs with an in-memory disk,
// path, util, buffer, assert, crypto hashing, os, url, timers), process.nextTick and an event loop with
// Node's phase order (timers → I/O callbacks → setImmediate). console.log formats values like Node's
// util.inspect. npm test runs every documentation example both here and in real Node and compares the output.
// Modules that need a real machine (http, net, child_process, worker_threads, streams…) are not available.
'use strict';

const realSetTimeout = self.setTimeout.bind(self);
const realClearTimeout = self.clearTimeout.bind(self);

class ExitSignal { constructor(code) { this.code = code; } }

function createRuntime() {
  let out = '';
  const write = (s) => { out += s; };

  // ---------------------------------------------------------------- util.inspect (port of Node's algorithm)
  const kObjectType = 0, kArrayType = 1, kArrayExtrasType = 2;
  const customInspect = Symbol.for('nodejs.util.inspect.custom');
  const keyStrRegExp = /^[a-zA-Z_][a-zA-Z_0-9]*$/;
  const meta = [
    '\\x00', '\\x01', '\\x02', '\\x03', '\\x04', '\\x05', '\\x06', '\\x07', '\\b', '\\t', '\\n', '\\x0B', '\\f', '\\r',
    '\\x0E', '\\x0F', '\\x10', '\\x11', '\\x12', '\\x13', '\\x14', '\\x15', '\\x16', '\\x17', '\\x18', '\\x19', '\\x1A',
    '\\x1B', '\\x1C', '\\x1D', '\\x1E', '\\x1F',
  ];

  function strEscape(str) {
    let quote = "'";
    if (str.includes("'")) {
      if (!str.includes('"')) quote = '"';
      else if (!str.includes('`') && !str.includes('${')) quote = '`';
    }
    let result = '';
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      if (c < 32) result += meta[c];
      else if (c === 92) result += '\\\\';
      else if (c === 39 && quote === "'") result += "\\'";
      else if (c > 126 && c < 160) result += '\\x' + c.toString(16).toUpperCase();
      else result += str[i];
    }
    return quote + result + quote;
  }

  function formatNumber(n) { return Object.is(n, -0) ? '-0' : `${n}`; }

  function formatPrimitive(value, ctx) {
    if (typeof value === 'string') {
      let trailer = '';
      if (value.length > 10000) { trailer = `... ${value.length - 10000} more characters`; value = value.slice(0, 10000); }
      if (value.length > 16 && value.length > ctx.breakLength - ctx.indentationLvl - 4) {
        return value.split(/(?<=\n)/).map(strEscape).join(` +\n${' '.repeat(ctx.indentationLvl + 2)}`) + trailer;
      }
      return strEscape(value) + trailer;
    }
    if (typeof value === 'number') return formatNumber(value);
    if (typeof value === 'bigint') return `${value}n`;
    if (typeof value === 'symbol') return value.toString();
    return `${value}`;
  }

  function getConstructorName(obj) {
    let o = obj;
    while (o !== null && o !== undefined) {
      const d = Object.getOwnPropertyDescriptor(o, 'constructor');
      if (d && typeof d.value === 'function' && d.value.name !== '') return d.value.name;
      o = Object.getPrototypeOf(o);
      if (o === null) return null;
    }
    return null;
  }

  function getPrefix(constructor, tag, fallback, size = '') {
    if (constructor === null) {
      if (tag !== '' && fallback !== tag) return `[${fallback}${size}: null prototype] [${tag}] `;
      return `[${fallback}${size}: null prototype] `;
    }
    if (tag !== '' && constructor !== tag) return `${constructor}${size} [${tag}] `;
    return `${constructor}${size} `;
  }

  function getKeys(value) {
    const keys = Object.keys(value);
    for (const s of Object.getOwnPropertySymbols(value)) {
      if (Object.prototype.propertyIsEnumerable.call(value, s)) keys.push(s);
    }
    return keys;
  }

  function functionBase(value, constructor, tag) {
    const src = Function.prototype.toString.call(value);
    if (src.startsWith('class') && src.endsWith('}')) {
      let base = `[class ${value.name || '(anonymous)'}`;
      const sup = Object.getPrototypeOf(value);
      if (sup && sup.name) base += ` extends ${sup.name}`;
      return base + ']';
    }
    let type = 'Function';
    const ctorName = value.constructor && value.constructor.name;
    if (ctorName === 'GeneratorFunction') type = 'GeneratorFunction';
    if (ctorName === 'AsyncFunction') type = 'AsyncFunction';
    if (ctorName === 'AsyncGeneratorFunction') type = 'AsyncGeneratorFunction';
    let base = `[${type}`;
    if (constructor === null) base += ' (null prototype)';
    base += value.name === '' ? ' (anonymous)' : `: ${value.name}`;
    base += ']';
    if (constructor !== type && constructor !== null && constructor !== 'Function') base += ` ${constructor}`;
    if (tag !== '' && constructor !== tag) base += ` [${tag}]`;
    return base;
  }

  function formatValue(ctx, value, recurseTimes, typedArray) {
    if (typeof value !== 'object' && typeof value !== 'function') return formatPrimitive(value, ctx);
    if (value === null) return 'null';
    const custom = value[customInspect];
    if (typeof custom === 'function' && custom !== inspect) {
      const depth = ctx.depth === null ? null : ctx.depth - recurseTimes;
      const ret = custom.call(value, depth, { ...ctx.userOptions }, inspect);
      if (ret !== value) {
        if (typeof ret !== 'string') return formatValue(ctx, ret, recurseTimes);
        return ret.replaceAll('\n', `\n${' '.repeat(ctx.indentationLvl)}`);
      }
    }
    if (ctx.seen.includes(value)) {
      let index = 1;
      if (ctx.circular === undefined) { ctx.circular = new Map(); ctx.circular.set(value, index); }
      else {
        index = ctx.circular.get(value);
        if (index === undefined) { index = ctx.circular.size + 1; ctx.circular.set(value, index); }
      }
      return `[Circular *${index}]`;
    }
    return formatRaw(ctx, value, recurseTimes, typedArray);
  }

  const isTypedArray = (v) => ArrayBuffer.isView(v) && !(v instanceof DataView);
  // Type checks that also work for objects made in another realm (e.g. by structuredClone).
  const brand = (v) => Object.prototype.toString.call(v).slice(8, -1);
  const isKind = (v, kind) => { try { return brand(v) === kind && (kind !== 'Map' && kind !== 'Set' || typeof v.has === 'function'); } catch (_) { return false; } };

  function formatRaw(ctx, value, recurseTimes) {
    const constructor = getConstructorName(value);
    let tag = value[Symbol.toStringTag];
    if (typeof tag !== 'string' || (tag !== '' && Object.prototype.propertyIsEnumerable.call(value, Symbol.toStringTag))) tag = '';
    let base = '';
    let keys;
    let braces;
    let formatter = () => [];
    let extrasType = kObjectType;
    let noIterator = true;

    if (Symbol.iterator in value || constructor === null) {
      noIterator = false;
      if (Array.isArray(value)) {
        const prefix = (constructor !== 'Array' || tag !== '') ? getPrefix(constructor, tag, 'Array', `(${value.length})`) : '';
        keys = getKeys(value).filter(k => typeof k === 'symbol' || !/^(0|[1-9][0-9]*)$/.test(k));
        braces = [`${prefix}[`, ']'];
        if (value.length === 0 && keys.length === 0) return `${braces[0]}]`;
        extrasType = kArrayExtrasType;
        formatter = formatArray;
      } else if (isKind(value, 'Set')) {
        const prefix = getPrefix(constructor, tag, 'Set', `(${value.size})`);
        keys = getKeys(value);
        formatter = (c, v, r) => formatSet(value, c, r);
        if (value.size === 0 && keys.length === 0) return `${prefix}{}`;
        braces = [`${prefix}{`, '}'];
      } else if (isKind(value, 'Map')) {
        const prefix = getPrefix(constructor, tag, 'Map', `(${value.size})`);
        keys = getKeys(value);
        formatter = (c, v, r) => formatMap(value, c, r);
        if (value.size === 0 && keys.length === 0) return `${prefix}{}`;
        braces = [`${prefix}{`, '}'];
      } else if (isTypedArray(value)) {
        keys = getKeys(value).filter(k => typeof k === 'symbol' || !/^(0|[1-9][0-9]*)$/.test(k));
        const prefix = getPrefix(constructor, tag, '', `(${value.length})`);
        braces = [`${prefix}[`, ']'];
        if (value.length === 0 && keys.length === 0) return `${braces[0]}]`;
        formatter = formatTypedArray;
        extrasType = kArrayExtrasType;
      } else {
        noIterator = true;
      }
    }
    if (noIterator) {
      keys = getKeys(value);
      braces = ['{', '}'];
      if (typeof value === 'function') {
        base = functionBase(value, constructor, tag);
        if (keys.length === 0) return base;
      } else if (constructor === 'Object') {
        if (tag !== '') braces[0] = `${getPrefix(constructor, tag, 'Object')}{`;
        if (keys.length === 0) return `${braces[0]}}`;
      } else if (isKind(value, 'RegExp')) {
        base = RegExp.prototype.toString.call(value);
        if (keys.length === 0 || recurseTimes > ctx.depth) return base;
      } else if (isKind(value, 'Date')) {
        base = Number.isNaN(value.getTime()) ? 'Invalid Date' : value.toISOString();
        if (keys.length === 0) return base;
      } else if ((value instanceof Error || isKind(value, 'Error'))) {
        base = formatErrorBase(value);
        keys = keys.filter(k => k !== 'stack' && k !== 'message');
        if (keys.length === 0) return base;
      } else if (isKind(value, 'Promise')) {
        braces[0] = `${getPrefix(constructor, tag, 'Promise')}{`;
        formatter = formatPromise;
      } else if (value instanceof WeakMap || value instanceof WeakSet) {
        braces[0] = `${getPrefix(constructor, tag, value instanceof WeakMap ? 'WeakMap' : 'WeakSet')}{`;
        formatter = () => ['<items unknown>'];
      } else if (value instanceof URL) {
        base = value.href;
        if (keys.length === 0) return base;
      } else {
        const prefix = getPrefix(constructor, tag, 'Object');
        if (keys.length === 0) return `${prefix}{}`;
        braces[0] = `${prefix}{`;
      }
    }

    if (recurseTimes > ctx.depth && ctx.depth !== null) {
      let name = getPrefix(constructor, tag, 'Object').slice(0, -1);
      if (constructor !== null) name = `[${name}]`;
      return name;
    }
    recurseTimes += 1;
    ctx.seen.push(value);
    ctx.currentDepth = recurseTimes;
    const output = formatter(ctx, value, recurseTimes);
    for (let i = 0; i < keys.length; i++) output.push(formatProperty(ctx, value, recurseTimes, keys[i], extrasType));
    if (ctx.circular !== undefined) {
      const index = ctx.circular.get(value);
      if (index !== undefined) base = base === '' ? `<ref *${index}>` : `<ref *${index}> ${base}`;
    }
    ctx.seen.pop();
    if (ctx.sorted) output.sort();
    const res = reduceToSingleString(ctx, output, base, braces, extrasType, recurseTimes, value);
    const newLength = ctx.indentationLvl + res.length;   // budget handling is not needed for small outputs
    void newLength;
    return res;
  }

  function formatErrorBase(err) {
    // Node prints the stack trace here; the browser's stack would show different file names,
    // so only the first line is printed.
    const name = err.name || 'Error';
    const msg = err.message;
    return msg ? `${name}: ${msg}` : name;
  }

  function formatPromise() { return ['<pending>']; }

  function formatArray(ctx, value, recurseTimes) {
    const len = Math.min(100, value.length);
    const remaining = value.length - len;
    const output = [];
    let holes = 0;
    const flushHoles = () => { if (holes) { output.push(`<${holes} empty item${holes > 1 ? 's' : ''}>`); holes = 0; } };
    for (let i = 0; i < len; i++) {
      if (!Object.prototype.hasOwnProperty.call(value, i)) { holes++; continue; }
      flushHoles();
      output.push(formatProperty(ctx, value, recurseTimes, i, kArrayType));
    }
    flushHoles();
    if (remaining > 0) output.push(`... ${remaining} more item${remaining > 1 ? 's' : ''}`);
    return output;
  }

  function formatTypedArray(ctx, value) {
    const len = Math.min(100, value.length);
    const output = [];
    for (let i = 0; i < len; i++) output.push(typeof value[i] === 'bigint' ? `${value[i]}n` : formatNumber(value[i]));
    if (value.length > len) output.push(`... ${value.length - len} more item${value.length - len > 1 ? 's' : ''}`);
    return output;
  }

  function formatSet(set, ctx, recurseTimes) {
    ctx.indentationLvl += 2;
    const output = [];
    for (const v of set) output.push(formatValue(ctx, v, recurseTimes));
    ctx.indentationLvl -= 2;
    return output;
  }

  function formatMap(map, ctx, recurseTimes) {
    ctx.indentationLvl += 2;
    const output = [];
    for (const [k, v] of map) output.push(`${formatValue(ctx, k, recurseTimes)} => ${formatValue(ctx, v, recurseTimes)}`);
    ctx.indentationLvl -= 2;
    return output;
  }

  function formatProperty(ctx, value, recurseTimes, key, type) {
    let name, str;
    const desc = Object.getOwnPropertyDescriptor(value, key) || { value: value[key], enumerable: true };
    if (desc.value !== undefined) {
      ctx.indentationLvl += 2;
      str = formatValue(ctx, desc.value, recurseTimes);
      ctx.indentationLvl -= 2;
    } else if (desc.get !== undefined) {
      str = desc.set !== undefined ? '[Getter/Setter]' : '[Getter]';
    } else if (desc.set !== undefined) {
      str = '[Setter]';
    } else {
      str = 'undefined';
    }
    if (type === kArrayType) return str;
    if (typeof key === 'symbol') name = `[${key.toString()}]`;
    else if (key === '__proto__') name = "['__proto__']";
    else if (desc.enumerable === false) name = `[${key}]`;
    else if (keyStrRegExp.test(key)) name = key;
    else name = strEscape(key);
    return `${name}: ${str}`;
  }

  function groupArrayElements(ctx, output, value) {
    let totalLength = 0, maxLength = 0, i = 0;
    let outputLength = output.length;
    if (output.length > 0 && /^\.\.\. \d+ more item/.test(output[output.length - 1])) outputLength--;
    const separatorSpace = 2;
    const dataLen = new Array(outputLength);
    for (; i < outputLength; i++) {
      const len = output[i].length;
      dataLen[i] = len;
      totalLength += len + separatorSpace;
      if (maxLength < len) maxLength = len;
    }
    const actualMax = maxLength + separatorSpace;
    if (actualMax * 3 + ctx.indentationLvl < ctx.breakLength && (totalLength / actualMax > 5 || maxLength <= 6)) {
      const averageBias = Math.sqrt(actualMax - totalLength / output.length);
      const biasedMax = Math.max(actualMax - 3 - averageBias, 1);
      const columns = Math.min(
        Math.round(Math.sqrt(2.5 * biasedMax * outputLength) / biasedMax),
        Math.floor((ctx.breakLength - ctx.indentationLvl) / actualMax),
        ctx.compact * 4,
        15,
      );
      if (columns <= 1) return output;
      const tmp = [];
      const maxLineLength = [];
      for (let c = 0; c < columns; c++) {
        let lineMaxLength = 0;
        for (let j = c; j < output.length; j += columns) if (dataLen[j] > lineMaxLength) lineMaxLength = dataLen[j];
        maxLineLength.push(lineMaxLength + separatorSpace);
      }
      let padStart = true;
      if (value !== undefined) {
        for (let k = 0; k < output.length; k++) {
          if (typeof value[k] !== 'number' && typeof value[k] !== 'bigint') { padStart = false; break; }
        }
      }
      for (let r = 0; r < outputLength; r += columns) {
        const max = Math.min(r + columns, outputLength);
        let str = '';
        let j = r;
        for (; j < max - 1; j++) {
          const padding = maxLineLength[j - r];
          str += padStart ? `${output[j]}, `.padStart(padding, ' ') : `${output[j]}, `.padEnd(padding, ' ');
        }
        if (padStart) str += output[j].padStart(maxLineLength[j - r] - separatorSpace, ' ');
        else str += output[j];
        tmp.push(str);
      }
      if (outputLength < output.length) tmp.push(output[outputLength]);
      output = tmp;
    }
    return output;
  }

  function isBelowBreakLength(ctx, output, start, base) {
    let totalLength = output.length + start;
    if (totalLength + output.length > ctx.breakLength) return false;
    for (let i = 0; i < output.length; i++) {
      totalLength += output[i].length;
      if (totalLength > ctx.breakLength) return false;
    }
    return base === '' || !base.includes('\n');
  }

  function reduceToSingleString(ctx, output, base, braces, extrasType, recurseTimes, value) {
    if (ctx.compact !== true) {
      if (typeof ctx.compact === 'number' && ctx.compact >= 1) {
        const entries = output.length;
        if (extrasType === kArrayExtrasType && entries > 6) output = groupArrayElements(ctx, output, value);
        if (ctx.currentDepth - recurseTimes < ctx.compact && entries === output.length) {
          const start = output.length + ctx.indentationLvl + braces[0].length + base.length + 10;
          if (isBelowBreakLength(ctx, output, start, base)) {
            const joined = output.join(', ');
            if (!joined.includes('\n')) return `${base ? `${base} ` : ''}${braces[0]} ${joined} ${braces[1]}`;
          }
        }
      }
      const indentation = `\n${' '.repeat(ctx.indentationLvl)}`;
      return `${base ? `${base} ` : ''}${braces[0]}${indentation}  ${output.join(`,${indentation}  `)}${indentation}${braces[1]}`;
    }
    if (isBelowBreakLength(ctx, output, 0, base)) return `${braces[0]}${base ? ` ${base}` : ''} ${output.join(', ')} ${braces[1]}`;
    const indentation = ' '.repeat(ctx.indentationLvl);
    const ln = base === '' && braces[0].length === 1 ? ' ' : `${base ? ` ${base}` : ''}\n${indentation}  `;
    return `${braces[0]}${ln}${output.join(`,\n${indentation}  `)} ${braces[1]}`;
  }

  function inspect(value, opts = {}) {
    if (typeof opts !== 'object' || opts === null) opts = {};
    const ctx = {
      seen: [], indentationLvl: 0, currentDepth: 0, circular: undefined,
      depth: opts.depth === undefined ? 2 : (opts.depth === Infinity ? null : opts.depth),
      breakLength: opts.breakLength === undefined ? 80 : opts.breakLength,
      compact: opts.compact === undefined ? 3 : opts.compact,
      sorted: !!opts.sorted, userOptions: opts,
    };
    return formatValue(ctx, value, 0);
  }
  inspect.custom = customInspect;

  function format(...args) {
    const first = args[0];
    let a = 0, str = '', join = '';
    if (typeof first === 'string') {
      if (args.length === 1) return first;
      let tempStr, lastPos = 0;
      for (let i = 0; i < first.length - 1; i++) {
        if (first.charCodeAt(i) === 37) {
          const next = first.charCodeAt(++i);
          if (a + 1 !== args.length) {
            switch (next) {
              case 115: { // s
                const t = args[++a];
                if (typeof t === 'number') tempStr = formatNumber(t);
                else if (typeof t === 'bigint') tempStr = `${t}n`;
                else if (typeof t !== 'object' || t === null) tempStr = String(t);
                else tempStr = inspect(t, { depth: 0 });
                break;
              }
              case 106: { const t = args[++a]; try { tempStr = JSON.stringify(t); } catch (_) { tempStr = '[Circular]'; } break; }
              case 100: { const t = args[++a]; tempStr = typeof t === 'bigint' ? `${t}n` : typeof t === 'symbol' ? 'NaN' : formatNumber(Number(t)); break; }
              case 79: tempStr = inspect(args[++a]); break;
              case 111: tempStr = inspect(args[++a], { depth: 4 }); break;
              case 105: { const t = args[++a]; tempStr = typeof t === 'bigint' ? `${t}n` : typeof t === 'symbol' ? 'NaN' : formatNumber(Number.parseInt(t)); break; }
              case 102: { const t = args[++a]; tempStr = typeof t === 'symbol' ? 'NaN' : formatNumber(Number.parseFloat(t)); break; }
              case 99: a += 1; tempStr = ''; break;
              case 37: str += first.slice(lastPos, i); lastPos = i + 1; continue;
              default: continue;
            }
            if (lastPos !== i - 1) str += first.slice(lastPos, i - 1);
            str += tempStr;
            lastPos = i + 1;
          } else if (next === 37) {
            str += first.slice(lastPos, i);
            lastPos = i + 1;
          }
        }
      }
      if (lastPos !== 0) {
        a++;
        join = ' ';
        if (lastPos < first.length) str += first.slice(lastPos);
      }
    }
    while (a < args.length) {
      const v = args[a];
      str += join + (typeof v !== 'string' ? inspect(v) : v);
      join = ' ';
      a++;
    }
    return str;
  }

  // ---------------------------------------------------------------- console
  let groupIndent = '';
  const counts = new Map(), times = new Map();
  const printLine = (text) => {
    write((groupIndent ? text.split('\n').map(l => groupIndent + l).join('\n') : text) + '\n');
  };
  const consoleObj = {
    log: (...a) => printLine(format(...a)),
    info: (...a) => printLine(format(...a)),
    debug: (...a) => printLine(format(...a)),
    warn: (...a) => printLine(format(...a)),
    error: (...a) => printLine(format(...a)),
    trace: (...a) => printLine('Trace' + (a.length ? ': ' + format(...a) : '') + '\n    at <anonymous>'),
    dir: (v, opts) => printLine(inspect(v, opts)),
    group: (...a) => { if (a.length) printLine(format(...a)); groupIndent += '  '; },
    groupCollapsed: (...a) => { if (a.length) printLine(format(...a)); groupIndent += '  '; },
    groupEnd: () => { groupIndent = groupIndent.slice(2); },
    count: (label = 'default') => { const n = (counts.get(`${label}`) || 0) + 1; counts.set(`${label}`, n); printLine(`${label}: ${n}`); },
    countReset: (label = 'default') => counts.delete(`${label}`),
    time: (label = 'default') => times.set(`${label}`, performance.now()),
    timeLog: (label = 'default', ...a) => printLine(`${label}: ${fmtMs(performance.now() - (times.get(`${label}`) ?? performance.now()))}${a.length ? ' ' + format(...a) : ''}`),
    timeEnd: (label = 'default') => { printLine(`${label}: ${fmtMs(performance.now() - (times.get(`${label}`) ?? performance.now()))}`); times.delete(`${label}`); },
    assert: (cond, ...a) => { if (!cond) printLine(a.length ? 'Assertion failed: ' + format(...a) : 'Assertion failed'); },
    table: (data) => printLine(renderTable(data)),
  };
  function fmtMs(ms) { return ms >= 1000 ? `${(ms / 1000).toFixed(3)}s` : `${ms.toFixed(3)}ms`; }
  function renderTable(data) {
    if (data === null || typeof data !== 'object') return format(data);
    const cell = (v) => inspect(v, { depth: 1, breakLength: Infinity, compact: true });
    const entries = data instanceof Map ? [...data.entries()] : Object.entries(data);
    const cols = [];
    let hasValues = false;
    for (const [, row] of entries) {
      if (row !== null && typeof row === 'object') { for (const k of Object.keys(row)) if (!cols.includes(k)) cols.push(k); }
      else hasValues = true;
    }
    const head = ['(index)', ...cols, ...(hasValues ? ['Values'] : [])];
    const rows = entries.map(([k, row]) => [String(k),
      ...cols.map(c => (row !== null && typeof row === 'object' && c in row) ? cell(row[c]) : ''),
      ...(hasValues ? [(row === null || typeof row !== 'object') ? cell(row) : ''] : [])]);
    const widths = head.map((h, i) => Math.max(h.length, ...rows.map(r => r[i].length)) + 2);
    const line = (l, m, r) => l + widths.map(w => '─'.repeat(w)).join(m) + r;
    const row = (cells) => '│' + cells.map((c, i) => ' ' + c.padEnd(widths[i] - 2) + ' ').join('│') + '│';
    return [line('┌', '┬', '┐'), row(head), line('├', '┼', '┤'), ...rows.map(row), line('└', '┴', '┘')].join('\n');
  }

  // ---------------------------------------------------------------- event loop
  let seq = 0;
  const timers = new Map();          // id -> {due, seq, fn, args, repeat, ref}
  let immediates = [];
  let ioQueue = [];
  const tickQueue = [];
  let exited = false;
  let uncaught = null;

  function runGuarded(fn) {
    try { fn(); } catch (err) { handleUncaught(err); }
  }
  function handleUncaught(err) {
    if (err instanceof ExitSignal) return;
    if (processObj.listenerCount('uncaughtException') > 0) { processObj.emit('uncaughtException', err, 'uncaughtException'); return; }
    if (!uncaught) uncaught = err;
    exited = true;
  }
  function runTicks() {
    while (tickQueue.length && !exited) {
      const [fn, args] = tickQueue.shift();
      runGuarded(() => fn(...args));
    }
  }
  const macroHop = () => new Promise(r => realSetTimeout(r, 0));
  async function drain() {
    do {
      runTicks();
      await macroHop();
    } while (tickQueue.length && !exited);
  }

  class Timeout {
    constructor(id) { this._id = id; }
    ref() { const t = timers.get(this._id); if (t) t.ref = true; return this; }
    unref() { const t = timers.get(this._id); if (t) t.ref = false; return this; }
    hasRef() { const t = timers.get(this._id); return !!(t && t.ref); }
    refresh() { const t = timers.get(this._id); if (t) t.due = performance.now() + t.ms; return this; }
    [Symbol.toPrimitive]() { return this._id; }
  }
  class Immediate {
    constructor(entry) { this._entry = entry; }
    ref() { this._entry.ref = true; return this; }
    unref() { this._entry.ref = false; return this; }
    hasRef() { return this._entry.ref; }
  }
  function addTimer(fn, ms, args, repeat) {
    if (typeof fn !== 'function') throw new TypeError('The "callback" argument must be of type function');
    ms = Number(ms);
    if (!(ms >= 1 && ms <= 2147483647)) ms = 1;
    const id = ++seq;
    timers.set(id, { due: performance.now() + ms, ms, seq: id, fn, args, repeat, ref: true });
    return new Timeout(id);
  }
  const clearTimer = (t) => {
    if (t == null) return;
    const id = typeof t === 'object' ? t._id : Number(t);
    timers.delete(id);
  };
  const setTimeoutN = (fn, ms, ...args) => addTimer(fn, ms, args, false);
  const setIntervalN = (fn, ms, ...args) => addTimer(fn, ms, args, true);
  const setImmediateN = (fn, ...args) => {
    const entry = { fn, args, ref: true, cleared: false };
    immediates.push(entry);
    return new Immediate(entry);
  };
  const clearImmediateN = (im) => { if (im && im._entry) im._entry.cleared = true; };
  const IO_LATENCY_MS = 3;
  const queueIO = (fn) => { ioQueue.push({ fn, at: performance.now() + IO_LATENCY_MS }); };

  const hasRefWork = () => [...timers.values()].some(t => t.ref) || immediates.some(i => i.ref && !i.cleared) || ioQueue.length > 0;

  async function loop() {
    while (!exited) {
      await drain();
      if (exited) break;
      // timers phase
      const now = performance.now();
      const due = [...timers.entries()].filter(([, t]) => t.due <= now).sort((a, b) => a[1].due - b[1].due || a[1].seq - b[1].seq);
      for (const [id, t] of due) {
        if (exited) break;
        if (!timers.has(id)) continue;
        if (t.repeat) t.due = performance.now() + t.ms; else timers.delete(id);
        runGuarded(() => t.fn(...t.args));
        await drain();
      }
      // I/O callbacks (poll phase)
      const ioNow = performance.now();
      const io = ioQueue.filter(x => x.at <= ioNow);
      ioQueue = ioQueue.filter(x => x.at > ioNow);
      for (const { fn } of io) { if (exited) break; runGuarded(fn); await drain(); }
      // check phase
      const imms = immediates; immediates = [];
      for (const im of imms) { if (exited) break; if (im.cleared) continue; runGuarded(() => im.fn(...im.args)); await drain(); }
      if (!hasRefWork()) {
        await drain();
        if (!hasRefWork()) {
          if (!exited) {
            runGuarded(() => processObj.emit('beforeExit', processObj.exitCode ?? 0));
            await drain();
            if (hasRefWork()) continue;
          }
          break;
        }
      }
      if (!immediates.length) {
        const next = Math.min(...[...timers.values()].map(t => t.due), ...ioQueue.map(x => x.at));
        const wait = Math.max(0, Math.min(next - performance.now(), 50));
        if (wait > 0) await new Promise(r => realSetTimeout(r, wait));
      }
    }
  }

  // ---------------------------------------------------------------- events
  class EventEmitter {
    constructor() {
      // Internal bookkeeping is non-enumerable so it doesn't show up when an emitter is printed.
      Object.defineProperty(this, '_events', { value: new Map(), writable: true, configurable: true });
      Object.defineProperty(this, '_maxListeners', { value: 10, writable: true, configurable: true });
    }
    _list(name) { if (!this._events.has(name)) this._events.set(name, []); return this._events.get(name); }
    on(name, fn) {
      if (typeof fn !== 'function') throw new TypeError('The "listener" argument must be of type function');
      if (this._events && this._events.has('newListener') && name !== 'newListener') this.emit('newListener', name, fn.listener || fn);
      this._list(name).push(fn); return this;
    }
    addListener(name, fn) { return this.on(name, fn); }
    prependListener(name, fn) { this._list(name).unshift(fn); return this; }
    once(name, fn) {
      const wrapper = (...args) => { this.removeListener(name, wrapper); return fn.apply(this, args); };
      wrapper.listener = fn;
      return this.on(name, wrapper);
    }
    prependOnceListener(name, fn) {
      const wrapper = (...args) => { this.removeListener(name, wrapper); return fn.apply(this, args); };
      wrapper.listener = fn;
      return this.prependListener(name, wrapper);
    }
    off(name, fn) { return this.removeListener(name, fn); }
    removeListener(name, fn) {
      const list = this._events && this._events.get(name);
      if (!list) return this;
      for (let i = list.length - 1; i >= 0; i--) {
        if (list[i] === fn || list[i].listener === fn) { list.splice(i, 1); break; }
      }
      if (!list.length) this._events.delete(name);
      return this;
    }
    removeAllListeners(name) { if (!this._events) return this; if (name === undefined) this._events.clear(); else this._events.delete(name); return this; }
    emit(name, ...args) {
      const list = this._events && this._events.get(name);
      if (!list || !list.length) {
        if (name === 'error') {
          const err = args[0];
          if (err instanceof Error) throw err;
          const e = new Error(`Unhandled error. (${inspect(err)})`); e.code = 'ERR_UNHANDLED_ERROR'; throw e;
        }
        return false;
      }
      for (const fn of [...list]) fn.apply(this, args);
      return true;
    }
    listenerCount(name) { const l = this._events && this._events.get(name); return l ? l.length : 0; }
    listeners(name) { const l = this._events && this._events.get(name); return l ? l.map(f => f.listener || f) : []; }
    rawListeners(name) { const l = this._events && this._events.get(name); return l ? [...l] : []; }
    eventNames() { return this._events ? [...this._events.keys()] : []; }
    setMaxListeners(n) { this._maxListeners = n; return this; }
    getMaxListeners() { return this._maxListeners; }
  }
  const EE = EventEmitter;
  const eventsModule = EE;
  EE.EventEmitter = EE;
  EE.defaultMaxListeners = 10;
  EE.once = (emitter, name) => new Promise((resolve, reject) => {
    const onEvent = (...args) => { if (name !== 'error') emitter.removeListener('error', onError); resolve(args); };
    const onError = (err) => { emitter.removeListener(name, onEvent); reject(err); };
    emitter.once(name, onEvent);
    if (name !== 'error') emitter.once('error', onError);
  });
  EE.on = (emitter, name) => {
    const queue = [], waiters = [];
    emitter.on(name, (...args) => { const w = waiters.shift(); if (w) w({ value: args, done: false }); else queue.push(args); });
    return { [Symbol.asyncIterator]() { return this; }, next() { return queue.length ? Promise.resolve({ value: queue.shift(), done: false }) : new Promise(r => waiters.push(r)); }, return() { return Promise.resolve({ value: undefined, done: true }); } };
  };

  // ---------------------------------------------------------------- process
  const processObj = new EE();
  const envVars = { NODE_ENV: undefined };
  Object.assign(processObj, {
    argv: ['/usr/local/bin/node', '/app/index.js'],
    env: new Proxy({}, { get: (t, k) => (typeof k === 'string' ? (k in t ? t[k] : envVars[k]) : undefined), set: (t, k, v) => { t[k] = String(v); return true; } }),
    platform: 'linux', arch: 'x64', pid: 4242, ppid: 1,
    version: 'v20.0.0', versions: { node: '20.0.0', v8: '11.3' },
    release: { name: 'node' },
    exitCode: undefined,
    cwd: () => '/app',
    chdir: () => {},
    uptime: () => performance.now() / 1000,
    hrtime: Object.assign((prev) => {
      const t = performance.now(); const s = Math.floor(t / 1000); const ns = Math.floor((t % 1000) * 1e6);
      if (!prev) return [s, ns];
      let ds = s - prev[0], dn = ns - prev[1]; if (dn < 0) { ds--; dn += 1e9; } return [ds, dn];
    }, { bigint: () => BigInt(Math.floor(performance.now() * 1e6)) }),
    memoryUsage: Object.assign(() => ({ rss: 50e6, heapTotal: 20e6, heapUsed: 10e6, external: 1e6, arrayBuffers: 1e5 }), { rss: () => 50e6 }),
    cpuUsage: () => ({ user: 1000, system: 500 }),
    nextTick: (fn, ...args) => { if (typeof fn !== 'function') throw new TypeError('The "callback" argument must be of type function'); tickQueue.push([fn, args]); },
    exit: (code) => {
      if (code !== undefined) processObj.exitCode = code;
      if (!exited) { exited = true; processObj.emit('exit', processObj.exitCode ?? 0); }
      throw new ExitSignal(processObj.exitCode ?? 0);
    },
    emitWarning: (w) => printLine(`(node:4242) Warning: ${w instanceof Error ? w.message : w}`),
    stdout: { write: (s) => { write(String(s)); return true; }, isTTY: undefined, columns: undefined },
    stderr: { write: (s) => { write(String(s)); return true; }, isTTY: undefined },
    stdin: { on: () => { throw new Error('process.stdin is not available in the in-browser editor.'); } },
  });

  // ---------------------------------------------------------------- path (POSIX)
  function normalizeString(path, allowAboveRoot) {
    let res = '', lastSegmentLength = 0, lastSlash = -1, dots = 0, code;
    for (let i = 0; i <= path.length; ++i) {
      if (i < path.length) code = path.charCodeAt(i);
      else if (code === 47) break;
      else code = 47;
      if (code === 47) {
        if (lastSlash === i - 1 || dots === 1) { /* noop */ }
        else if (dots === 2) {
          if (res.length < 2 || lastSegmentLength !== 2 || res.charCodeAt(res.length - 1) !== 46 || res.charCodeAt(res.length - 2) !== 46) {
            if (res.length > 2) {
              const idx = res.lastIndexOf('/');
              if (idx === -1) { res = ''; lastSegmentLength = 0; } else { res = res.slice(0, idx); lastSegmentLength = res.length - 1 - res.lastIndexOf('/'); }
              lastSlash = i; dots = 0; continue;
            } else if (res.length !== 0) { res = ''; lastSegmentLength = 0; lastSlash = i; dots = 0; continue; }
          }
          if (allowAboveRoot) { res += res.length > 0 ? '/..' : '..'; lastSegmentLength = 2; }
        } else {
          if (res.length > 0) res += '/' + path.slice(lastSlash + 1, i); else res = path.slice(lastSlash + 1, i);
          lastSegmentLength = i - lastSlash - 1;
        }
        lastSlash = i; dots = 0;
      } else if (code === 46 && dots !== -1) ++dots;
      else dots = -1;
    }
    return res;
  }
  const checkStr = (v, name = 'path') => { if (typeof v !== 'string') { const e = new TypeError(`The "${name}" argument must be of type string. Received ${inspect(v)}`); e.code = 'ERR_INVALID_ARG_TYPE'; throw e; } };
  const path = {
    sep: '/', delimiter: ':',
    resolve(...args) {
      let resolved = '', abs = false;
      for (let i = args.length - 1; i >= -1 && !abs; i--) {
        const p = i >= 0 ? args[i] : processObj.cwd();
        checkStr(p);
        if (p.length === 0) continue;
        resolved = `${p}/${resolved}`;
        abs = p.charCodeAt(0) === 47;
      }
      resolved = normalizeString(resolved, !abs);
      if (abs) return `/${resolved}`;
      return resolved.length > 0 ? resolved : '.';
    },
    normalize(p) {
      checkStr(p);
      if (p.length === 0) return '.';
      const isAbs = p.charCodeAt(0) === 47;
      const trailing = p.charCodeAt(p.length - 1) === 47;
      let r = normalizeString(p, !isAbs);
      if (r.length === 0) { if (isAbs) return '/'; return trailing ? './' : '.'; }
      if (trailing) r += '/';
      return isAbs ? `/${r}` : r;
    },
    isAbsolute(p) { checkStr(p); return p.length > 0 && p.charCodeAt(0) === 47; },
    join(...args) {
      if (args.length === 0) return '.';
      let joined;
      for (const a of args) { checkStr(a); if (a.length > 0) joined = joined === undefined ? a : `${joined}/${a}`; }
      return joined === undefined ? '.' : path.normalize(joined);
    },
    relative(from, to) {
      checkStr(from, 'from'); checkStr(to, 'to');
      if (from === to) return '';
      from = path.resolve(from); to = path.resolve(to);
      if (from === to) return '';
      const fromParts = from.split('/').filter(Boolean), toParts = to.split('/').filter(Boolean);
      let i = 0;
      while (i < fromParts.length && i < toParts.length && fromParts[i] === toParts[i]) i++;
      return [...fromParts.slice(i).map(() => '..'), ...toParts.slice(i)].join('/');
    },
    dirname(p) {
      checkStr(p);
      if (p.length === 0) return '.';
      const hasRoot = p.charCodeAt(0) === 47;
      let end = -1, matched = true;
      for (let i = p.length - 1; i >= 1; --i) {
        if (p.charCodeAt(i) === 47) { if (!matched) { end = i; break; } } else matched = false;
      }
      if (end === -1) return hasRoot ? '/' : '.';
      if (hasRoot && end === 1) return '//';
      return p.slice(0, end);
    },
    basename(p, ext) {
      checkStr(p);
      let end = p.length;
      while (end > 1 && p.charCodeAt(end - 1) === 47) end--;
      const trimmed = p.slice(0, end);
      let base = trimmed.slice(trimmed.lastIndexOf('/') + 1);
      if (ext !== undefined && base.endsWith(ext) && base !== ext) base = base.slice(0, base.length - ext.length);
      return base;
    },
    extname(p) {
      checkStr(p);
      const base = path.basename(p);
      const idx = base.lastIndexOf('.');
      if (idx <= 0 || idx === base.length - 1 && /^\.+$/.test(base)) return '';
      return base.slice(idx);
    },
    parse(p) {
      checkStr(p);
      const root = p.startsWith('/') ? '/' : '';
      const base = path.basename(p);
      const ext = path.extname(p);
      let dir = path.dirname(p);
      if (dir === '.' && !p.includes('/')) dir = '';
      return { root, dir, base, ext, name: ext ? base.slice(0, base.length - ext.length) : base };
    },
    format(o) {
      const dir = o.dir || o.root || '';
      const base = o.base || `${o.name || ''}${o.ext ? (o.ext.startsWith('.') ? '' : '.') + o.ext : ''}`;
      if (!dir) return base;
      return dir === o.root ? `${dir}${base}` : `${dir}/${base}`;
    },
    toNamespacedPath: (p) => p,
  };
  path.posix = path;
  path.win32 = new Proxy({}, { get: () => { throw new Error('path.win32 is not available in the in-browser editor.'); } });

  // ---------------------------------------------------------------- Buffer
  const enc = new TextEncoder(), dec = new TextDecoder();
  const normEnc = (e = 'utf8') => {
    const x = String(e).toLowerCase();
    if (x === 'utf-8') return 'utf8';
    if (x === 'binary') return 'latin1';
    if (x === 'ucs2' || x === 'ucs-2' || x === 'utf-16le') return 'utf16le';
    if (['utf8', 'hex', 'base64', 'base64url', 'latin1', 'ascii', 'utf16le'].includes(x)) return x;
    const err = new TypeError(`Unknown encoding: ${e}`); err.code = 'ERR_UNKNOWN_ENCODING'; throw err;
  };
  function bytesFromString(str, encoding) {
    switch (normEnc(encoding)) {
      case 'utf8': return enc.encode(str);
      case 'hex': {
        const n = Math.floor(str.length / 2); const b = new Uint8Array(n); let i = 0;
        for (; i < n; i++) { const v = parseInt(str.substr(i * 2, 2), 16); if (Number.isNaN(v)) break; b[i] = v; }
        return b.slice(0, i);
      }
      case 'base64': case 'base64url': {
        let s = str.replace(/[^A-Za-z0-9+/\-_]/g, '').replace(/-/g, '+').replace(/_/g, '/');
        while (s.length % 4) s += '=';
        const bin = atob(s); const b = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
        return b;
      }
      case 'latin1': case 'ascii': { const b = new Uint8Array(str.length); for (let i = 0; i < str.length; i++) b[i] = str.charCodeAt(i) & 255; return b; }
      case 'utf16le': { const b = new Uint8Array(str.length * 2); for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); b[i * 2] = c & 255; b[i * 2 + 1] = c >> 8; } return b; }
    }
  }
  class Buffer extends Uint8Array {
    static from(v, encOrOffset, length) {
      if (typeof v === 'string') return Buffer._wrap(bytesFromString(v, encOrOffset));
      if (v instanceof ArrayBuffer) return new Buffer(v, encOrOffset || 0, length === undefined ? v.byteLength - (encOrOffset || 0) : length);
      if (ArrayBuffer.isView(v) || Array.isArray(v)) { const b = new Buffer(v.length); for (let i = 0; i < v.length; i++) b[i] = v[i]; return b; }
      if (v && v.type === 'Buffer' && Array.isArray(v.data)) return Buffer.from(v.data);
      const e = new TypeError('The first argument must be of type string or an instance of Buffer, ArrayBuffer, or Array or an Array-like Object.'); e.code = 'ERR_INVALID_ARG_TYPE'; throw e;
    }
    static _wrap(u8) { return new Buffer(u8.buffer, u8.byteOffset, u8.byteLength); }
    static alloc(n, fill, encoding) { const b = new Buffer(n); if (fill !== undefined) b.fill(fill, 0, n, encoding); return b; }
    static allocUnsafe(n) { return new Buffer(n); }
    static byteLength(s, encoding) { return typeof s === 'string' ? bytesFromString(s, encoding).length : s.byteLength; }
    static isBuffer(b) { return b instanceof Buffer; }
    static isEncoding(e) { try { normEnc(e); return true; } catch (_) { return false; } }
    static concat(list, total) {
      if (total === undefined) total = list.reduce((n, b) => n + b.length, 0);
      const out = Buffer.alloc(total); let off = 0;
      for (const b of list) { out.set(b.subarray(0, Math.max(0, total - off)), off); off += b.length; if (off >= total) break; }
      return out;
    }
    static compare(a, b) { return a.compare(b); }
    fill(v, start = 0, end = this.length, encoding) {
      if (typeof start === 'string') { encoding = start; start = 0; end = this.length; }
      if (typeof v === 'string') {
        const bytes = bytesFromString(v, encoding);
        if (!bytes.length) return super.fill(0, start, end);
        for (let i = start, j = 0; i < end; i++, j = (j + 1) % bytes.length) this[i] = bytes[j];
        return this;
      }
      return super.fill(v, start, end);
    }
    toString(encoding = 'utf8', start = 0, end = this.length) {
      const b = this.subarray(start, end);
      switch (normEnc(encoding)) {
        case 'utf8': return dec.decode(b);
        case 'hex': return Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
        case 'base64': { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s); }
        case 'base64url': { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
        case 'latin1': return String.fromCharCode(...b);
        case 'ascii': return String.fromCharCode(...Array.from(b, x => x & 127));
        case 'utf16le': { let s = ''; for (let i = 0; i + 1 < b.length; i += 2) s += String.fromCharCode(b[i] | (b[i + 1] << 8)); return s; }
      }
    }
    toJSON() { return { type: 'Buffer', data: Array.from(this) }; }
    equals(o) { return this.compare(o) === 0; }
    compare(o) {
      const n = Math.min(this.length, o.length);
      for (let i = 0; i < n; i++) if (this[i] !== o[i]) return this[i] < o[i] ? -1 : 1;
      return this.length === o.length ? 0 : this.length < o.length ? -1 : 1;
    }
    slice(s, e) { return this.subarray(s, e); }
    subarray(s, e) { const u = Uint8Array.prototype.subarray.call(this, s, e); return new Buffer(u.buffer, u.byteOffset, u.length); }
    write(str, offset = 0, length, encoding) {
      if (typeof offset === 'string') { encoding = offset; offset = 0; }
      if (typeof length === 'string') { encoding = length; length = undefined; }
      const bytes = bytesFromString(str, encoding);
      const n = Math.min(bytes.length, this.length - offset, length === undefined ? Infinity : length);
      this.set(bytes.subarray(0, n), offset);
      return n;
    }
    indexOf(v, from = 0, encoding) {
      if (typeof v === 'number') return Uint8Array.prototype.indexOf.call(this, v, from);
      const needle = typeof v === 'string' ? bytesFromString(v, encoding) : v;
      outer: for (let i = from < 0 ? Math.max(0, this.length + from) : from; i <= this.length - needle.length; i++) {
        for (let j = 0; j < needle.length; j++) if (this[i + j] !== needle[j]) continue outer;
        return i;
      }
      return -1;
    }
    includes(v, from, encoding) { return this.indexOf(v, from, encoding) !== -1; }
    copy(target, tStart = 0, sStart = 0, sEnd = this.length) { const part = this.subarray(sStart, sEnd).subarray(0, target.length - tStart); target.set(part, tStart); return part.length; }
    readUInt8(o = 0) { return this[o]; }
    readUInt16LE(o = 0) { return this[o] | (this[o + 1] << 8); }
    readUInt16BE(o = 0) { return (this[o] << 8) | this[o + 1]; }
    readUInt32LE(o = 0) { return new DataView(this.buffer, this.byteOffset).getUint32(o, true); }
    readUInt32BE(o = 0) { return new DataView(this.buffer, this.byteOffset).getUint32(o, false); }
    readInt8(o = 0) { return new DataView(this.buffer, this.byteOffset).getInt8(o); }
    readInt16LE(o = 0) { return new DataView(this.buffer, this.byteOffset).getInt16(o, true); }
    readInt32LE(o = 0) { return new DataView(this.buffer, this.byteOffset).getInt32(o, true); }
    readInt32BE(o = 0) { return new DataView(this.buffer, this.byteOffset).getInt32(o, false); }
    readFloatLE(o = 0) { return new DataView(this.buffer, this.byteOffset).getFloat32(o, true); }
    readDoubleLE(o = 0) { return new DataView(this.buffer, this.byteOffset).getFloat64(o, true); }
    writeUInt8(v, o = 0) { this[o] = v; return o + 1; }
    writeUInt16LE(v, o = 0) { new DataView(this.buffer, this.byteOffset).setUint16(o, v, true); return o + 2; }
    writeUInt16BE(v, o = 0) { new DataView(this.buffer, this.byteOffset).setUint16(o, v, false); return o + 2; }
    writeUInt32LE(v, o = 0) { new DataView(this.buffer, this.byteOffset).setUint32(o, v, true); return o + 4; }
    writeUInt32BE(v, o = 0) { new DataView(this.buffer, this.byteOffset).setUint32(o, v, false); return o + 4; }
    writeInt32LE(v, o = 0) { new DataView(this.buffer, this.byteOffset).setInt32(o, v, true); return o + 4; }
    writeDoubleLE(v, o = 0) { new DataView(this.buffer, this.byteOffset).setFloat64(o, v, true); return o + 8; }
    [customInspect]() {
      const max = 50;
      let str = Array.from(this.subarray(0, max), x => x.toString(16).padStart(2, '0')).join(' ');
      const remaining = this.length - max;
      if (remaining > 0) str += ` ... ${remaining} more byte${remaining > 1 ? 's' : ''}`;
      return `<${this.constructor.name} ${str}>`;
    }
  }
  Object.defineProperty(Buffer, Symbol.species, { get: () => Buffer });
  Buffer.poolSize = 8192;

  // ---------------------------------------------------------------- in-memory file system
  const files = new Map();             // absolute path -> { data: Uint8Array, mtime }
  const dirs = new Set(['/', '/app', '/tmp', '/home', '/home/user']);
  const abs = (p) => {
    if (p instanceof URL) p = decodeURIComponent(p.pathname);
    if (Buffer.isBuffer(p)) p = p.toString();
    checkStr(p);
    return path.resolve(p);
  };
  function fsError(code, syscall, p, dest) {
    const msgs = { ENOENT: 'no such file or directory', EEXIST: 'file already exists', ENOTDIR: 'not a directory', EISDIR: 'illegal operation on a directory', ENOTEMPTY: 'directory not empty' };
    const errnos = { ENOENT: -2, EEXIST: -17, ENOTDIR: -20, EISDIR: -21, ENOTEMPTY: -39 };
    const e = new Error(`${code}: ${msgs[code]}, ${syscall} '${p}'${dest !== undefined ? ` -> '${dest}'` : ''}`);
    e.errno = errnos[code]; e.code = code; e.syscall = syscall; e.path = p;
    if (dest !== undefined) e.dest = dest;
    return e;
  }
  const parentExists = (a) => dirs.has(path.dirname(a));
  class Stats {
    constructor(isDir, size, mtime) {
      this.size = size; this.mode = isDir ? 16877 : 33188;
      this.mtimeMs = mtime.getTime(); this.mtime = mtime; this.birthtime = mtime; this.ctime = mtime; this.atime = mtime;
      Object.defineProperty(this, '_dir', { value: isDir });
    }
    isFile() { return !this._dir; }
    isDirectory() { return this._dir; }
    isSymbolicLink() { return false; }
  }
  const optEnc = (o) => (typeof o === 'string' ? o : o && o.encoding) || null;
  const toBytes = (data, encoding) => {
    if (typeof data === 'string') return bytesFromString(data, encoding || 'utf8');
    if (ArrayBuffer.isView(data)) return new Uint8Array(data.buffer, data.byteOffset, data.byteLength).slice();
    const e = new TypeError('The "data" argument must be of type string or an instance of Buffer, TypedArray, or DataView.'); e.code = 'ERR_INVALID_ARG_TYPE'; throw e;
  };
  const fsSync = {
    existsSync(p) { try { const a = abs(p); return files.has(a) || dirs.has(a); } catch (_) { return false; } },
    readFileSync(p, o) {
      const a = abs(p);
      if (dirs.has(a)) throw fsError('EISDIR', 'read', p);
      const f = files.get(a);
      if (!f) throw fsError('ENOENT', 'open', p);
      const e = optEnc(o);
      return e ? Buffer.from(f.data).toString(e) : Buffer.from(f.data);
    },
    writeFileSync(p, data, o) {
      const a = abs(p);
      if (dirs.has(a)) throw fsError('EISDIR', 'open', p);
      if (!parentExists(a)) throw fsError('ENOENT', 'open', p);
      const flag = o && typeof o === 'object' && o.flag;
      if (flag === 'wx' && files.has(a)) throw fsError('EEXIST', 'open', p);
      const bytes = toBytes(data, optEnc(o));
      if (flag === 'a') { fsSync.appendFileSync(p, data, o); return; }
      files.set(a, { data: bytes, mtime: new Date() });
    },
    appendFileSync(p, data, o) {
      const a = abs(p);
      if (!parentExists(a)) throw fsError('ENOENT', 'open', p);
      const prev = files.get(a);
      const bytes = toBytes(data, optEnc(o));
      const merged = new Uint8Array((prev ? prev.data.length : 0) + bytes.length);
      if (prev) merged.set(prev.data);
      merged.set(bytes, prev ? prev.data.length : 0);
      files.set(a, { data: merged, mtime: new Date() });
    },
    mkdirSync(p, o) {
      const a = abs(p);
      const recursive = o && typeof o === 'object' && o.recursive;
      if (dirs.has(a) || files.has(a)) { if (recursive && dirs.has(a)) return undefined; throw fsError('EEXIST', 'mkdir', p); }
      if (!recursive) { if (!parentExists(a)) throw fsError('ENOENT', 'mkdir', p); dirs.add(a); return undefined; }
      const parts = a.split('/').filter(Boolean); let cur = ''; let first;
      for (const part of parts) {
        cur += '/' + part;
        if (files.has(cur)) throw fsError('ENOTDIR', 'mkdir', p);
        if (!dirs.has(cur)) { dirs.add(cur); if (!first) first = cur; }
      }
      return first;
    },
    readdirSync(p, o) {
      const a = abs(p);
      if (files.has(a)) throw fsError('ENOTDIR', 'scandir', p);
      if (!dirs.has(a)) throw fsError('ENOENT', 'scandir', p);
      const prefix = a === '/' ? '/' : a + '/';
      const names = new Map();
      for (const f of files.keys()) if (f.startsWith(prefix) && !f.slice(prefix.length).includes('/')) names.set(f.slice(prefix.length), false);
      for (const d of dirs) if (d.startsWith(prefix) && d !== a && !d.slice(prefix.length).includes('/')) names.set(d.slice(prefix.length), true);
      const sorted = [...names.keys()].sort();
      if (o && typeof o === 'object' && o.withFileTypes) {
        return sorted.map(n => Object.assign(Object.create(Dirent.prototype), { name: n, parentPath: a, path: a, _dir: names.get(n) }));
      }
      return sorted;
    },
    statSync(p) {
      const a = abs(p);
      if (dirs.has(a)) return new Stats(true, 4096, new Date(0));
      const f = files.get(a);
      if (!f) throw fsError('ENOENT', 'stat', p);
      return new Stats(false, f.data.length, f.mtime);
    },
    lstatSync(p) { return fsSync.statSync(p); },
    unlinkSync(p) {
      const a = abs(p);
      if (dirs.has(a)) throw fsError('EISDIR', 'unlink', p);
      if (!files.delete(a)) throw fsError('ENOENT', 'unlink', p);
    },
    rmdirSync(p) {
      const a = abs(p);
      if (!dirs.has(a)) throw fsError('ENOENT', 'rmdir', p);
      if (fsSync.readdirSync(p).length) throw fsError('ENOTEMPTY', 'rmdir', p);
      dirs.delete(a);
    },
    rmSync(p, o = {}) {
      const a = abs(p);
      if (files.has(a)) { files.delete(a); return; }
      if (dirs.has(a)) {
        if (!o.recursive) { const e = new Error(`Path is a directory: rm returned EISDIR (is a directory) ${p}`); e.code = 'ERR_FS_EISDIR'; throw e; }
        for (const f of [...files.keys()]) if (f.startsWith(a + '/')) files.delete(f);
        for (const d of [...dirs]) if (d === a || d.startsWith(a + '/')) dirs.delete(d);
        return;
      }
      if (!o.force) throw fsError('ENOENT', 'stat', p);
    },
    renameSync(from, to) {
      const a = abs(from), b = abs(to);
      const f = files.get(a);
      if (!f) throw fsError('ENOENT', 'rename', from, to);
      if (!parentExists(b)) throw fsError('ENOENT', 'rename', from, to);
      files.delete(a); files.set(b, f);
    },
    copyFileSync(from, to) {
      const f = files.get(abs(from));
      if (!f) throw fsError('ENOENT', 'copyfile', from, to);
      const b = abs(to);
      if (!parentExists(b)) throw fsError('ENOENT', 'copyfile', from, to);
      files.set(b, { data: f.data.slice(), mtime: new Date() });
    },
    accessSync(p) { if (!fsSync.existsSync(p)) throw fsError('ENOENT', 'access', p); },
    mkdtempSync(prefix) { const d = `${prefix}${Math.random().toString(36).slice(2, 8)}`; fsSync.mkdirSync(d); return d; },
    createReadStream() { throw unsupported('fs streams'); },
    createWriteStream() { throw unsupported('fs streams'); },
    watch() { throw unsupported('fs.watch'); },
  };
  class Dirent { isFile() { return !this._dir; } isDirectory() { return this._dir; } isSymbolicLink() { return false; } }
  Object.defineProperty(Dirent.prototype, '_dir', { writable: true, enumerable: false, value: false });
  const asyncNames = ['readFile', 'writeFile', 'appendFile', 'mkdir', 'readdir', 'stat', 'lstat', 'unlink', 'rmdir', 'rm', 'rename', 'copyFile', 'access', 'mkdtemp'];
  const fsPromises = {};
  const fsModule = { ...fsSync, constants: { F_OK: 0, R_OK: 4, W_OK: 2, X_OK: 1 }, Stats, Dirent };
  for (const name of asyncNames) {
    const syncFn = fsSync[name + 'Sync'];
    fsPromises[name] = (...args) => new Promise((resolve, reject) => {
      queueIO(() => { try { resolve(syncFn(...args)); } catch (e) { reject(e); } });
    });
    fsModule[name] = (...args) => {
      const cb = args.pop();
      if (typeof cb !== 'function') { const e = new TypeError('The "cb" argument must be of type function'); e.code = 'ERR_INVALID_ARG_TYPE'; throw e; }
      queueIO(() => { let r, err = null; try { r = syncFn(...args); } catch (e) { err = e; } if (err) cb(err); else cb(null, r); });
    };
  }
  fsModule.exists = (p, cb) => queueIO(() => cb(fsSync.existsSync(p)));
  fsPromises.constants = fsModule.constants;
  fsModule.promises = fsPromises;

  // ---------------------------------------------------------------- util
  const isDeepStrictEqual = (a, b, seen = new Map()) => {
    if (Object.is(a, b)) return true;
    if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
    if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
    if (seen.get(a) === b) return true;
    seen.set(a, b);
    if (a instanceof Date) return a.getTime() === b.getTime();
    if (a instanceof RegExp) return String(a) === String(b);
    if (a instanceof Map) {
      if (a.size !== b.size) return false;
      for (const [k, v] of a) if (!b.has(k) || !isDeepStrictEqual(v, b.get(k), seen)) return false;
      return true;
    }
    if (a instanceof Set) {
      if (a.size !== b.size) return false;
      for (const v of a) if (!b.has(v) && ![...b].some(x => isDeepStrictEqual(v, x, seen))) return false;
      return true;
    }
    if (ArrayBuffer.isView(a)) { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
    const ka = getKeys(a), kb = getKeys(b);
    if (ka.length !== kb.length) return false;
    for (const k of ka) if (!Object.prototype.propertyIsEnumerable.call(b, k) || !isDeepStrictEqual(a[k], b[k], seen)) return false;
    return true;
  };
  const kCustomPromisify = Symbol.for('nodejs.util.promisify.custom');
  const util = {
    format, inspect, isDeepStrictEqual: (a, b) => isDeepStrictEqual(a, b),
    formatWithOptions: (o, ...a) => format(...a),
    promisify(fn) {
      if (typeof fn !== 'function') { const e = new TypeError('The "original" argument must be of type function'); e.code = 'ERR_INVALID_ARG_TYPE'; throw e; }
      if (fn[kCustomPromisify]) return fn[kCustomPromisify];
      return function (...args) { return new Promise((resolve, reject) => fn.call(this, ...args, (err, value) => (err ? reject(err) : resolve(value)))); };
    },
    callbackify(fn) {
      return (...args) => { const cb = args.pop(); fn(...args).then(v => processObj.nextTick(cb, null, v), e => processObj.nextTick(cb, e)); };
    },
    inherits(ctor, superCtor) { Object.setPrototypeOf(ctor.prototype, superCtor.prototype); Object.setPrototypeOf(ctor, superCtor); ctor.super_ = superCtor; },
    deprecate(fn, msg, code) {
      let warned = false;
      return function (...args) { if (!warned) { warned = true; printLine(`(node:4242) ${code ? `[${code}] ` : ''}DeprecationWarning: ${msg}`); } return fn.apply(this, args); };
    },
    types: {
      isPromise: (v) => v instanceof Promise, isDate: (v) => v instanceof Date, isRegExp: (v) => v instanceof RegExp,
      isMap: (v) => v instanceof Map, isSet: (v) => v instanceof Set, isNativeError: (v) => v instanceof Error,
      isAsyncFunction: (v) => typeof v === 'function' && v.constructor && v.constructor.name === 'AsyncFunction',
      isTypedArray, isUint8Array: (v) => v instanceof Uint8Array,
    },
    TextEncoder, TextDecoder,
    parseArgs(config = {}) {
      const args = config.args || [];
      const options = config.options || {};
      const values = Object.create(null), positionals = [];
      for (const [name, o] of Object.entries(options)) if (o.default !== undefined) values[name] = o.default;
      for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        let name, inline;
        if (arg.startsWith('--')) { [name, inline] = arg.slice(2).split(/=(.*)/s); }
        else if (arg.startsWith('-') && arg.length > 1) { const short = arg[1]; name = Object.keys(options).find(k => options[k].short === short); if (arg.length > 2) inline = arg.slice(2); }
        else { if (config.allowPositionals === false) { const e = new TypeError(`Unexpected argument '${arg}'.`); e.code = 'ERR_PARSE_ARGS_UNEXPECTED_POSITIONAL'; throw e; } positionals.push(arg); continue; }
        const o = options[name];
        if (!o) { const e = new TypeError(`Unknown option '${arg}'`); e.code = 'ERR_PARSE_ARGS_UNKNOWN_OPTION'; throw e; }
        let v = true;
        if (o.type === 'string') v = inline !== undefined ? inline : args[++i];
        if (o.multiple) (values[name] = Array.isArray(values[name]) && values[name] !== o.default ? values[name] : []).push(v);
        else values[name] = v;
      }
      return { values, positionals };
    },
  };
  util.promisify.custom = kCustomPromisify;
  setTimeoutN[kCustomPromisify] = (ms, value) => new Promise(r => setTimeoutN(r, ms, value));
  setImmediateN[kCustomPromisify] = (value) => new Promise(r => setImmediateN(r, value));

  // ---------------------------------------------------------------- assert
  class AssertionError extends Error {
    constructor(options) {
      super(options.message);
      this.name = 'AssertionError';
      this.code = 'ERR_ASSERTION';
      this.actual = options.actual; this.expected = options.expected; this.operator = options.operator;
      this.generatedMessage = !options.userMessage;
    }
  }
  const failWith = (message, defaultMsg, actual, expected, operator) => {
    if (message instanceof Error) throw message;
    throw new AssertionError({ message: message ?? defaultMsg, userMessage: message !== undefined, actual, expected, operator });
  };
  function matchesExpected(err, expected) {
    if (expected === undefined) return true;
    if (typeof expected === 'function') {
      if (expected.prototype !== undefined && err instanceof expected) return true;
      if (Error.isPrototypeOf(expected) || expected === Error) return false;
      return expected.call({}, err) === true;
    }
    if (expected instanceof RegExp) return expected.test(String(err));
    if (typeof expected === 'object') {
      return Object.keys(expected).every(k => (expected[k] instanceof RegExp && typeof err[k] === 'string') ? expected[k].test(err[k]) : isDeepStrictEqual(err[k], expected[k]));
    }
    return false;
  }
  function makeAssert(strict) {
    const assert = (v, m) => assert.ok(v, m);
    Object.assign(assert, {
      AssertionError,
      ok: (v, m) => { if (!v) failWith(m, 'The expression evaluated to a falsy value:\n\n  assert.ok(' + inspect(v) + ')\n', v, true, '=='); },
      strictEqual: (a, b, m) => {
        if (Object.is(a, b)) return;
        const diff = `${inspect(a)} !== ${inspect(b)}\n`;
        failWith(typeof m === 'string' ? `${m}\n\n${diff}` : m, `Expected values to be strictly equal:\n\n${diff}`, a, b, 'strictEqual');
      },
      notStrictEqual: (a, b, m) => { if (Object.is(a, b)) failWith(m, `Expected "actual" to be strictly unequal to: ${inspect(b)}`, a, b, 'notStrictEqual'); },
      deepStrictEqual: (a, b, m) => { if (!isDeepStrictEqual(a, b)) failWith(m, 'Expected values to be strictly deep-equal', a, b, 'deepStrictEqual'); },
      notDeepStrictEqual: (a, b, m) => { if (isDeepStrictEqual(a, b)) failWith(m, 'Expected "actual" not to be strictly deep-equal to "expected"', a, b, 'notDeepStrictEqual'); },
      equal: (a, b, m) => { if (!(a == b || (a !== a && b !== b))) failWith(m, `${inspect(a)} == ${inspect(b)}`, a, b, '=='); },
      notEqual: (a, b, m) => { if (a == b) failWith(m, `${inspect(a)} != ${inspect(b)}`, a, b, '!='); },
      deepEqual: (a, b, m) => { if (JSON.stringify(a) != JSON.stringify(b)) failWith(m, 'Expected values to be loosely deep-equal', a, b, 'deepEqual'); },
      throws: (fn, expected, m) => {
        if (typeof expected === 'string') { m = expected; expected = undefined; }
        try { fn(); } catch (err) { if (!matchesExpected(err, expected)) throw err; return; }
        failWith(m, 'Missing expected exception.', undefined, expected, 'throws');
      },
      doesNotThrow: (fn, m) => { try { fn(); } catch (err) { failWith(typeof m === 'string' ? m : undefined, `Got unwanted exception.\nActual message: "${err.message}"`, err, undefined, 'doesNotThrow'); } },
      rejects: async (p, expected, m) => {
        if (typeof expected === 'string') { m = expected; expected = undefined; }
        try { await (typeof p === 'function' ? p() : p); } catch (err) { if (!matchesExpected(err, expected)) throw err; return; }
        failWith(m, 'Missing expected rejection.', undefined, expected, 'rejects');
      },
      doesNotReject: async (p, m) => { try { await (typeof p === 'function' ? p() : p); } catch (err) { failWith(m, `Got unwanted rejection.\nActual message: "${err.message}"`, err, undefined, 'doesNotReject'); } },
      match: (s, re, m) => { if (!re.test(s)) failWith(m, `The input did not match the regular expression ${re}. Input:\n\n${inspect(s)}\n`, s, re, 'match'); },
      doesNotMatch: (s, re, m) => { if (re.test(s)) failWith(m, `The input was expected to not match the regular expression ${re}. Input:\n\n${inspect(s)}\n`, s, re, 'doesNotMatch'); },
      fail: (m = 'Failed') => failWith(m, 'Failed', undefined, undefined, 'fail'),
      ifError: (v) => { if (v !== null && v !== undefined) throw v; },
    });
    if (strict) { assert.equal = assert.strictEqual; assert.notEqual = assert.notStrictEqual; assert.deepEqual = assert.deepStrictEqual; }
    return assert;
  }
  const assertModule = makeAssert(false);
  assertModule.strict = makeAssert(true);
  assertModule.strict.strict = assertModule.strict;

  // ---------------------------------------------------------------- crypto (hashes in plain JavaScript)
  function sha256(bytes) {
    const K = new Uint32Array([0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
    const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
    const padded = pad(bytes, false);
    const W = new Uint32Array(64);
    const r = (x, n) => (x >>> n) | (x << (32 - n));
    for (let off = 0; off < padded.length; off += 64) {
      for (let i = 0; i < 16; i++) W[i] = (padded[off + i * 4] << 24) | (padded[off + i * 4 + 1] << 16) | (padded[off + i * 4 + 2] << 8) | padded[off + i * 4 + 3];
      for (let i = 16; i < 64; i++) {
        const s0 = r(W[i - 15], 7) ^ r(W[i - 15], 18) ^ (W[i - 15] >>> 3);
        const s1 = r(W[i - 2], 17) ^ r(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) >>> 0;
        const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
    }
    return words(H, false);
  }
  function sha1(bytes) {
    const H = new Uint32Array([0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0]);
    const padded = pad(bytes, false);
    const W = new Uint32Array(80);
    const rl = (x, n) => (x << n) | (x >>> (32 - n));
    for (let off = 0; off < padded.length; off += 64) {
      for (let i = 0; i < 16; i++) W[i] = (padded[off + i * 4] << 24) | (padded[off + i * 4 + 1] << 16) | (padded[off + i * 4 + 2] << 8) | padded[off + i * 4 + 3];
      for (let i = 16; i < 80; i++) W[i] = rl(W[i - 3] ^ W[i - 8] ^ W[i - 14] ^ W[i - 16], 1);
      let [a, b, c, d, e] = H;
      for (let i = 0; i < 80; i++) {
        const [f, k] = i < 20 ? [(b & c) | (~b & d), 0x5a827999] : i < 40 ? [b ^ c ^ d, 0x6ed9eba1] : i < 60 ? [(b & c) | (b & d) | (c & d), 0x8f1bbcdc] : [b ^ c ^ d, 0xca62c1d6];
        const t = (rl(a, 5) + f + e + k + W[i]) >>> 0;
        e = d; d = c; c = rl(b, 30) >>> 0; b = a; a = t;
      }
      H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e;
    }
    return words(H, false);
  }
  function md5(bytes) {
    const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
    const K = new Uint32Array(64).map((_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32));
    const H = new Uint32Array([0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476]);
    const padded = pad(bytes, true);
    const M = new Uint32Array(16);
    const rl = (x, n) => (x << n) | (x >>> (32 - n));
    for (let off = 0; off < padded.length; off += 64) {
      for (let i = 0; i < 16; i++) M[i] = padded[off + i * 4] | (padded[off + i * 4 + 1] << 8) | (padded[off + i * 4 + 2] << 16) | (padded[off + i * 4 + 3] << 24);
      let [a, b, c, d] = H;
      for (let i = 0; i < 64; i++) {
        let f, g;
        if (i < 16) { f = (b & c) | (~b & d); g = i; }
        else if (i < 32) { f = (d & b) | (~d & c); g = (5 * i + 1) % 16; }
        else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16; }
        else { f = c ^ (b | ~d); g = (7 * i) % 16; }
        const tmp = d; d = c; c = b;
        b = (b + rl((a + f + K[i] + M[g]) >>> 0, S[(i >> 4) * 4 + (i % 4)])) >>> 0;
        a = tmp;
      }
      H[0] += a; H[1] += b; H[2] += c; H[3] += d;
    }
    return words(H, true);
  }
  function pad(bytes, littleEndian) {
    const len = bytes.length;
    const total = Math.ceil((len + 9) / 64) * 64;
    const p = new Uint8Array(total);
    p.set(bytes); p[len] = 0x80;
    const bits = len * 8;
    const dv = new DataView(p.buffer);
    if (littleEndian) { dv.setUint32(total - 8, bits >>> 0, true); dv.setUint32(total - 4, Math.floor(bits / 2 ** 32), true); }
    else { dv.setUint32(total - 8, Math.floor(bits / 2 ** 32), false); dv.setUint32(total - 4, bits >>> 0, false); }
    return p;
  }
  function words(H, littleEndian) {
    const out = new Uint8Array(H.length * 4); const dv = new DataView(out.buffer);
    H.forEach((w, i) => dv.setUint32(i * 4, w, littleEndian));
    return out;
  }
  const HASHES = { sha256: [sha256, 64], sha1: [sha1, 64], md5: [md5, 64] };
  function getHash(alg) {
    const h = HASHES[String(alg).toLowerCase().replace('-', '')];
    if (!h) throw new Error(`Digest method not supported in the in-browser editor: ${alg} (use sha256, sha1 or md5)`);
    return h;
  }
  class Hash {
    constructor(alg, key) { this._h = getHash(alg); this._chunks = []; this._key = key; }
    update(data, encoding) { this._chunks.push(toBytes(data, encoding)); return this; }
    digest(encoding) {
      const [fn, block] = this._h;
      let data = Buffer.concat(this._chunks.map(c => Buffer.from(c)));
      let result;
      if (this._key !== undefined) {
        let key = Buffer.from(toBytes(this._key, 'utf8'));
        if (key.length > block) key = Buffer.from(fn(key));
        const k = Buffer.alloc(block); k.set(key);
        const ipad = Buffer.from(k.map(b => b ^ 0x36)), opad = Buffer.from(k.map(b => b ^ 0x5c));
        result = fn(Buffer.concat([opad, Buffer.from(fn(Buffer.concat([ipad, data])))]));
      } else result = fn(data);
      const buf = Buffer.from(result);
      return encoding ? buf.toString(encoding) : buf;
    }
  }
  const cryptoModule = {
    createHash: (alg) => new Hash(alg),
    createHmac: (alg, key) => new Hash(alg, key),
    randomBytes: (n, cb) => { const b = Buffer.alloc(n); crypto.getRandomValues(b); if (cb) { queueIO(() => cb(null, b)); return undefined; } return b; },
    randomUUID: () => crypto.randomUUID(),
    randomInt: (min, max) => { if (max === undefined) { max = min; min = 0; } return min + Math.floor(Math.random() * (max - min)); },
    timingSafeEqual: (a, b) => {
      if (a.length !== b.length) { const e = new RangeError('Input buffers must have the same byte length'); e.code = 'ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH'; throw e; }
      let diff = 0; for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i]; return diff === 0;
    },
    getHashes: () => Object.keys(HASHES),
    webcrypto: crypto,
    scryptSync: () => { throw unsupported('crypto.scrypt'); },
    scrypt: () => { throw unsupported('crypto.scrypt'); },
    pbkdf2Sync: () => { throw unsupported('crypto.pbkdf2'); },
  };

  // ---------------------------------------------------------------- other modules
  const osModule = {
    EOL: '\n', platform: () => 'linux', type: () => 'Linux', arch: () => 'x64', release: () => '6.0.0',
    hostname: () => 'sandbox', homedir: () => '/home/user', tmpdir: () => '/tmp', uptime: () => 3600,
    cpus: () => Array.from({ length: 4 }, () => ({ model: 'Virtual CPU', speed: 2400, times: { user: 0, nice: 0, sys: 0, idle: 0, irq: 0 } })),
    availableParallelism: () => 4, totalmem: () => 8 * 1024 ** 3, freemem: () => 4 * 1024 ** 3,
    userInfo: () => ({ uid: 1000, gid: 1000, username: 'user', homedir: '/home/user', shell: '/bin/bash' }),
    loadavg: () => [0, 0, 0], networkInterfaces: () => ({}),
  };
  const urlModule = {
    URL, URLSearchParams,
    fileURLToPath: (u) => decodeURIComponent((typeof u === 'string' ? new URL(u) : u).pathname),
    pathToFileURL: (p) => new URL('file://' + encodeURI(path.resolve(p))),
    parse: (s) => { const u = new URL(s); return { protocol: u.protocol, host: u.host, hostname: u.hostname, port: u.port || null, pathname: u.pathname, search: u.search || null, query: u.search ? u.search.slice(1) : null, hash: u.hash || null, href: u.href }; },
  };
  const abortError = (signal) => {
    const e = new Error('The operation was aborted', signal && signal.reason !== undefined ? { cause: signal.reason } : undefined);
    e.name = 'AbortError'; e.code = 'ABORT_ERR';
    return e;
  };
  const timersPromises = {
    setTimeout: (ms, value, options = {}) => new Promise((resolve, reject) => {
      const { signal } = options;
      if (signal && signal.aborted) { reject(abortError(signal)); return; }
      const t = setTimeoutN(() => resolve(value), ms);
      if (options.ref === false) t.unref();
      if (signal) signal.addEventListener('abort', () => { clearTimer(t); reject(abortError(signal)); }, { once: true });
    }),
    setImmediate: (value) => new Promise(r => setImmediateN(r, value)),
    setInterval: (ms, value) => {
      const queue = [], waiters = [];
      let timer = null;
      const ensure = () => { if (!timer) timer = setIntervalN(() => { const w = waiters.shift(); if (w) w({ value, done: false }); else queue.push(value); }, ms); };
      return {
        [Symbol.asyncIterator]() { return this; },
        next() { ensure(); return queue.length ? Promise.resolve({ value: queue.shift(), done: false }) : new Promise(r => waiters.push(r)); },
        return() { clearTimer(timer); return Promise.resolve({ value: undefined, done: true }); },
      };
    },
    scheduler: { wait: (ms) => new Promise(r => setTimeoutN(r, ms)) },
  };
  const timersModule = { setTimeout: setTimeoutN, clearTimeout: clearTimer, setInterval: setIntervalN, clearInterval: clearTimer, setImmediate: setImmediateN, clearImmediate: clearImmediateN };
  const querystring = {
    parse: (s) => { const o = Object.create(null); for (const [k, v] of new URLSearchParams(s)) { if (k in o) o[k] = [].concat(o[k], v); else o[k] = v; } return o; },
    stringify: (o) => new URLSearchParams(Object.entries(o).flatMap(([k, v]) => Array.isArray(v) ? v.map(x => [k, x]) : [[k, v]])).toString(),
  };
  const stringDecoder = { StringDecoder: class StringDecoder { constructor() { this._d = new TextDecoder(); } write(b) { return this._d.decode(b, { stream: true }); } end(b) { return (b ? this._d.decode(b, { stream: true }) : '') + this._d.decode(); } } };

  function unsupported(what) {
    const e = new Error(`${what} is not available in the in-browser editor. Run this example with Node.js on your computer.`);
    e.code = 'ERR_NOT_AVAILABLE_IN_EDITOR';
    return e;
  }
  const builtins = {
    events: eventsModule, path, fs: fsModule, 'fs/promises': fsPromises, util, buffer: { Buffer, constants: { MAX_LENGTH: 2 ** 32 } },
    assert: assertModule, 'assert/strict': assertModule.strict, crypto: cryptoModule, os: osModule, url: urlModule,
    timers: timersModule, 'timers/promises': timersPromises, querystring, string_decoder: stringDecoder,
    process: processObj, 'path/posix': path,
    perf_hooks: { performance, PerformanceObserver: class { observe() {} disconnect() {} } },
  };
  const unavailable = ['http', 'https', 'http2', 'net', 'tls', 'dgram', 'dns', 'child_process', 'cluster', 'worker_threads',
    'stream', 'stream/promises', 'readline', 'readline/promises', 'zlib', 'vm', 'v8', 'async_hooks', 'inspector', 'repl', 'tty', 'module', 'test', 'sqlite'];

  // ---------------------------------------------------------------- modules
  const moduleCache = new Map();
  function makeRequire(fromDir) {
    const req = (id) => {
      if (typeof id !== 'string') throw new TypeError('The "id" argument must be of type string');
      const bare = id.startsWith('node:') ? id.slice(5) : id;
      if (Object.prototype.hasOwnProperty.call(builtins, bare)) return builtins[bare];
      if (unavailable.includes(bare)) throw unsupported(`The "${bare}" module`);
      if (id.startsWith('./') || id.startsWith('../') || id.startsWith('/')) {
        const base = path.resolve(fromDir, id);
        const found = [base, base + '.js', base + '.cjs', base + '.json', base + '/index.js'].find(p => files.has(p));
        if (found) return loadModule(found);
      }
      const e = new Error(`Cannot find module '${id}'`);
      e.code = 'MODULE_NOT_FOUND';
      if (!id.startsWith('.') && !id.startsWith('/')) e.message += ' (npm packages are not available in the in-browser editor)';
      throw e;
    };
    req.resolve = (id) => { const b = path.resolve(fromDir, id); return [b, b + '.js', b + '.json', b + '/index.js'].find(p => files.has(p)) || id; };
    req.cache = {};
    return req;
  }
  function loadModule(filename) {
    if (moduleCache.has(filename)) return moduleCache.get(filename).exports;
    const source = Buffer.from(files.get(filename).data).toString();
    const module = { id: filename, filename, exports: {}, loaded: false, path: path.dirname(filename) };
    moduleCache.set(filename, module);
    if (filename.endsWith('.json')) { module.exports = JSON.parse(source); module.loaded = true; return module.exports; }
    const req = makeRequire(path.dirname(filename));
    req.main = mainModule;
    const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', 'console', 'process', 'Buffer', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'setImmediate', 'clearImmediate', 'global', 'globalThis', source);
    fn.call(module.exports, module.exports, req, module, filename, path.dirname(filename), consoleObj, processObj, Buffer, setTimeoutN, clearTimer, setIntervalN, clearTimer, setImmediateN, clearImmediateN, globalObj, globalObj);
    module.loaded = true;
    return module.exports;
  }
  const mainModule = { id: '.', filename: '/app/index.js', exports: {}, loaded: false, path: '/app' };
  const globalObj = new Proxy(self, {
    get: (t, k) => (k === 'process' ? processObj : k === 'Buffer' ? Buffer : k === 'console' ? consoleObj : k === 'global' || k === 'globalThis' ? globalObj
      : k === 'setTimeout' ? setTimeoutN : k === 'setInterval' ? setIntervalN : k === 'setImmediate' ? setImmediateN
        : k === 'clearTimeout' || k === 'clearInterval' ? clearTimer : k === 'clearImmediate' ? clearImmediateN : Reflect.get(t, k)),
  });

  /** Turns ES module syntax into code that runs in an async function (imports become requires). */
  function esmToScript(code) {
    const names = (spec) => spec.split(',').map(s => s.trim()).filter(Boolean).map(s => s.replace(/\s+as\s+/, ': ')).join(', ');
    return code
      .replace(/^\s*import\s+([\w$]+)\s*,\s*\{([^}]*)\}\s*from\s*(['"][^'"]+['"])\s*;?/gm, (_, d, n, m) => `const ${d} = __default(require(${m})); const { ${names(n)} } = require(${m});`)
      .replace(/^\s*import\s+([\w$]+)\s*,\s*\*\s*as\s+([\w$]+)\s*from\s*(['"][^'"]+['"])\s*;?/gm, (_, d, ns, m) => `const ${d} = __default(require(${m})); const ${ns} = require(${m});`)
      .replace(/^\s*import\s+\*\s*as\s+([\w$]+)\s+from\s*(['"][^'"]+['"])\s*;?/gm, (_, ns, m) => `const ${ns} = require(${m});`)
      .replace(/^\s*import\s*\{([^}]*)\}\s*from\s*(['"][^'"]+['"])\s*;?/gm, (_, n, m) => `const { ${names(n)} } = require(${m});`)
      .replace(/^\s*import\s+([\w$]+)\s+from\s*(['"][^'"]+['"])\s*;?/gm, (_, d, m) => `const ${d} = __default(require(${m}));`)
      .replace(/^\s*import\s*(['"][^'"]+['"])\s*;?/gm, (_, m) => `require(${m});`)
      .replace(/^\s*export\s+default\s+/gm, '')
      .replace(/^\s*export\s+(?=(async\s+)?(function|class|const|let|var)\b)/gm, '')
      .replace(/^\s*export\s*\{[^}]*\}\s*;?/gm, '')
      .replace(/import\.meta\.url/g, "'file:///app/index.mjs'")
      .replace(/import\.meta\.dirname/g, "'/app'")
      .replace(/import\.meta\.filename/g, "'/app/index.mjs'");
  }
  const isEsm = (code) => /^\s*(import\s+[\w${*'"]|export\s)/m.test(code) || /\bimport\.meta\b/.test(code);

  async function runMain(code, test) {
    const esm = isEsm(code);
    const params = ['console', 'process', 'Buffer', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'setImmediate', 'clearImmediate', 'global', 'globalThis', 'require', '__default'];
    const values = [consoleObj, processObj, Buffer, setTimeoutN, clearTimer, setIntervalN, clearTimer, setImmediateN, clearImmediateN, globalObj, globalObj];
    const req = makeRequire('/app');
    req.main = mainModule;
    const __default = (m) => m;
    let outcome;
    if (test) {
      const { fnName, args } = test;
      if (!/^[a-zA-Z_$][\w$]*$/.test(fnName)) throw new Error('Invalid practice function name.');
      const body = esm ? esmToScript(code) : code;
      const fn = new Function(...params, 'exports', 'module', '__filename', '__dirname', '__practiceArgs',
        `return (async () => {
${body}
;
if (typeof ${fnName} !== 'function') throw new Error('Keep the function name from the starter.');
return ${fnName}(...__practiceArgs);
})();`);
      fn.call(mainModule.exports, ...values, req, __default, mainModule.exports, mainModule,
        '/app/index.js', '/app', structuredClone(args)).then(
        value => { outcome = { value }; },
        error => { outcome = { error }; },
      );
    } else if (esm) {
      const fn = new Function(...params, `return (async () => {\n${esmToScript(code)}\n})();`);
      fn(...values, req, __default).catch(handleUncaught);
    } else {
      const fn = new Function(...params, 'exports', 'module', '__filename', '__dirname', code);
      try { fn.call(mainModule.exports, ...values, req, __default, mainModule.exports, mainModule, '/app/index.js', '/app'); }
      catch (err) { handleUncaught(err); }
    }
    await loop();
    if (!exited || processObj.exitCode !== undefined) {
      if (!exited) { exited = true; runGuarded(() => processObj.emit('exit', processObj.exitCode ?? 0)); }
    }
    return outcome;
  }

  return {
    async run(code, test) {
      const onRejection = e => { e.preventDefault?.(); handleUncaught(e.reason); };
      self.addEventListener?.('unhandledrejection', onRejection);
      try {
        const outcome = await runMain(code, test);
        return { out, uncaught, outcome };
      } finally {
        self.removeEventListener?.('unhandledrejection', onRejection);
      }
    },
    equal: isDeepStrictEqual,
    inspect,
  };
}

self.onmessage = async (e) => {
  const { code, mode, fnName, tests } = e.data;
  const errorText = (error, runtime) => error instanceof Error
    ? `${error.name}: ${error.message}${error.code ? ` (code: ${error.code})` : ''}`
    : `Uncaught ${runtime.inspect(error)}`;
  try {
    if (mode === 'test') {
      const results = [], logs = [];
      for (const { label, args, expected } of tests) {
        const rt = createRuntime();
        const { out, uncaught, outcome } = await rt.run(code, { fnName, args });
        if (out) logs.push(label + ':\n' + out.replace(/\n$/, ''));
        if (uncaught || !outcome || Object.hasOwn(outcome, 'error')) {
          const error = uncaught || outcome
            ? errorText(uncaught ?? outcome.error, rt)
            : 'The function did not finish. Make sure it returns or resolves.';
          results.push({ label, pass: false, expected, error });
          continue;
        }
        const pass = rt.equal(structuredClone(outcome.value), structuredClone(expected));
        let got;
        try { got = JSON.parse(JSON.stringify(outcome.value)); }
        catch (_) { got = rt.inspect(outcome.value); }
        results.push({ label, pass, got, expected });
      }
      self.postMessage({ ok: true, results, output: logs.join('\n\n') });
      return;
    }
    const rt = createRuntime();
    const { out, uncaught } = await rt.run(code);
    if (uncaught) {
      self.postMessage({ ok: false, output: out.replace(/\n$/, ''), error: errorText(uncaught, rt) });
      return;
    }
    self.postMessage({ ok: true, output: out.replace(/\n$/, '') });
  } catch (err) {
    self.postMessage({ ok: false, output: '', error: String(err && err.message || err) });
  }
};
