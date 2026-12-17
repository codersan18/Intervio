// CI/CD foundations and GitHub Actions practice workflows.
addDocs('cicd', "Continuous integration and workflow design", [
  {
    id: 'cicd-doc-basics', title: "Continuous integration, delivery and deployment",
    body: [
      `<p>Continuous integration brings small changes together frequently and verifies them automatically. Continuous delivery keeps a verified change ready to release. Continuous deployment automatically releases changes that pass the production gates. A team can ship code before exposing the feature by controlling its release separately.</p>`,
      CODE(`Change → build and verification → releasable artifact
Delivery: promote the verified artifact when authorized.
Deployment: promote it automatically when all production gates pass.`, 'text'),
    ],
  },
  {
    id: 'cicd-doc-workflow', title: "Your first GitHub Actions workflow",
    body: [
      `<p>A workflow runs in response to events. It contains jobs, and each job runs steps on a runner. This example is for an npm project with a lockfile and a test script. Save it under .github/workflows in a practice repository. The job only needs read access to repository contents.</p>`,
      CODE(`name: Verify
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
        with:
          persist-credentials: false
      - uses: actions/setup-node@v6
        with:
          node-version: '24'
      - run: npm ci
      - run: npm test`, 'yaml'),
      `<p><a href="https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax">GitHub Actions workflow syntax</a></p>`,
    ],
  },
  {
    id: 'cicd-doc-jobs', title: "Jobs, runners and dependencies",
    body: [
      `<p>Jobs usually run independently. Use needs to require an earlier job to finish successfully before a dependent job starts. Each hosted job has its own workspace. Transfer outputs explicitly when a later job depends on files created by an earlier one.</p>`,
      CODE(`name: Dependency order
on: workflow_dispatch
permissions: {}
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - run: echo "Verification runs first"
  review:
    needs: verify
    runs-on: ubuntu-latest
    steps:
      - run: echo "Review runs after verification"`, 'yaml'),
    ],
  },
  {
    id: 'cicd-doc-matrix', title: "Matrix builds and compatibility checks",
    body: [
      `<p>A matrix expands one job into several runs with different inputs. Use it for supported runtimes or operating systems. Keep the combinations focused on meaningful compatibility boundaries. This example prints the version on each matrix runner.</p>`,
      CODE(`name: Node compatibility
on: pull_request
permissions: {}
jobs:
  runtime:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node: ['22', '24']
    steps:
      - uses: actions/setup-node@v6
        with:
          node-version: \${{ matrix.node }}
      - run: node --version`, 'yaml'),
    ],
  },
  {
    id: 'cicd-doc-gates', title: "Test layers and required checks",
    body: [
      `<p>Fast unit checks provide early feedback. Integration checks cover dependency boundaries. End-to-end and smoke checks exercise a small set of user journeys in a deployed environment. Make checks required only when they give actionable results. Track flakes and fix their causes.</p>`,
      CODE(`Pull request → lint, unit and targeted integration checks.
Main branch → build candidate, scan and package.
Staging → verify the candidate’s startup and a critical user path.`, 'text'),
    ],
  },
  {
    id: 'cicd-doc-reproducibility', title: "Reproducible builds and caches",
    body: [
      `<p>Record runtime versions, resolve dependencies from a lockfile and keep build inputs explicit. A cache is a performance aid for data that can be regenerated. Key it on relevant inputs and ensure a cache miss still produces a working build. The npm cache below speeds fetching while npm ci installs from the lockfile.</p>`,
      CODE(`name: Cached verify
on: pull_request
permissions:
  contents: read
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
        with:
          persist-credentials: false
      - uses: actions/setup-node@v6
        with:
          node-version: '24'
          cache: npm
      - run: npm ci
      - run: npm test`, 'yaml'),
    ],
  },
]);

addDocs('cicd', "Artifacts and deployment workflows", [
  {
    id: 'cicd-doc-artifacts', title: "Artifacts versus caches",
    body: [
      `<p>Artifacts are outputs you want to retain or pass to another job, such as a release archive or test report. Caches speed future runs and can be missing. This workflow creates a practice artifact and reads the same file in a later job.</p>`,
      CODE(`name: Artifact handoff
on: workflow_dispatch
permissions: {}
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - run: echo "Example output" > report.txt
      - uses: actions/upload-artifact@v4
        with:
          name: report
          path: report.txt
          if-no-files-found: error
  verify:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v4
        with:
          name: report
      - run: test -s report.txt`, 'yaml'),
      `<p><a href="https://docs.github.com/en/actions/concepts/workflows-and-actions/workflow-artifacts">GitHub Actions workflow artifacts</a></p>`,
    ],
  },
  {
    id: 'cicd-doc-promotion', title: "Building once and promoting the same artifact",
    body: [
      `<p>Promote the artifact that passed verification rather than rebuilding from a branch in each environment. Identify it with an immutable build ID or digest. Bind test and scan results to that same ID and record what each environment currently runs.</p>`,
      CODE(`Build record: commit 123abcd, artifact digest recorded.
Staging: deploy that digest, then run targeted checks.
Production: promote the same digest with production configuration.`, 'text'),
    ],
  },
  {
    id: 'cicd-doc-environments', title: "Environments and deployment approvals",
    body: [
      `<p>Use environments to scope a deployment history, policy and credentials. Configure reviewers or deployment branch rules where the platform and repository plan support them. This GitHub Actions sample shows the job-to-environment binding and a harmless placeholder for the deployment step.</p>`,
      CODE(`name: Practice deployment gate
on: workflow_dispatch
permissions: {}
jobs:
  review:
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - run: echo "Staging gate reached"`, 'yaml'),
      `<p><a href="https://docs.github.com/en/actions/concepts/workflows-and-actions/deployment-environments">GitHub Actions deployment environments</a></p>`,
    ],
  },
  {
    id: 'cicd-doc-concurrency', title: "Managing overlapping runs",
    body: [
      `<p>Cancel obsolete verification runs when a newer commit makes them irrelevant. Treat deployment differently when interrupting an active run could leave partial changes. Use a stable environment-wide concurrency key for deployments that must not overlap. The example groups verification runs by pull request ref.</p>`,
      CODE(`name: Latest verification
on: pull_request
permissions: {}
concurrency:
  group: verify-\${{ github.ref }}
  cancel-in-progress: true
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - run: echo "Verify this pull request revision"`, 'yaml'),
    ],
  },
  {
    id: 'cicd-doc-rolling', title: "Rolling and blue-green deployments",
    body: [
      `<p>A rolling update replaces instances over time and needs old and new versions to coexist. Blue-green keeps two environments during a traffic switch and can make traffic reversal fast while the previous environment remains healthy. Both strategies need compatible data and enough capacity.</p>`,
      CODE(`Rolling: replace a batch → check readiness → replace the next batch.
Blue-green: verify the idle environment → switch traffic → retain the previous environment for a defined window.`, 'text'),
    ],
  },
  {
    id: 'cicd-doc-canary', title: "Canary releases and feature flags",
    body: [
      `<p>A canary exposes a small share of traffic to a new version. Compare it with a baseline using enough observations to make a decision. A feature flag controls feature exposure independently of deployment. Plan what to do with the flag, traffic and data if the release regresses.</p>`,
      CODE(`Send 5% of eligible traffic to the candidate.
Compare error rate, latency and a key business result against the baseline.
Hold when the sample is insufficient. Expand, pause or revert based on the review.`, 'text'),
    ],
  },
]);
