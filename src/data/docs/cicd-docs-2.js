// CI/CD security, release safety, and feedback.
addDocs('cicd', "Pipeline security and provenance", [
  {
    id: 'cicd-doc-permissions', title: "Least-privilege workflow permissions",
    body: [
      `<p>Set the workflow token to the smallest set of permissions it needs. Separate read-only verification jobs from deployment jobs that write to an environment. Protect changes to workflows with the same review process as application code. This job reads the repository and avoids leaving checkout credentials available to later shell steps.</p>`,
      CODE(`name: Read-only checks
on: pull_request
permissions: {}
jobs:
  verify:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v6
        with:
          persist-credentials: false
      - run: git log -1 --oneline`, 'yaml'),
      `<p><a href="https://docs.github.com/en/actions/reference/security/secure-use">GitHub Actions security reference</a></p>`,
    ],
  },
  {
    id: 'cicd-doc-oidc', title: "Short-lived deployment credentials with OIDC",
    body: [
      `<p>OpenID Connect allows a workflow job to request an identity token for a provider that trusts the workflow. The provider then issues short-lived credentials after checking the token claims and configured trust conditions. Limit the job permission and bind trust to the intended repository and environment or ref.</p>`,
      CODE(`Protected deployment job → request OIDC token.
Cloud provider → verify audience and trusted subject.
Provider → issue temporary credentials scoped to the deployment.
Record the credential use in deployment and cloud audit logs.`, 'text'),
      `<p><a href="https://docs.github.com/en/actions/concepts/security/openid-connect">GitHub Actions OpenID Connect documentation</a></p>`,
    ],
  },
  {
    id: 'cicd-doc-secrets', title: "Managing secrets and runner boundaries",
    body: [
      `<p>Store credentials in a secret manager or protected CI environment. Limit the jobs and events that receive them and rotate exposed credentials. Keep secret values out of outputs, artifacts and diagnostics. Use isolated runner pools for different trust levels and keep untrusted jobs separate from protected deployment runners.</p>`,
      CODE(`Pull request job → isolated runner and read-only source access.
Protected deployment job → environment-scoped credential and dedicated permission.
Logs and build artifacts → review the fields emitted by scripts.`, 'text'),
    ],
  },
  {
    id: 'cicd-doc-inputs', title: "Treating pull request metadata as data",
    body: [
      `<p>Pull request titles and other event fields come from users. Pass such values through an environment variable and quote the shell expansion so they remain data. Keep this unprivileged workflow separate from jobs with access to deployment credentials.</p>`,
      CODE(`name: Show pull request title
on: pull_request
permissions: {}
jobs:
  metadata:
    runs-on: ubuntu-latest
    steps:
      - name: Display title
        env:
          PR_TITLE: \${{ github.event.pull_request.title }}
        run: printf '%s\\n' "$PR_TITLE"`, 'yaml'),
      `<p><a href="https://docs.github.com/en/actions/reference/security/secure-use">GitHub Actions secure handling of inputs</a></p>`,
    ],
  },
  {
    id: 'cicd-doc-scanning', title: "Security scans and release policies",
    body: [
      `<p>Scan dependency manifests, source and built images at the points where findings are actionable. Tie artifact scan results to the artifact being promoted. Define what blocks a release and how a documented, time-limited exception is reviewed. Treat scanner failures as a separate outcome from a clean scan.</p>`,
      CODE(`Inputs: dependency inventory and candidate image digest.
Gate: block findings that meet the agreed release policy.
Exception: record the reason, owner and expiration.
Output: retain the report with the build record.`, 'text'),
    ],
  },
  {
    id: 'cicd-doc-provenance', title: "SBOMs, provenance and artifact verification",
    body: [
      `<p>A software bill of materials inventories components. Provenance describes where and how an artifact was built. A signature or attestation provides verifiable evidence when checked against an appropriate trust policy. Verify the artifact digest and expected builder during promotion.</p>`,
      CODE(`Candidate → digest + component inventory + provenance.
Promotion → verify the digest, attestation identity and expected source.
Deployment record → keep the deployed digest and decision evidence.`, 'text'),
      `<p><a href="https://docs.github.com/en/actions/concepts/security/artifact-attestations">GitHub Actions artifact attestations</a></p>`,
    ],
  },
]);

addDocs('cicd', "Safe changes and production feedback", [
  {
    id: 'cicd-doc-migrations', title: "Backward-compatible database changes",
    body: [
      `<p>Use expand, migrate and contract when old and new application versions must run together. Add compatible structures, deploy readers and writers in a safe order, and backfill with measured impact. Remove old structures only when active versions and the recovery plan allow it.</p>`,
      CODE(`Expand → add a nullable field and make old code continue working.
Migrate → deploy compatible application versions, backfill, verify.
Contract → remove the obsolete field in a later release.`, 'text'),
    ],
  },
  {
    id: 'cicd-doc-rollback', title: "Rollback, roll-forward and state changes",
    body: [
      `<p>Record the previously healthy artifact and environment settings, then choose between restoring it and shipping a focused correction. Verify that restored application code can still read the current data and message formats. Side effects and schema edits may need separate recovery steps.</p>`,
      CODE(`Pause further promotion.
Check data and configuration compatibility.
Restore the known-good artifact, or roll forward with a targeted fix.
Verify primary workflows and record the observed recovery time.`, 'text'),
    ],
  },
  {
    id: 'cicd-doc-smoke', title: "Smoke tests and deployment verification",
    body: [
      `<p>Use smoke tests to verify a small set of critical paths after deploying. Bound time and retries, and distinguish a healthy endpoint from a successful user action. This command checks a practice service bound to loopback. A failed check should inform the promotion decision.</p>`,
      CODE(`curl --fail --silent --show-error --max-time 5 http://127.0.0.1:8080/health`, 'bash'),
    ],
  },
  {
    id: 'cicd-doc-triage', title: "Diagnosing a failed pipeline run",
    body: [
      `<p>Start with the first meaningful failing step. Compare its input commit, artifact, runner and configuration with a known-good run. Separate repeatable defects from intermittent dependencies and recording errors. Preserve evidence before retrying.</p>`,
      CODE(`Record run ID, commit, event and artifact digest.
Read the first failing step and compare it with a known-good run.
Retry only if the failure and side effects make replay appropriate.`, 'text'),
    ],
  },
  {
    id: 'cicd-doc-slo', title: "Observability and release decisions",
    body: [
      `<p>A service-level indicator measures an outcome, such as the fraction of requests completed successfully. An objective defines the target over a time window. Compare the candidate and baseline after a release, and consider both technical signals and important business outcomes.</p>`,
      CODE(`Objective: successful checkout requests over the agreed window.
Release view: split errors and latency by version and traffic cohort.
Decision: pause expansion if customer-impacting signals deteriorate.`, 'text'),
    ],
  },
  {
    id: 'cicd-doc-dora', title: "DORA software delivery metrics",
    body: [
      `<p>DORA’s current model measures delivery throughput and instability. Track change lead time, deployment frequency, failed deployment recovery time, change fail rate and deployment rework rate. Define consistent events for one application or service and use trends to guide improvements.</p>`,
      CODE(`Use linked change, deployment, incident and recovery records.
Agree on what counts as a failed deployment or unplanned rework.
Compare service trends before and after a process change.`, 'text'),
      `<p><a href="https://dora.dev/guides/dora-metrics/">DORA’s software delivery performance metrics</a></p>`,
    ],
  },
]);
