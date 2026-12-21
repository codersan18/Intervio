// Check GitHub Actions workflow YAML without executing jobs or shell commands.
(() => {
  const yaml = window.jsyaml;
  const checkout = 'actions/checkout@v7';
  const setupNode = 'actions/setup-node@v7';
  const upload = 'actions/upload-artifact@v7';
  const download = 'actions/download-artifact@v8';
  const ubuntu = 'ubuntu-latest';
  const rootPermissions = { contents: 'read' };
  const mainPush = { push: { branches: ['main'] } };
  const mainPullRequest = { pull_request: { branches: ['main'] } };
  const run = command => ({ run: command });
  const action = (uses, inputs) => inputs ? { uses, with: inputs } : { uses };
  const job = (steps, fields = {}) => ({ 'runs-on': ubuntu, ...fields, steps });
  const workflow = (name, on, jobs, fields = {}) => ({ name, on, permissions: rootPermissions, ...fields, jobs });
  const expression = source => '$' + '{{ ' + source + ' }}';
  const matrixOS = expression('matrix.os');
  const matrixNode = expression('matrix.node');
  const concurrencyGroup = 'ci-' + expression('github.workflow') + '-' + expression('github.ref');

  const list = value => Array.isArray(value) ? value : [];
  const mapping = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const asList = value => Array.isArray(value) ? value : [value];
  const exactList = (actual, expected) =>
    Array.isArray(actual) && actual.length === expected.length && expected.every(value => actual.includes(value));
  const mainEvents = (on, ...events) => mapping(on) && exactList(Object.keys(on), events) &&
    events.every(event => mapping(on[event]) && exactList(Object.keys(on[event]), ['branches']) &&
      exactList(on[event].branches, ['main']));
  const onlyReadContents = permissions => mapping(permissions) &&
    permissions.contents === 'read' && exactList(Object.keys(permissions), ['contents']);
  const compact = value => typeof value === 'string' ? value.replace(/\s+/g, '') : '';
  const groupKey = value => typeof value === 'string'
    ? value.replace(/\$\{\{[^}]+\}\}/g, compact) : '';
  const withoutCondition = condition =>
    condition === undefined || ['success()', compact(expression('success()'))].includes(compact(condition));
  const required = task => task && withoutCondition(task.if) && (task['continue-on-error'] ?? false) === false;
  const stepRuns = command => step => typeof step?.run === 'string' &&
    step.run.trim().replace(/[ \t]+/g, ' ') === command;
  const stepUses = (name, hasInputs = () => true) => step => step.uses === name && hasInputs(step.with);
  const major = value => typeof value === 'number' || typeof value === 'string' ? String(value) : '';
  const cachedNode = stepUses(setupNode, inputs => major(inputs?.['node-version']) === '24' &&
    inputs.cache === 'npm' &&
    ['package-lock.json', './package-lock.json'].includes(inputs['cache-dependency-path'] ?? 'package-lock.json'));
  const onUbuntu = task => exactList(asList(task?.['runs-on']), [ubuntu]);
  const needs = (task, dependency) => exactList(asList(task?.needs), [dependency]);

  function inOrder(task, ...expected) {
    const steps = list(task?.steps);
    let previous = -1;
    return required(task) && expected.every(predicate => {
      previous = steps.findIndex((step, index) => index > previous && required(step) && predicate(step));
      return previous >= 0;
    });
  }

  function grade(code, problem) {
    if (code.length > 16000) return { ok: false, error: 'Use up to 16,000 characters for this short workflow.' };
    let parsed;
    try {
      parsed = yaml.load(code, { maxDepth: 40, maxAliases: 0 });
    } catch (error) {
      return { ok: false, error: error.message };
    }
    if (!mapping(parsed) || !mapping(parsed.jobs)) {
      return { ok: false, error: 'Enter one GitHub Actions workflow with a jobs mapping.' };
    }
    return {
      ok: true,
      results: problem.checks.map(([label, check]) => ({ label, pass: Boolean(check(parsed)) })),
    };
  }

  function exercise(id, title, difficulty, tags, description, hint, fixture, starter, solution, checks) {
    const stringify = value => yaml.dump(value, { noRefs: true, lineWidth: -1 });
    return {
      id: 'cicd-' + id, title, difficulty, tags, description, hint, fixture,
      checks: [
        ['Keeps the supplied jobs with a runner and valid step entries', candidate =>
          exactList(Object.keys(candidate.jobs), Object.keys(solution.jobs)) &&
          Object.values(candidate.jobs).every(task =>
            (typeof task?.['runs-on'] === 'string' && Boolean(task['runs-on'].trim()) ||
              list(task?.['runs-on']).length > 0 && task['runs-on'].every(label => typeof label === 'string' && label.trim())) &&
            list(task.steps).length > 0 && task.steps.every(step => {
              if (!mapping(step)) return false;
              return (typeof step.run === 'string' && Boolean(step.run.trim()) && step.uses === undefined) ||
                (typeof step.uses === 'string' && Boolean(step.uses.trim()) && step.run === undefined);
            }))],
        ...checks,
      ],
      starter: { cicd: stringify(starter) },
      solution: { cicd: stringify(solution) },
    };
  }

  const baseline = { test: job([run('echo "CI started"')]) };
  const setup = action(setupNode, { 'node-version': 24 });
  const npmStart = (node = setup) => [action(checkout), node, run('npm ci')];
  const testJob = job([...npmStart(), run('npm test')]);
  const verifyEntry = run('test -f dist/index.html');
  const buildSteps = [...npmStart(), run('npm run build')];
  const dist = path => ['./dist/', './dist', 'dist/', 'dist'].includes(path);
  const deploySteps = [action(checkout), run('bash scripts/deploy-staging.sh')];

  const problems = [
    exercise('trigger-main', 'Run CI for changes to main', 'Easy', ['Triggers', 'Branches'],
      '<p>Run the supplied CI workflow on pushes to <code>main</code> and pull requests targeting <code>main</code>. Enable only those two events and leave their other filters unset.</p>',
      'Add both push and pull_request under on. Use a branches list in each event. The pull-request branch filter applies to its base branch.',
      '.github/workflows/ci.yml\nDefault and pull request base branch: main',
      workflow('CI', 'push', baseline),
      workflow('CI', { ...mainPush, ...mainPullRequest }, baseline), [
        ['Triggers only for pushes and pull requests targeting main', candidate => mainEvents(candidate.on, 'push', 'pull_request')],
        ['Runs the existing test job on Ubuntu', ({ jobs }) =>
          onUbuntu(jobs.test) && inOrder(jobs.test, stepRuns('echo "CI started"'))],
      ]),
    exercise('npm-checks', 'Install, lint, and test with an npm cache', 'Easy', ['npm', 'Caching'],
      '<p>On the Ubuntu <code>test</code> job, check out the repository and use the supplied Node setup action to select Node 24 with npm caching. Run <code>npm ci</code>, then <code>npm run lint</code>, then <code>npm test</code>, as separate steps.</p>',
      'Set cache: npm in the setup-node inputs. Keep npm ci to install the exact lockfile dependencies.',
      'package.json and package-lock.json are at the repository root.\nScripts: lint and test.',
      workflow('Node checks', mainPullRequest, { test: job([action(checkout), setup, run('npm install'), run('npm test')]) }),
      workflow('Node checks', mainPullRequest, {
        test: job([...npmStart(action(setupNode, { 'node-version': 24, cache: 'npm' })), run('npm run lint'), run('npm test')]),
      }), [
        ['Checks out the repository before setting up Node 24 and enabling npm caching', ({ jobs }) =>
          onUbuntu(jobs.test) && inOrder(jobs.test, stepUses(checkout), cachedNode)],
        ['Runs npm ci, lint, and tests in that order', ({ jobs }) =>
          inOrder(jobs.test, cachedNode, stepRuns('npm ci'), stepRuns('npm run lint'), stepRuns('npm test'))],
      ]),
    exercise('test-matrix', 'Test four OS and Node combinations', 'Medium', ['Matrix', 'Runners'],
      '<p>Run the <code>test</code> job with Node 22 and 24 on <code>ubuntu-latest</code> and <code>windows-latest</code>. Use matrix keys <code>node</code> and <code>os</code>, and keep the remaining jobs running when a combination fails.</p>',
      'Reference matrix.os in runs-on and matrix.node in setup-node. Set strategy.fail-fast to false.',
      'Repository supports both Node versions and both hosted runner operating systems.',
      workflow('Node matrix', mainPullRequest, { test: testJob }),
      workflow('Node matrix', mainPullRequest, {
        test: job([...npmStart(action(setupNode, { 'node-version': matrixNode })), run('npm test')], {
          'runs-on': matrixOS,
          strategy: { 'fail-fast': false, matrix: { os: [ubuntu, 'windows-latest'], node: [22, 24] } },
        }),
      }), [
        ['Defines exactly two operating systems and two Node versions', ({ jobs }) => {
          const matrix = jobs.test?.strategy?.matrix;
          return mapping(matrix) && exactList(Object.keys(matrix), ['os', 'node']) &&
            exactList(matrix.os, [ubuntu, 'windows-latest']) &&
            exactList(list(matrix.node).map(major), ['22', '24']);
        }],
        ['Uses the matrix runner and Node version for setup, install, and test', ({ jobs }) =>
          compact(jobs.test?.['runs-on']) === compact(matrixOS) &&
          inOrder(jobs.test, stepUses(checkout), stepUses(setupNode, inputs =>
            compact(inputs?.['node-version']) === compact(matrixNode)), stepRuns('npm ci'), stepRuns('npm test'))],
        ['Disables fail-fast so remaining runs can finish', ({ jobs }) => jobs.test?.strategy?.['fail-fast'] === false],
      ]),
    exercise('artifact-handoff', 'Pass a build artifact to a verification job', 'Medium', ['Artifacts', 'Job dependencies'],
      '<p>After <code>npm run build</code>, upload <code>dist/</code> as <code>web-dist</code>. Make <code>verify</code> wait for a successful <code>build</code>, download the named artifact into <code>dist/</code>, then check for <code>dist/index.html</code>.</p>',
      'Use needs: build and matching artifact names in the two supplied artifact actions.',
      'npm run build writes dist/index.html.\nThe build and verify jobs run on separate runners.',
      workflow('Build artifact', mainPush, {
        build: job([...buildSteps, action(upload, { name: 'site', path: 'output/' })]),
        verify: job([action(download, { name: 'site' }), verifyEntry]),
      }),
      workflow('Build artifact', mainPush, {
        build: job([...buildSteps, action(upload, { name: 'web-dist', path: 'dist/' })]),
        verify: job([action(download, { name: 'web-dist', path: 'dist/' }), verifyEntry], { needs: 'build' }),
      }), [
        ['Builds first and uploads dist as web-dist', ({ jobs }) =>
          inOrder(jobs.build, stepRuns('npm run build'), stepUses(upload, inputs =>
            inputs?.name === 'web-dist' && dist(inputs.path) && String(inputs.archive ?? true) === 'true'))],
        ['Makes verify depend on a successful build job', ({ jobs }) => required(jobs.build) && required(jobs.verify) &&
          needs(jobs.verify, 'build')],
        ['Downloads the named artifact into dist before verifying the entry file', ({ jobs }) =>
          onUbuntu(jobs.verify) && inOrder(jobs.verify, stepUses(download, inputs =>
            inputs?.name === 'web-dist' && dist(inputs.path) && inputs['run-id'] === undefined &&
            inputs.repository === undefined && inputs['artifact-ids'] === undefined), stepRuns('test -f dist/index.html'))],
      ]),
    exercise('staging-gate', 'Gate staging deployment on passing tests', 'Medium', ['Environments', 'Permissions'],
      '<p>Run the staging workflow only on pushes to <code>main</code>. Make <code>deploy</code> wait for <code>test</code> to pass and target the <code>staging</code> environment. Give the workflow token only <code>contents: read</code> permissions.</p>',
      'Add needs: test and environment: staging to deploy. Put permissions at the workflow level and leave the default success condition in place.',
      'The staging environment already exists.\nscripts/deploy-staging.sh is a sample script. The browser never executes it.',
      workflow('Deploy staging', { ...mainPush, ...mainPullRequest }, {
        test: testJob, deploy: job(deploySteps, { environment: 'production' }),
      }, { permissions: 'write-all' }),
      workflow('Deploy staging', mainPush, {
        test: testJob, deploy: job(deploySteps, { needs: 'test', environment: 'staging' }),
      }), [
        ['Runs only when a commit is pushed to main', candidate => mainEvents(candidate.on, 'push')],
        ['Requires passing tests before targeting the staging environment', ({ jobs }) => {
          const deploy = jobs.deploy;
          return needs(deploy, 'test') && (deploy?.environment === 'staging' || deploy?.environment?.name === 'staging') &&
            inOrder(jobs.test, stepRuns('npm ci'), stepRuns('npm test')) &&
            inOrder(deploy, stepUses(checkout), stepRuns('bash scripts/deploy-staging.sh'));
        }],
        ['Limits the workflow token and both jobs to contents read', candidate => onlyReadContents(candidate.permissions) &&
          Object.values(candidate.jobs).every(task => task?.permissions === undefined || onlyReadContents(task.permissions))],
      ]),
    exercise('cancel-stale-runs', 'Cancel stale CI without affecting another branch', 'Easy', ['Concurrency', 'Pull requests'],
      '<p>Set workflow-level concurrency to cancel stale runs of the same workflow for the same pull request. Use a group with the <code>ci-</code> prefix, the workflow name, and the GitHub ref in that order, separated by hyphens.</p>',
      'Build the group from github.workflow and github.ref. Set cancel-in-progress to the boolean true.',
      'CI runs on pull requests targeting main.\nTwo different pull requests should be able to run concurrently.',
      workflow('PR checks', mainPullRequest, { test: testJob }, { concurrency: { group: 'ci', 'cancel-in-progress': false } }),
      workflow('PR checks', mainPullRequest, { test: testJob }, { concurrency: { group: concurrencyGroup, 'cancel-in-progress': true } }), [
        ['Groups workflow runs by both workflow name and ref', candidate =>
          groupKey(candidate.concurrency?.group) === groupKey(concurrencyGroup)],
        ['Cancels older in-progress runs in the same group', candidate => candidate.concurrency?.['cancel-in-progress'] === true],
        ['Keeps the pull request trigger and supplied test job', ({ on, jobs }) =>
          mainEvents(on, 'pull_request') && inOrder(jobs.test, stepRuns('npm ci'), stepRuns('npm test'))],
      ]),
  ];

  window.CicdPractice = { problems, grade };
})();
