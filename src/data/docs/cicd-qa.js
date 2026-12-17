// CI/CD interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('cicd', "Continuous integration and pipeline design", [
  QA(B, "How do continuous integration, delivery and deployment differ?",
    `<p>Integration combines and verifies small changes frequently. Delivery keeps verified changes releasable. Deployment automatically sends passing changes to production when the gates succeed.</p>`),
  QA(B, "What are an event, a runner, a job and a step?",
    `<p>An event triggers a workflow. A runner executes a job. A job groups steps that run in the same job context. A step can call an action or run a command.</p>`),
  QA(B, "When is a build matrix useful?",
    `<p>Use it to test supported runtime versions, operating systems or other meaningful compatibility combinations. Keep the combinations small enough that the feedback stays timely.</p>`),
  QA(I, "How would you choose which tests block a pull request?",
    `<p>Use fast, reliable checks for the most likely issues. Include critical integration tests where they produce useful feedback. Run broader suites at appropriate points and investigate flakes instead of accepting endless retries.</p>`),
  QA(I, "How do you pass build output between jobs?",
    `<p>Publish the output as an artifact with a stable name or ID and have the dependent job download it. Record the artifact digest or build ID when the output is part of a release.</p>`),
  QA(I, "What makes a dependency cache suitable for CI?",
    `<p>Choose a key based on relevant dependencies, environment and lockfile. Keep the cache disposable, protect trust boundaries, and check that builds succeed when the cache is missing.</p>`),
  QA(A, "How would you shorten a slow pipeline without reducing confidence?",
    `<p>Measure step durations and queue time first. Remove duplicate setup, cache safe inputs, parallelize independent work, and keep tests that detect meaningful failures. Compare the change in feedback time and failure detection.</p>`),
]);

addQA('cicd', "Artifacts and deployment strategies", [
  QA(B, "What is the difference between a build artifact and a cache?",
    `<p>An artifact is an output you retain or promote. A cache holds reusable inputs or intermediate data that can be rebuilt. A release should identify its artifact independently of cache contents.</p>`),
  QA(B, "What is a canary deployment?",
    `<p>It sends a small share of traffic to a candidate. Compare its behavior with the baseline and expand only when relevant health checks have enough evidence.</p>`),
  QA(I, "Why promote the same artifact from staging to production?",
    `<p>Staging tests provide evidence about a specific build. Promoting the same digest preserves that evidence. Keep environment-specific settings separate, and record the artifact and configuration deployed together.</p>`),
  QA(I, "How do rolling and blue-green deployments differ?",
    `<p>Rolling replaces instances in batches while versions may coexist. Blue-green prepares a separate environment and switches traffic. Reversing traffic only works safely while the old environment and its dependencies remain compatible.</p>`),
  QA(I, "How would you prevent overlapping production deployments?",
    `<p>Use an environment-wide lock or concurrency group that covers relevant workflows. Define whether waiting deployments can be replaced and whether active ones may be interrupted. Make partial actions safe to recover.</p>`),
  QA(A, "What should a canary gate consider beyond one error-rate threshold?",
    `<p>Consider baseline behavior, sample size, traffic differences, latency and relevant business outcomes. Establish a minimum observation window and explicit thresholds for expanding, holding or reversing the rollout.</p>`),
  QA(A, "How can feature flags reduce the coupling between deployment and release?",
    `<p>They let you deploy code with the feature off and expose it independently. Define default behavior, test both paths, control flag access and remove temporary flags after rollout.</p>`),
]);

addQA('cicd', "Secrets, permissions and artifact integrity", [
  QA(B, "Where should deployment credentials be stored?",
    `<p>Use a protected CI environment or a dedicated secret manager. Prefer short-lived workload credentials when available. Limit access to the necessary jobs and avoid printing secret-bearing values.</p>`),
  QA(B, "What is least privilege for a CI workflow?",
    `<p>Give each job only the permissions needed for its purpose. A verification job often only reads code. A deployment job should receive narrowly scoped permissions in an approved environment.</p>`),
  QA(I, "How does OIDC replace static cloud credentials in CI?",
    `<p>The workflow requests an identity token. The cloud provider checks its claims against a trust policy and issues temporary credentials with the configured scope.</p>`),
  QA(I, "Why separate untrusted pull request jobs from release jobs?",
    `<p>Pull request content and code can be controlled by contributors. Run those checks in a restricted context with isolated runners. Release jobs operate on reviewed inputs and use protected credentials only when authorized.</p>`),
  QA(I, "How would you handle a security scanner outage in a pipeline?",
    `<p>Treat missing results separately from passing results. Retry within a bounded policy or hold the promotion. Route exceptions through a documented decision with an owner and expiration.</p>`),
  QA(A, "How do an SBOM and provenance complement one another?",
    `<p>The SBOM inventories dependencies or components. Provenance records how and where an artifact was built. Together with verified attestations they help assess whether the candidate matches release policy.</p>`),
  QA(A, "What should an artifact promotion check verify before trusting an attestation?",
    `<p>Verify that the attestation refers to the exact artifact digest, comes from a trusted identity, and describes an expected source and build context. A valid signature alone does not establish trust in the signer.</p>`),
]);

addQA('cicd', "Recovery and delivery performance", [
  QA(B, "What is a deployment smoke test?",
    `<p>A short set of checks on critical behaviors, such as startup and a simple request. It provides quick feedback about a deployment and complements broader tests.</p>`),
  QA(B, "What is an SLO and how does it affect release decisions?",
    `<p>An SLO defines a target for observed service behavior over a period. Release checks can compare changes in indicators tied to that objective and slow or stop expansion when user impact rises.</p>`),
  QA(I, "How do you diagnose a pipeline step that started failing after a recent change?",
    `<p>Find the first meaningful error and compare the input commit, environment and dependencies with a known-good run. Reproduce only the failing step when possible. Keep logs and versions for comparison.</p>`),
  QA(I, "Why is expand-and-contract useful for a schema migration?",
    `<p>It lets old and new application versions work during deployment. Add compatible structures first, move reads and writes and validate data, then remove the old structure in a later release.</p>`),
  QA(I, "When would you roll forward instead of rolling back?",
    `<p>A focused fix may be safer if the old version cannot work with current data or messages. Compare impact and recovery time, verify the new candidate and confirm that the underlying state is healthy.</p>`),
  QA(A, "What does DORA currently measure about software delivery?",
    `<p>Its five metrics are change lead time, deployment frequency, failed deployment recovery time, change fail rate and deployment rework rate. Use service-level trends to find and test process improvements.</p>`),
  QA(A, "Why can a faster deployment frequency hide a worsening release process?",
    `<p>Frequency alone says little about failed changes or unplanned rework. Inspect the change fail rate, recovery time and deployment rework rate alongside throughput and customer outcomes.</p>`),
]);
})();
