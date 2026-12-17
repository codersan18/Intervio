// System design reference with worked examples and JavaScript calculators.
addDocs('system-design', "Requirements, estimates and architecture", [
  {
    id: 'system-design-doc-scope', title: "Frame the interview and define requirements",
    body: [
      `<p>Start with the user journey and the business rule that must hold when two requests race. Agree on scale, freshness, availability, and a latency target at a named percentile. Declare what you will cover, then spend the deep dive on the hardest requirement.</p>`,
      CODE(`Seat-booking interview

Core flows: browse a show, hold a seat, confirm the booking.
Invariant: each show seat has at most one confirmed booking.
Target: p95 hold response under 250 ms at 500 holds/second.
Read freshness: the seat map can lag by up to 5 seconds.
Deep dive: concurrent holds, expiry, and confirmation retries.`, 'text'),
    ],
  },
  {
    id: 'system-design-doc-capacity', title: "Estimate traffic, bandwidth and storage",
    body: [
      `<p>Convert daily volume to average requests per second. Name your peak multiplier, write fraction, payload size, retention and any replication or index overhead. This model uses decimal GB and counts only stored payload bytes. Play with the assumptions to see which ones drive the design.</p>`,
      TRY(`const dailyUsers = 2_000_000;
const requestsPerUser = 12;
const peakMultiplier = 4;
const writeFraction = 0.10;
const bytesPerWrite = 800;
const retentionDays = 30;

const requestsPerDay = dailyUsers * requestsPerUser;
const averageRps = requestsPerDay / 86_400;
const dailyStoredGb = requestsPerDay * writeFraction * bytesPerWrite / 1e9;

console.log("Average requests/s:", averageRps.toFixed(0));
console.log("Peak requests/s to plan for:", Math.ceil(averageRps * peakMultiplier));
console.log("Payload GB/day:", dailyStoredGb.toFixed(2));
console.log("Retained payload GB:", (dailyStoredGb * retentionDays).toFixed(1));`),
    ],
  },
  {
    id: 'system-design-doc-latency', title: "Latency percentiles and in-flight work",
    body: [
      `<p>p95 is a threshold at or below which roughly 95% of observed requests complete. Measure end-to-end latency to verify the user-visible target. Treat downstream time allocations as engineering budgets and measure realized tails under load. For a stable flow, Little’s Law estimates mean work in the system as throughput times mean time in the system. <a href="https://ocw.mit.edu/courses/1-225j-transportation-flow-systems-fall-2002/55cc67c8b32d96052f72a4a7ead51393_lec8queues.pdf#page=6">MIT notes on Little’s Law</a>.</p>`,
      TRY(`const requestsPerSecond = 800;
const meanLatencyMs = 150;
const endToEndDeadlineMs = 300;
const allocationsMs = [30, 90, 100, 40];

const meanInFlight = requestsPerSecond * meanLatencyMs / 1_000;
const allocatedMs = allocationsMs.reduce((sum, time) => sum + time, 0);

console.log("Mean in-flight requests:", meanInFlight.toFixed(0));
console.log("Deadline reserve (ms):", endToEndDeadlineMs - allocatedMs);`),
    ],
  },
  {
    id: 'system-design-doc-contracts', title: "Shape APIs around retry and failure behavior",
    body: [
      `<p>Define the main inputs, success responses, error responses and deadlines. For retryable writes, scope an idempotency key to the caller and operation. Save the completed outcome with the key and reject reuse for a different payload. Use the resource endpoint to let a caller check uncertain outcomes.</p>`,
      CODE(`POST /holds
Idempotency-Key: 14d8…
{ "showId": "sh7", "seatId": "B12" }

201 Created → holdId, expiresAt
409 Conflict → seat already held, or key reused with different input
GET /holds/{holdId} → status and expiry`, 'text'),
    ],
  },
  {
    id: 'system-design-doc-architecture', title: "Draw the main request and data flows",
    body: [
      `<p>Give each component a job. Walk through one read and one write, naming the authoritative store and any delayed projections. Mark the synchronous boundary that determines response latency, then point out how clients observe work completed asynchronously.</p>`,
      CODE(`Client
  → Load balancer → Booking API → Primary database
                                       ├─ Seats and holds
                                       └─ Outbox records
                                             ↓
                                     Relay → Queue → Notification worker

Hold creation completes after the database commit.
Notification state can be checked separately.`, 'text'),
    ],
  },
  {
    id: 'system-design-doc-balancing', title: "Load balancing and capacity after failure",
    body: [
      `<p>Distribute traffic across healthy instances and measure each instance’s sustainable capacity at the desired latency. Include deployment and failure scenarios when sizing. This simplified model uses equal-sized zones, whole-zone failure and a safe per-instance capacity measured in a load test.</p>`,
      TRY(`const peakRps = 1_200;
const safeRpsPerInstance = 300;
const zones = 2;
const unavailableZones = 1;

const instancesPerZone = Math.ceil(
  peakRps / ((zones - unavailableZones) * safeRpsPerInstance)
);

console.log("Instances per zone:", instancesPerZone);
console.log("Total instances:", zones * instancesPerZone);
console.log("Capacity after zone loss (requests/s):",
  (zones - unavailableZones) * instancesPerZone * safeRpsPerInstance);`),
    ],
  },
]);

