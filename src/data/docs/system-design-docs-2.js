// System design reference with worked examples and JavaScript calculators.
addDocs('system-design', "Messaging, retries and overload", [
  {
    id: 'system-design-doc-queues', title: "Queue backlogs and drain time",
    body: [
      `<p>A queue holds bursts so producers and workers can scale independently. When arrival rate stays above processing capacity, the backlog grows. Work age and backlog size answer different questions, so measure both. This model assumes constant rates after the burst and no retries or downstream bottlenecks.</p>`,
      TRY(`const backlog = 60_000;
const arrivalRate = 700;
const processingRate = 1_200;
const spareRate = processingRate - arrivalRate;

console.log("Net drain in jobs/s:", spareRate);
if (spareRate > 0) {
  console.log("Drain time in seconds:", Math.ceil(backlog / spareRate));
} else {
  console.log("The backlog cannot drain at these rates.");
}`),
    ],
  },
  {
    id: 'system-design-doc-delivery', title: "Delivery guarantees and ordering",
    body: [
      `<p>At-least-once delivery can redeliver a message if a worker finishes but the broker misses its acknowledgment. Acknowledge after durable work and keep processing idempotent. Ordering often applies within one partition or key. Define what to do with stale or missing sequence numbers.</p>`,
      CODE(`Partition by orderId

order-17: v3 reserved → v4 confirmed → v5 dispatched
order-42: v8 cancelled

The consumer checks the order version before applying a write.
Messages for different orders can progress independently.`, 'text'),
    ],
  },
  {
    id: 'system-design-doc-outbox', title: "Publish committed changes with an outbox",
    body: [
      `<p>Writing an order and publishing an event in two independent steps can leave them inconsistent. Insert the order change and its outbox event in one database transaction. A relay publishes committed outbox records and tracks progress. The relay can publish duplicates after a crash, so consumers still need deduplication. <a href="https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html">AWS transactional outbox guidance</a>.</p>`,
      CODE(`Database transaction
  Update order 17 to confirmed.
  Insert outbox event e91 in the same transaction.
  Commit.

Relay
  Publish e91 and wait for broker confirmation.
  Mark it published. Monitor oldest unpublished event age.`, 'text'),
    ],
  },
  {
    id: 'system-design-doc-consumers', title: "Deduplicate effects in consumers",
    body: [
      `<p>A stable event ID identifies duplicate deliveries. For database effects, claim that ID with a unique constraint in the same transaction as the business change. For an external effect, use the provider’s idempotency mechanism if available and reconcile ambiguous outcomes.</p>`,
      CODE(`Consume event e91

BEGIN
  Claim (consumerName, eventId) under a unique constraint.
  If this consumer already claimed e91, commit and acknowledge.
  Apply the business change.
COMMIT

Acknowledge e91. A crash before acknowledgment can trigger a safe replay.`, 'text'),
    ],
  },
  {
    id: 'system-design-doc-retries', title: "Deadlines, retry budgets and jitter",
    body: [
      `<p>Use a request deadline across the full call path and fit any retry within the remaining time. Retry transient failures only when the action is safe to repeat. Choose one layer to retry when possible, cap attempts and apply backoff with jitter to spread retries over time. This model shows the worst-case number of leaf calls if every layer uses its full allotment. <a href="https://sre.google/sre-book/addressing-cascading-failures/">Google SRE on cascading failures</a>.</p>`,
      TRY(`const requestLayers = 3;
const attemptsPerLayer = 3;

const layeredLeafAttempts = attemptsPerLayer ** requestLayers;
const singleRetryLayerAttempts = attemptsPerLayer;

console.log("Maximum leaf attempts with retries at each layer:", layeredLeafAttempts);
console.log("Maximum leaf attempts with one retrying layer:", singleRetryLayerAttempts);`),
    ],
  },
  {
    id: 'system-design-doc-overload', title: "Backpressure, rate limits and failure isolation",
    body: [
      `<p>Bound the amount of work accepted into each pool. Apply backpressure when producers can slow down and reject excess work early when they cannot. Rate limits protect budgets assigned to callers. Concurrency limits protect busy resources. Isolate expensive background work so it cannot exhaust interactive capacity.</p>`,
      CODE(`Overload policy

Caller quota reached → 429; include Retry-After when known.
Interactive service saturated → bounded queue or 503.
Bulk export jobs → separate pool and concurrency limit.
Optional suggestions → omit while core requests recover.`, 'text'),
    ],
  },
]);

