// System design interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('system-design', "Requirements, estimates and architecture", [
  QA(B, "What should you clarify before drawing the architecture?",
    `<p>Identify the main user actions, expected workload, latency and freshness requirements, and failures that matter. State a business invariant and agree which parts of the system you will design in detail.</p>`),
  QA(B, "How do you estimate average and peak requests per second?",
    `<p>Multiply daily active users by requests per user per day and divide by 86,400 seconds. Use traffic measurements or a stated peak multiplier to estimate the busiest period. Size the path using the peak appropriate to the workload.</p>`),
  QA(B, "What is the job of a load balancer?",
    `<p>It routes requests to instances according to a routing policy and health signals. Design for uneven request costs, failed instances and graceful connection draining when instances are removed.</p>`),
  QA(I, "What does a p95 latency target tell you?",
    `<p>It sets a threshold for the slower part of the observed distribution. For a p95 under 250 ms, roughly 95% of measured requests must complete within that time. State the user operation, time window and inclusion rules.</p>`),
  QA(I, "How would you design a safe retry for POST /holds?",
    `<p>Give each logical request a caller-scoped idempotency key, store the first accepted outcome with the request identity, and replay that outcome for equivalent retries. Reject the same key with a different payload and define a retention period.</p>`),
  QA(I, "How do you turn a peak traffic estimate into an instance count?",
    `<p>Measure per-instance throughput while meeting the latency target, then divide peak demand by sustainable per-instance capacity and round up. Add enough independent capacity for the planned failure or maintenance scenario.</p>`),
  QA(A, "How can Little’s Law expose a hidden capacity problem?",
    `<p>Multiply steady-state throughput by mean time in the system to estimate average in-flight work. Compare it with measured concurrency and apply the calculation to individual pools. A growing backlog is a transient condition and needs a separate growth or drain estimate.</p>`),
]);

addQA('system-design', "Storage, consistency and caching", [
  QA(B, "How do you choose a storage model for a new feature?",
    `<p>List key lookups, range queries, relationships and updates. Decide which operations require transactions or freshness guarantees. Choose a model that supports those needs and put derived search or analytics views on separate paths when warranted.</p>`),
  QA(B, "What is a read replica useful for?",
    `<p>It can serve read traffic and help with recovery. Asynchronous replicas may lag behind the primary, so decide which requests can tolerate stale results and measure lag against their freshness target.</p>`),
  QA(I, "How can a client read its own write when you use replicas?",
    `<p>Route the relevant read to the primary or carry a write version and require the replica to be caught up to at least that version. Define what the caller sees if the expected version cannot be read before the deadline.</p>`),
  QA(I, "How do you select a shard key?",
    `<p>Start with frequent access patterns, data distribution and expected traffic skew. Prefer keys that spread load and keep important operations local. Measure per-shard throughput and plan what to do when a single key becomes hot.</p>`),
  QA(I, "Why use a tie-breaker in cursor pagination?",
    `<p>Rows may share the primary sort value. Include a unique tie-breaker in the sort order and the cursor so the next page starts strictly after the previous page’s final row.</p>`),
  QA(A, "How do you design cache-aside behavior for a high-traffic key?",
    `<p>Set a freshness target, coalesce concurrent fills, and account for stale data racing with invalidation. Cap origin concurrency and observe cache misses so a cold cache or outage does not overload the source of truth.</p>`),
  QA(A, "What choice does CAP require during a network partition?",
    `<p>A replicated operation cannot guarantee both linearizability and successful responses for every request received by a non-failing node. Choose behavior per operation, for example failing writes on the side that lacks authority while serving local catalogue reads under a freshness policy.</p>`),
]);

addQA('system-design', "Messaging, retries and overload", [
  QA(B, "What does a queue give producers and consumers?",
    `<p>It separates acceptance from processing and lets each side scale independently. A queue can absorb a finite burst. Monitor how long work waits and limit the workload so a backlog can eventually drain.</p>`),
  QA(B, "What does at-least-once delivery imply for a consumer?",
    `<p>The broker may redeliver a message, such as when it misses an acknowledgment. Give events stable IDs and make repeated processing safe across consumer restarts.</p>`),
  QA(I, "How would you estimate how long a backlog takes to drain?",
    `<p>Under constant rates, subtract arrivals per second from processing capacity per second. Divide the backlog by that positive spare rate. When spare capacity is zero or negative, the queue cannot drain at those rates.</p>`),
  QA(I, "How does the transactional outbox prevent lost events?",
    `<p>The application commits a business change and its event record together. A relay later publishes committed records. Consumers still deduplicate because the relay can crash between publishing and recording progress.</p>`),
  QA(I, "What is backpressure and when should a service shed load?",
    `<p>Backpressure asks upstream producers to slow down as resources fill. Shed work early when callers cannot slow down enough or queued requests would miss their deadlines. Protect critical operations with explicit capacity limits.</p>`),
  QA(A, "How can a consumer make a database change safe to replay?",
    `<p>Store a unique pair of consumer identity and event ID in the same transaction as the business update. Commit before acknowledging the event. For externally delivered side effects, pass a stable idempotency key when supported and reconcile uncertain outcomes.</p>`),
  QA(A, "Why can retries at several layers amplify an outage?",
    `<p>Every retry can trigger retry loops at deeper layers, multiplying calls while the dependency is already struggling. Assign retry ownership, set a strict request deadline, cap attempts and add jitter. Monitor a shared retry budget.</p>`),
]);

addQA('system-design', "Reliability and worked design scenarios", [
  QA(B, "How do an SLI, SLO and error budget fit together?",
    `<p>An SLI measures behavior such as the percentage of eligible requests that succeed. The SLO defines the target and window. The error budget is the amount of bad behavior that the target permits in that window.</p>`),
  QA(B, "How do RTO and RPO guide recovery planning?",
    `<p>RTO limits the acceptable time until service recovery. RPO limits the acceptable loss of recent data measured in time. Run a restore exercise and compare measured recovery and data loss with both targets.</p>`),
  QA(I, "How would you design an alert for high catalogue latency?",
    `<p>Measure request latency from the user path and define the good-event threshold and eligible traffic. Alert on sustained or fast burn of that latency SLO. Use traces and dependency saturation metrics to investigate the cause.</p>`),
  QA(I, "Design a URL shortener with editable links and heavy redirect traffic.",
    `<p>Store a unique key mapped to a destination and link policy. Serve popular reads through a cache with bounded staleness and temporary redirects for editable links. Validate edits, invalidate caches and emit analytics asynchronously.</p>`),
  QA(I, "Design notification delivery when an external provider times out.",
    `<p>Persist the notification ID and delivery attempt, then schedule bounded retries from a queue. Reuse a provider idempotency key and reconcile ambiguous sends through delivery status when available. Keep provider-specific failures isolated by channel.</p>`),
  QA(A, "How do you prevent two people from confirming the same seat?",
    `<p>Keep one authoritative record per seat and show. Apply a conditional transaction that checks current ownership and expiry, then advances the state. Only one conflicting transition can win. Make retries return the original decision.</p>`),
  QA(A, "How would you test readiness for losing an entire zone?",
    `<p>Estimate the remaining safe capacity and exercise routing, database authority and background worker recovery. Run controlled failure tests under realistic load. Verify the user-facing SLO, recovery objectives and restoration of normal redundancy.</p>`),
]);
})();