addDocs('system-design', "Storage, consistency and caching", [
  {
    id: 'system-design-doc-invariants', title: "Design the data model around business invariants",
    body: [
      `<p>Start from the reads and writes the product needs. Use a transaction and a database constraint to protect rules that must hold under concurrency. Keep one authoritative record for the current seat state and store reservation history independently when you need an audit trail.</p>`,
      CODE(`show_seat
  primary key: (show_id, seat_id)
  state: available | held | confirmed
  active_hold_id, hold_expires_at

Hold transaction
  Update only an available row or an expired hold.
  Exactly one updated row means the hold was acquired.
  Persist the caller's idempotency outcome in the same transaction.`, 'text'),
    ],
  },
  {
    id: 'system-design-doc-indexes', title: "Indexes, access patterns and cursor pagination",
    body: [
      `<p>Design indexes around important predicates and ordering. For queries scoped to an account, an index beginning with account ID can support an ordered scan. Use a unique tie-breaker when timestamps collide. A cursor encodes the final sort tuple so the next page can continue from it. Measure performance with realistic data distributions.</p>`,
      CODE(`-- PostgreSQL, with non-null created_at and id
CREATE INDEX orders_account_created_id_idx
    ON orders (account_id, created_at DESC, id DESC);

SELECT id, created_at, status
FROM orders
WHERE account_id = $1
  AND (created_at, id) < ($2, $3)
ORDER BY created_at DESC, id DESC
LIMIT $4;`, 'sql'),
    ],
  },
  {
    id: 'system-design-doc-replicas', title: "Replication, lag and read-your-writes",
    body: [
      `<p>A primary can send changes to replicas asynchronously. Replica reads can add capacity and may lag behind acknowledged writes. Route freshness-sensitive reads to the primary or use a replica known to have applied a suitable version. A newly promoted replica may lack acknowledged changes if replication was behind.</p>`,
      CODE(`1. Confirm hold h1 on the primary at version 104.
2. A read replica has applied changes through 102.
3. Route this caller's confirmation read to the primary
   or wait for a replica that has reached at least 104.
4. Browse pages can read replicas within the agreed freshness bound.`, 'text'),
    ],
  },
  {
    id: 'system-design-doc-shards', title: "Sharding, skew and rebalancing",
    body: [
      `<p>Shards own different subsets of data. Choose a key that fits high-volume lookups and distributes requests and bytes. A single hot key can dominate a well-distributed hash range. Plan migrations with copy, catch-up, verification and a controlled ownership handoff.</p>`,
      CODE(`Candidate partition keys

account_id     Local account history; large accounts can become hotspots.
hash(order_id) Good distribution for ID reads; account history crosses shards.

Measure per-shard throughput and tail latency.
Keep one write authority per key during a migration.`, 'text'),
    ],
  },
  {
    id: 'system-design-doc-consistency', title: "Consistency guarantees during a partition",
    body: [
      `<p>A linearizable read observes the latest completed write in a single order consistent with real time. During a network partition in the CAP model, a replicated system cannot guarantee both linearizability and a successful response for every request reaching a non-failing node. Choose behavior per operation. <a href="https://dspace.mit.edu/entities/publication/dfcb6512-af44-4fc9-8e8b-1a8f28f1b53a">Gilbert and Lynch on CAP</a>.</p>`,
      CODE(`Network partition between region A and region B

Seat confirmation: serve writes only through the elected authority.
Unavailable side: fail or redirect operations that require that authority.
Public catalogue: serve a recent local copy within the freshness limit.`, 'text'),
    ],
  },
  {
    id: 'system-design-doc-cache', title: "Cache-aside, invalidation and load",
    body: [
      `<p>With cache-aside, try the cache, fetch authoritative data on a miss, and populate the cache. Choose a TTL based on acceptable staleness. On writes, update the source of truth and invalidate the cached entry. Invalidation can race with cache fills, so use versioning when freshness matters. Coalesce concurrent misses for hot keys. <a href="https://learn.microsoft.com/azure/architecture/patterns/cache-aside">Azure Architecture Center on cache-aside</a>.</p>`,
      TRY(`const readsPerSecond = 10_000;
const normalHitRate = 0.97;
const degradedHitRate = 0.75;

function originReads(hitRate) {
  return Math.round(readsPerSecond * (1 - hitRate));
}

console.log("Normal origin reads/s:", originReads(normalHitRate));
console.log("Degraded origin reads/s:", originReads(degradedHitRate));
console.log("Cold-cache origin reads/s:", originReads(0));`),
    ],
  },
]);