addDocs('system-design', "Reliability and worked interview cases", [
  {
    id: 'system-design-doc-observability', title: "Signals that reveal user impact",
    body: [
      `<p>Use metrics for trends and alerts, traces for cross-service latency, and logs for event detail. Track traffic, errors, latency and saturation. Let user-visible symptoms drive paging. Group metric labels by bounded dimensions and keep unique request IDs in logs or traces.</p>`,
      CODE(`Seat-hold signals

Page: fast burn of the hold success SLO.
Investigate: hold duration, datastore lock waits, queue age.
Trace: API → transaction → response.
Log fields: request ID, operation and outcome.
Metric labels: region, operation and outcome.`, 'text'),
    ],
  },
  {
    id: 'system-design-doc-slo', title: "SLIs, SLOs and error budgets",
    body: [
      `<p>An SLI measures a service behavior. An SLO sets a target for that indicator over a window. Define eligible events and the conditions for a good event before calculating the error budget. This example uses the request count as the denominator and expresses the target in basis points. <a href="https://sre.google/sre-book/service-level-objectives/">Google SRE on service-level objectives</a>.</p>`,
      TRY(`const eligibleRequests = 2_000_000;
const objectiveBasisPoints = 9_990;
const badRequests = 1_500;

const budget = Math.floor(eligibleRequests * (10_000 - objectiveBasisPoints) / 10_000);
console.log("Allowed bad requests:", budget);
console.log("Remaining bad requests:", budget - badRequests);
if (budget > 0) {
  console.log("Budget used (%):", (badRequests / budget * 100).toFixed(1));
}`),
    ],
  },
  {
    id: 'system-design-doc-recovery', title: "Disaster recovery objectives and restore drills",
    body: [
      `<p>Recovery time objective (RTO) is a target for how long recovery may take. Recovery point objective (RPO) is a target for how much recent data may be lost, measured in time. Test both by restoring a realistic copy, validating application reads and writes, and timing the full cutover. <a href="https://docs.aws.amazon.com/wellarchitected/latest/framework/rel-availability-and-recovery-objectives.html">AWS recovery objectives</a>.</p>`,
      TRY(`const incidentMinute = 120;
const latestRecoveredWriteMinute = 116;
const serviceHealthyMinute = 138;

const rpoTargetMinutes = 5;
const rtoTargetMinutes = 20;
const lossWindowMinutes = incidentMinute - latestRecoveredWriteMinute;
const downtimeMinutes = serviceHealthyMinute - incidentMinute;

console.log("Data-loss window (min):", lossWindowMinutes, "RPO met:", lossWindowMinutes <= rpoTargetMinutes);
console.log("Downtime (min):", downtimeMinutes, "RTO met:", downtimeMinutes <= rtoTargetMinutes);`),
    ],
  },
  {
    id: 'system-design-doc-shortener', title: "Worked interview case: URL shortener",
    body: [
      `<p>Assume redirects are common and link creation is less frequent. Define link ownership, expiry, and whether links can change. A key-value lookup supports the redirect path. Enforce uniqueness on generated keys, including custom aliases. Cache popular links with freshness limits and collect analytics on an independent path.</p>`,
      CODE(`Create → Link API → authoritative key → destination record
Redirect → cache lookup → store on miss → redirect response
Click event → analytics queue → aggregation

Decision: editable links use temporary redirects and short cache lifetimes.
Failure case: cache unavailable; bound traffic to the link store.`, 'text'),
    ],
  },
  {
    id: 'system-design-doc-seatbooking', title: "Worked interview case: seat booking",
    body: [
      `<p>Design around the invariant that a seat can be confirmed only once per show. Use a transactional conditional write for acquisition, a named expiry for holds and an idempotency record for confirmation. Browse views can use a replica if freshness is bounded. If confirmation involves a separate payment service, track pending outcomes and reconcile retries.</p>`,
      CODE(`Browse → replica or cache, within the freshness contract
Hold → primary conditional write, reject if held by another customer
Confirm → verify hold ownership and expiry, transition atomically
Expiry → release only the matching hold that remains unconfirmed

Deep dive: two buyers race for seat B12. Only one state change commits.`, 'text'),
    ],
  },
  {
    id: 'system-design-doc-notifications', title: "Worked interview case: notification delivery",
    body: [
      `<p>Separate acceptance of a notification request from delivery by an external provider. Persist a notification ID, channel, preference decision and delivery state. Isolate channel workers, constrain provider concurrency and use bounded retries. Use provider idempotency keys and delivery callbacks where available.</p>`,
      CODE(`Business event → outbox → queue → preference check
  → channel worker → provider → delivery callback
  → durable status update

Failure case: provider accepted the send before a timeout.
Retry with the same provider idempotency key or reconcile the outcome.`, 'text'),
    ],
  },
]);
