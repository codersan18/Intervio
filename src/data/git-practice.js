// A small repository simulator for the commands taught by these exercises.
(() => {
  const tracked = { 'README.md': 'Old setup', 'notes.txt': 'Original notes' };
  const edited = { 'README.md': 'New setup', 'notes.txt': 'Local notes' };
  const same = (a, b) => a.size === b.size && [...a].every(([key, value]) => b.get(key) === value);
  const map = object => new Map(Object.entries(object));

  function simulate(code, fixture) {
    let head = map(tracked);
    let index = map({ ...tracked, ...fixture.staged });
    const worktree = map(fixture.worktree);
    const branches = new Map([['main', 0]]);
    const tags = new Map();
    let branch = 'main';
    let commits = 0;
    let message;

    function apply(line) {
      const tokens = line.match(/"[^"]*"|'[^']*'|[^\s"']+|["']/g);
      if (tokens[0] !== 'git' || tokens.includes('"') || tokens.includes("'")) {
        throw new Error('Enter one supported git command per line.');
      }
      const [, command, ...args] = tokens.map(token => token.replace(/^(["'])(.*)\1$/, '$2'));
      if (command === 'status' && args.length === 0) return;
      if (command === 'add' || command === 'restore') {
        const staged = command === 'restore' && args[0] === '--staged';
        const paths = staged ? args.slice(1) : args;
        if (paths[0] === '--') paths.shift();
        const source = command === 'add' ? worktree : staged ? head : index;
        const target = command === 'add' ? index : staged ? index : worktree;
        const files = paths.length === 1 && (paths[0] === '.' || (command === 'add' && paths[0] === '-A'))
          ? [...source.keys()] : paths;
        if (!files.length || files.some(path => !source.has(path))) {
          throw new Error('Use the file paths shown in the practice repository.');
        }
        for (const path of files) target.set(path, source.get(path));
        return;
      }
      if (command === 'commit' && ['-m', '--message'].includes(args[0]) && args.length === 2 && args[1].trim()) {
        if (same(head, index)) throw new Error('Nothing is staged to commit.');
        head = new Map(index);
        message = args[1];
        branches.set(branch, ++commits);
        return;
      }
      const creates = (command === 'switch' && args[0] === '-c') || (command === 'checkout' && args[0] === '-b');
      if ((creates && args.length === 2) || (command === 'branch' && args.length === 1)) {
        const name = args.at(-1);
        if (!/^[a-zA-Z0-9][a-zA-Z0-9/-]*$/.test(name) || branches.has(name)) {
          throw new Error('Choose a valid new branch name.');
        }
        branches.set(name, branches.get(branch));
        if (creates) branch = name;
        return;
      }
      if ((command === 'switch' || command === 'checkout') && args.length === 1 && branches.has(args[0]) &&
          branches.get(branch) === branches.get(args[0])) {
        branch = args[0];
        return;
      }
      if (command === 'tag' && args.length === 1 && /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(args[0])) {
        if (tags.has(args[0])) throw new Error('That tag already exists.');
        tags.set(args[0], branches.get(branch));
        return;
      }
      throw new Error('This exercise supports status, add, restore, commit -m, branch creation, switching branches at the same commit, and lightweight tags.');
    }

    for (const entry of code.split(/\r?\n/)) {
      const line = entry.trim();
      if (line && !line.startsWith('#')) apply(line);
    }
    return { head, index, worktree, branches, tags, branch, commits, message };
  }

  const exercise = (id, title, difficulty, tags, description, hint, staged, worktree, solution, checks) => ({
    id: 'git-' + id, title, difficulty, tags, description: '<p>' + description + '</p>', hint, checks,
    repository: { staged, worktree },
    fixture: [
      'Current branch: main',
      ...Object.keys(worktree).map(path =>
        path + ' | HEAD: ' + tracked[path] + ' | index: ' + (staged[path] ?? tracked[path]) + ' | worktree: ' + worktree[path]),
    ].join('\n'),
    starter: { git: 'git status\n' },
    solution: { git: solution },
  });

  const problems = [
    exercise('stage-file', 'Stage just the setup guide', 'Easy', ['Index', 'Staging'],
      'Stage the change to <code>README.md</code>. Keep <code>notes.txt</code> unstaged and leave both working copies intact. Do not commit.',
      'Pass just README.md to git add.', {}, edited, 'git add README.md', [
        ['The README edit is staged', ({ index }) => index.get('README.md') === edited['README.md']],
        ['The notes edit stays unstaged and intact', ({ index, worktree }) =>
          index.get('notes.txt') === tracked['notes.txt'] && worktree.get('notes.txt') === edited['notes.txt']],
        ['No commit was made and the README remains intact', ({ commits, worktree }) =>
          commits === 0 && worktree.get('README.md') === edited['README.md']],
      ]),
    exercise('unstage-file', 'Unstage a file and keep its edit', 'Easy', ['Restore', 'Index'],
      'Unstage <code>notes.txt</code> while preserving its edit. Keep <code>README.md</code> staged. Do not commit.',
      'Use git restore --staged with a file path to change only the index.', edited, edited,
      'git restore --staged notes.txt', [
        ['The notes index entry matches HEAD', ({ index }) => index.get('notes.txt') === tracked['notes.txt']],
        ['Both working copies stay intact', ({ worktree }) => same(worktree, map(edited))],
        ['The README remains staged without a new commit', ({ index, commits }) =>
          commits === 0 && index.get('README.md') === edited['README.md']],
      ]),
    exercise('selective-commit', 'Commit one change and leave the other', 'Medium', ['Commits', 'Staging'],
      'Commit only the <code>README.md</code> edit on <code>main</code> with the message <code>Update setup guide</code>. Keep the notes edit in the working tree and unstaged.',
      'Stage README.md before committing. Quote the multi-word message.', {}, edited,
      'git add README.md\ngit commit -m "Update setup guide"', [
        ['Exactly one new commit on main has the requested message', ({ branches, commits, message }) =>
          commits === 1 && branches.get('main') === 1 && message === 'Update setup guide'],
        ['The commit includes the README edit and leaves the original notes', ({ head }) =>
          head.get('README.md') === edited['README.md'] && head.get('notes.txt') === tracked['notes.txt']],
        ['The other edit remains intact, and the index matches the commit', ({ worktree, head, index }) =>
          same(worktree, map(edited)) && same(head, index)],
      ]),
    exercise('feature-branch', 'Create and switch to a feature branch', 'Easy', ['Branches', 'Switch'],
      'Create a branch named <code>feature/catalog</code> from the current commit and switch to it. Preserve the uncommitted edits and leave <code>main</code> at its original commit.',
      'git switch -c can create and select a branch in one command.', {}, edited, 'git switch -c feature/catalog', [
        ['HEAD selects feature/catalog', ({ branch }) => branch === 'feature/catalog'],
        ['Both branches point at the original commit', ({ branches }) =>
          branches.get('main') === 0 && branches.get('feature/catalog') === 0],
        ['The working edits and original index are intact', ({ worktree, index }) =>
          same(worktree, map(edited)) && same(index, map(tracked))],
      ]),
    exercise('restore-worktree', 'Restore a working copy from the index', 'Medium', ['Restore', 'Working tree'],
      '<code>notes.txt</code> has a staged edit and a newer unstaged edit. Restore its working copy to the staged version. Keep the staged edit, preserve the README edit, and do not commit.',
      'A plain git restore reads from the index by default.', { 'notes.txt': 'Staged notes' }, edited,
      'git restore notes.txt', [
        ['The notes working copy matches the staged version', ({ worktree }) => worktree.get('notes.txt') === 'Staged notes'],
        ['The notes index entry is still staged', ({ index }) => index.get('notes.txt') === 'Staged notes'],
        ['The README edit stays intact and unstaged, with no new commit', ({ index, worktree, commits }) =>
          commits === 0 && index.get('README.md') === tracked['README.md'] && worktree.get('README.md') === edited['README.md']],
      ]),
    exercise('release-tag', 'Tag the current release commit', 'Easy', ['Tags', 'References'],
      'Create a lightweight tag <code>v1.0.0</code> at the current commit. Keep the repository on <code>main</code> with its existing contents.',
      'git tag followed by the tag name points the tag at HEAD.', {}, tracked, 'git tag v1.0.0', [
        ['The v1.0.0 tag points to the original commit', ({ tags }) => tags.get('v1.0.0') === 0],
        ['The original commit is still checked out on main', ({ branch, commits }) => branch === 'main' && commits === 0],
        ['The working tree and index still match HEAD', ({ worktree, index, head }) => same(worktree, head) && same(index, head)],
      ]),
  ];

  window.GitPractice = {
    problems,
    grade(code, problem) {
      try {
        const state = simulate(code, problem.repository);
        return { ok: true, results: problem.checks.map(([label, test]) => ({ label, pass: test(state) })) };
      } catch (error) {
        return { ok: false, error: error.message };
      }
    },
  };
})();
