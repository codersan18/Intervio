// AWS and Azure interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('cloud', "Cloud foundations", [
  QA(B, "How do AWS accounts and Azure subscriptions help organize cloud resources?",
    `<p>Both can separate workloads, billing visibility and administrative access. AWS Organizations governs accounts through organizational units. Azure management groups govern subscriptions, and resource groups organize resources within a subscription.</p>`),
  QA(B, "What is the difference between a region and an availability zone?",
    `<p>A region is a geographic deployment location. An availability zone is an isolated failure domain in a region that supports zones. Verify how the specific service and configuration use those zones.</p>`),
  QA(B, "When would you use object storage instead of a managed disk?",
    `<p>Use object storage for files accessed by key through an API, such as reports or backups. Use a managed disk when a machine or workload needs a block device and typically a filesystem on it.</p>`),
  QA(B, "What does shared responsibility mean for a VM?",
    `<p>The provider operates the underlying infrastructure. The VM operator typically manages the guest OS, application, identities and network access rules. A managed service shifts some maintenance to the provider.</p>`),
  QA(I, "When do functions fit better than always-running compute?",
    `<p>Functions often fit bursty event-driven tasks with bounded runtime needs. Evaluate cold starts, execution and concurrency constraints, integration and cost. A steady long-running process can fit containers or VMs.</p>`),
  QA(I, "How would you choose between managed PostgreSQL and a managed NoSQL service?",
    `<p>Start with the query patterns and invariants. Evaluate joins, relational constraints, transaction scope and consistency. For a partitioned NoSQL design, verify partition-key distribution and expected throughput.</p>`),
  QA(A, "Why can mapping each AWS service to an Azure service by name mislead a migration?",
    `<p>Services with similar roles can organize resources, security, availability and billing differently. Map requirements and observed behaviors, then test representative requests, failover and access in the target environment.</p>`),
]);

addQA('cloud', "Identity and networking", [
  QA(B, "How should an application obtain cloud credentials?",
    `<p>Use a workload identity such as an AWS IAM role or an Azure managed identity when supported. Let the platform issue short-lived credentials and scope permissions to the required actions and resources.</p>`),
  QA(B, "What makes a permission least privilege?",
    `<p>Its actions, resources and conditions match a justified task. Review how policies combine and test allowed and denied operations using the workload identity.</p>`),
  QA(I, "How do an AWS role trust policy and a permission policy differ?",
    `<p>A trust policy defines who is eligible to assume the role. Permission policies govern what the resulting principal can do, subject to other applicable policy limits.</p>`),
  QA(I, "What are the components of an Azure role assignment?",
    `<p>A principal, a role definition and a scope. Choose the smallest effective scope and distinguish management-plane operations from the service’s data-plane permissions.</p>`),
  QA(I, "What is a route table's role compared with a network access rule?",
    `<p>A route selects the next hop for a destination. Access rules allow or deny relevant flows. A connection also needs working addressing, DNS and a listener on the destination.</p>`),
  QA(I, "What would you check if a private endpoint still resolves to a public address?",
    `<p>Check the DNS records and private zone links or resolver configuration for the workload’s network. Test name resolution from the actual workload path, then check routing and access policy.</p>`),
  QA(A, "How can encrypted storage be inaccessible even when its data policy allows a read?",
    `<p>The caller or service may lack permission to use the relevant key, or the key can be disabled or unavailable in that recovery path. Check data authorization and key policy together.</p>`),
]);

addQA('cloud', "Reliability and messaging", [
  QA(B, "What does a load balancer health check tell you?",
    `<p>It describes the health observed by that configured check for a backend. A passing check may cover only one route. Monitor user outcomes and choose a probe that reflects the backend’s readiness.</p>`),
  QA(B, "How do an RPO and an RTO differ?",
    `<p>RPO bounds how far back recovered data may be. RTO bounds how long recovery may take. Set the targets with the business and verify them during a realistic restore or failover.</p>`),
  QA(I, "Why use a queue between a web API and a worker?",
    `<p>It buffers work and lets the worker scale independently. Plan for retries, duplicate delivery, visibility or lock timing, and backlogs. Expose progress to the caller when needed.</p>`),
  QA(I, "What should happen when a worker receives the same order event twice?",
    `<p>Use a stable business key and make the durable effect safe to repeat. Acknowledge after success. When a side effect goes to another system, use that system’s idempotency mechanism or check its existing result.</p>`),
  QA(I, "What is useful to measure when autoscaling queue workers?",
    `<p>Check backlog per active worker, message age and how quickly new workers become productive. Also check downstream capacity so additional workers can make useful progress.</p>`),
  QA(A, "What does a multiregion failover exercise need besides a traffic switch?",
    `<p>It needs capacity, secrets, permissions, a data promotion and reconciliation plan, monitoring and a tested failback path. Verify how much data and time the failure would cost against the recovery targets.</p>`),
  QA(A, "Why are replicas and backups both relevant to recovery?",
    `<p>Replication can help recover from component loss, but it can also carry unwanted changes forward. A backup or point-in-time restore helps recover earlier data. Test both processes for the required failure cases.</p>`),
]);

addQA('cloud', "Operations and cost", [
  QA(B, "What are the roles of metrics, logs and traces?",
    `<p>Metrics summarize behavior over time. Logs record individual events. Traces connect operations across components and help locate slow or failing dependencies.</p>`),
  QA(B, "What does a cloud budget alert do?",
    `<p>It sends a notification based on configured thresholds, reporting data and the service’s evaluation schedule. Set an owner and response so someone can investigate the usage.</p>`),
  QA(I, "How do AWS CloudTrail and Azure Activity Log help investigate an infrastructure change?",
    `<p>They can show recorded control-plane actions, including when a change occurred and the caller where available. Check service-specific data logs separately for reads or writes to stored content.</p>`),
  QA(I, "What would you review in an infrastructure change preview?",
    `<p>Check resource replacements, deletions, scope, access policies, network exposure and dependencies. Validate that rollback or migration is possible before approving changes to stateful resources.</p>`),
  QA(I, "How would you investigate a sudden cost increase?",
    `<p>Break down costs by service, region and account or subscription. Compare usage and unit rates with previous periods and recent changes. Check whether untagged resources or shared costs hide the owner.</p>`),
  QA(A, "Which signals would you use to decide whether to commit to discounted compute capacity?",
    `<p>Measure sustained utilization, seasonality and the flexibility of the workload’s region and instance choices. Compare scenarios with expected growth and shrinkage, and account for the cost of unused commitment.</p>`),
  QA(A, "How would you prioritize findings from a Well-Architected review?",
    `<p>Translate each finding into a workload risk tied to user impact. Prioritize by likelihood, severity and effort, name an owner and set a measurable verification step.</p>`),
]);
})();
