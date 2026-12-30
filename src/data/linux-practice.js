// Evaluate the supported commands against fresh, in-memory files for each check.
(() => {
  const lines = text => text ? text.replace(/\n$/, '').split('\n') : [];
  const outputLines = rows => rows.length ? rows.join('\n') + '\n' : '';

  function tokenize(line) {
    const pattern = /[ \t]*(?:"([^"$\x60\\]*)"|'([^']*)'|(>>|[|<>])|([^\s"'|<>;&$\x60\\*?(){}]+))/y;
    const tokens = [];
    let end = 0;
    while (end < line.length) {
      const token = pattern.exec(line);
      if (!token) throw new Error('Use plain or quoted arguments, pipes, and file redirection.');
      const [, doubleQuoted, singleQuoted, operator, word] = token;
      tokens.push({ value: doubleQuoted ?? singleQuoted ?? operator ?? word, operator });
      end = pattern.lastIndex;
      if (!operator && end < line.length && !/[ \t|<>]/.test(line[end])) {
        throw new Error('Separate arguments with spaces.');
      }
    }
    return tokens;
  }

  function runCommand([command, ...args], input, read) {
    const from = paths => paths.length ? paths.map(read).join('') : input;
    switch (command) {
      case 'cat':
        return from(args);
      case 'grep': {
        const flags = new Set();
        while (/^-[Fn]+$/.test(args[0])) {
          for (const flag of args.shift().slice(1)) flags.add(flag);
        }
        if (!args.length || !flags.has('F') && !flags.has('n')) break;
        const [search, ...paths] = args;
        // The simulated exercises use literal markers, even when the learner omits -F.
        if (!flags.has('F') && /[^\w -]/.test(search)) break;
        return outputLines(lines(from(paths)).flatMap((line, i) =>
          line.includes(search) ? [flags.has('n') ? (i + 1) + ':' + line : line] : []));
      }
      case 'head':
      case 'tail': {
        if (args[0] !== '-n' || !/^\d+$/.test(args[1]) || args.length > 3) break;
        const count = Number(args[1]);
        const rows = lines(from(args.slice(2)));
        return outputLines(command === 'head' ? rows.slice(0, count) : rows.slice(Math.max(0, rows.length - count)));
      }
      case 'sort': {
        let numeric = false, reverse = false;
        while (/^-[nr]+$/.test(args[0])) {
          const flag = args.shift();
          numeric ||= flag.includes('n');
          reverse ||= flag.includes('r');
        }
        if (args.length > 1) break;
        const rows = lines(from(args)).sort();
        if (numeric) rows.sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0));
        if (reverse) rows.reverse();
        return outputLines(rows);
      }
      case 'uniq': {
        const counts = args[0] === '-c';
        if (counts) args.shift();
        if (args.length > 1) break;
        const groups = [];
        for (const line of lines(from(args))) {
          const last = groups.at(-1);
          if (last?.line === line) last.count++;
          else groups.push({ line, count: 1 });
        }
        return outputLines(groups.map(({ line, count }) => counts ? String(count).padStart(7) + ' ' + line : line));
      }
      case 'wc': {
        if (args[0] !== '-l' || args.length > 2) break;
        const count = from(args.slice(1)).split('\n').length - 1;
        return count + (args.length === 2 ? ' ' + args[1] : '') + '\n';
      }
      case 'cut': {
        if (args[0] !== '-d' || args[1]?.length !== 1 || args[2] !== '-f' ||
            !/^[1-9]\d*$/.test(args[3]) || args.length > 5) break;
        const delimiter = args[1];
        const field = Number(args[3]) - 1;
        return outputLines(lines(from(args.slice(4))).map(line =>
          line.includes(delimiter) ? (line.split(delimiter)[field] ?? '') : line));
      }
      default:
        throw new Error('Supported commands are cat, grep, head, tail, sort, uniq, wc and cut.');
    }
    throw new Error('Check the options and arguments for ' + command + '.');
  }

  function simulate(code, fixture) {
    if (code.length > 4000) throw new Error('Use up to 4,000 characters for these short exercises.');
    const files = new Map(Object.entries(fixture));
    const read = path => {
      if (!files.has(path)) throw new Error('File not found: ' + path);
      return files.get(path);
    };
    let stdout = '';
    for (const rawLine of code.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const stages = [[]];
      for (const token of tokenize(line)) {
        if (token.operator === '|') stages.push([]);
        else stages.at(-1).push(token);
      }
      let input = '';
      for (const [index, stage] of stages.entries()) {
        const redirect = stage.findIndex(token => token.operator);
        const command = redirect < 0 ? stage : stage.slice(0, redirect);
        if (!command.length) throw new Error('Enter a command on each side of the pipe.');
        if (redirect < 0) {
          input = runCommand(command.map(token => token.value), input, read);
          continue;
        }
        const [operator, file] = stage.slice(redirect);
        if (!file || file.operator || stage.length !== redirect + 2) {
          throw new Error('Put one filename after the redirection operator.');
        }
        if (operator.value === '<') {
          if (index !== 0) throw new Error('Read from a file in the first command of a pipeline.');
          input = runCommand(command.map(token => token.value), read(file.value), read);
        } else {
          if (index !== stages.length - 1) throw new Error('Write to a file at the end of a pipeline.');
          if (operator.value === '>') files.set(file.value, '');
          const result = (files.get(file.value) ?? '') + runCommand(command.map(token => token.value), input, read);
          if (result.length > 16000) throw new Error('Keep each practice file under 16,000 characters.');
          files.set(file.value, result);
          input = '';
        }
      }
      stdout += input;
    }
    return { stdout, files: Object.fromEntries(files) };
  }

  function grade(code, problem) {
    try {
      const results = problem.tests.map(({ label, files, stdout, written }) => {
        const result = simulate(code, files);
        const expected = written ? { stdout, files: { ...files, ...written } } : stdout;
        const got = written ? result : result.stdout;
        const pass = result.stdout === stdout && (!written ||
          (Object.keys(result.files).length === Object.keys(expected.files).length &&
            Object.entries(expected.files).every(([name, content]) => result.files[name] === content)));
        return { label, pass, expected, got };
      });
      return { ok: true, results };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }

  const sample = (label, files, stdout, written) => ({ label, files, stdout, written });

  function exercise(id, title, difficulty, tags, description, hint, starter, solution, tests) {
    const fixture = Object.entries(tests[0].files).map(([name, content]) => name + '\n' + content.trimEnd()).join('\n\n');
    return {
      id: 'linux-' + id, title, difficulty, tags, description, hint, fixture, tests,
      starter: { linux: starter }, solution: { linux: solution },
    };
  }

  const problems = [
    exercise('filter-warnings', 'Find warning lines', 'Easy', ['grep', 'Logs'],
      '<p>Print only the lines in <code>app.log</code> containing the literal marker <code>[WARN]</code>. Keep their original order.</p>',
      'Use grep -F and quote the marker so the brackets are treated literally.',
      'cat app.log', "grep -F '[WARN]' app.log", [
        sample('Keeps only lines with the literal marker', { 'app.log': '[INFO] Ready\n[WARN] Retry\nWARN counter reset\n[WARN] Slow query\n' }, '[WARN] Retry\n[WARN] Slow query\n'),
        sample('Prints nothing when the marker is absent', { 'app.log': '[INFO] Ready\nWARN counter reset\n' }, ''),
      ]),
    exercise('recent-deploys', 'Read the newest deployments', 'Easy', ['tail', 'Logs'],
      '<p>Print the last two lines of <code>deploy.log</code>. If the file has fewer than two lines, print all of them.</p>',
      'Use tail with -n to choose how many lines to print.',
      'head -n 2 deploy.log', 'tail -n 2 deploy.log', [
        sample('Selects the last two entries', { 'deploy.log': '09:00 build\n09:05 staging\n09:12 production\n09:17 health check\n' }, '09:12 production\n09:17 health check\n'),
        sample('Keeps the only entry in a short file', { 'deploy.log': '11:00 build\n' }, '11:00 build\n'),
      ]),
    exercise('unique-contributors', 'List unique contributors', 'Easy', ['sort', 'uniq', 'Pipes'],
      '<p>Print the names in <code>contributors.txt</code> in alphabetical order, with each name appearing once.</p>',
      'Sort the file before piping it to uniq, which removes adjacent duplicates.',
      'uniq contributors.txt', 'sort contributors.txt | uniq', [
        sample('Combines duplicates that appear on separate lines', { 'contributors.txt': 'Mina\nAli\nMina\nBo\nAli\n' }, 'Ali\nBo\nMina\n'),
        sample('Sorts a list with no duplicates', { 'contributors.txt': 'Zoe\nKai\n' }, 'Kai\nZoe\n'),
      ]),
    exercise('count-errors', 'Count matching log lines', 'Medium', ['grep', 'wc', 'Pipes'],
      '<p>Print just the number of lines in <code>worker.log</code> that contain <code>ERROR</code>. Count each matching line once, even if it contains the marker twice.</p>',
      'Pipe the matching lines from grep -F into wc -l.',
      'wc -l < worker.log', "grep -F 'ERROR' worker.log | wc -l", [
        sample('Counts lines containing the marker', { 'worker.log': 'INFO started\nERROR retry\nERROR repeated ERROR\nINFO stopped\n' }, '2\n'),
        sample('Prints zero when there are no matches', { 'worker.log': 'INFO started\nWARN slow\n' }, '0\n'),
      ]),
    exercise('extract-regions', 'Extract region names', 'Easy', ['cut', 'Text processing'],
      '<p>Print the second comma-separated field from each row in <code>regions.csv</code>. The file has no header or quoted fields. Keep the original order and any empty fields.</p>',
      'Set the delimiter with cut -d and select field 2 with -f.',
      'cat regions.csv', "cut -d ',' -f 2 regions.csv", [
        sample('Extracts the second field in order', { 'regions.csv': 'eu,Europe,7\nap,Asia Pacific,4\nna,North America,6\n' }, 'Europe\nAsia Pacific\nNorth America\n'),
        sample('Keeps a blank line for an empty second field', { 'regions.csv': 'na,North America,2\nxx,,0\neu,Europe,1\n' }, 'North America\n\nEurope\n'),
      ]),
    exercise('append-report', 'Append passing checks to a report', 'Medium', ['grep', 'Redirection'],
      '<p>Append lines containing <code>[PASS]</code> from <code>checks.log</code> to <code>report.txt</code>. Preserve the report’s existing contents and leave the source file untouched. Print nothing to the terminal.</p>',
      'Use grep -F for the literal marker and >> to append its output.',
      "grep -F '[PASS]' checks.log", "grep -F '[PASS]' checks.log >> report.txt", [
        sample('Preserves the header and appends only passing checks',
          { 'checks.log': '[PASS] Unit\n[FAIL] Lint\n[PASS] Smoke\n', 'report.txt': 'Build 21\n' },
          '', { 'report.txt': 'Build 21\n[PASS] Unit\n[PASS] Smoke\n' }),
        sample('Leaves the report untouched when no checks pass',
          { 'checks.log': '[FAIL] Unit\n', 'report.txt': 'Build 22\n' },
          '', { 'report.txt': 'Build 22\n' }),
      ]),
  ];

  window.LinuxPractice = { problems, grade };
})();
