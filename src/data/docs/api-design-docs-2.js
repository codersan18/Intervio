// Microservice design and operations examples.
addDocs('api-design', 'Microservice boundaries and data', [
  {
    id: 'api-doc-boundaries', title: 'Service boundaries and data ownership',
    body: [
      `<p>Choose boundaries around business capabilities that can evolve independently. Give each service ownership of its write model and expose contracts for other services to use. A modular monolith can enforce many of the same boundaries within one deployable application. Split deployment when independent changes, scaling or ownership justify the network and operational costs.</p>`,
      CODE(`Orders owns order lifecycle and order records.
Inventory owns stock counts and reservations.
Payments owns payment attempts and provider references.
Each service exposes the operations or events its consumers need.`, 'text'),
    ],
  },
  {
    id: 'api-doc-communication', title: 'HTTP, gRPC and asynchronous messaging',
    body: [
      `<p>Synchronous HTTP or gRPC suits a request that needs an immediate answer. gRPC can supply generated interfaces from a schema. Messaging suits work that can finish later, including fan-out and buffering. Distinguish a command asking a consumer to do work from an event describing an outcome. Give each network hop a deadline or a durable handoff.</p>`,
      CODE(`Synchronous query: Orders asks Inventory for current availability.
Asynchronous command: Orders requests an inventory reservation.
Asynchronous event: Inventory reports that stock was reserved.`, 'text'),
    ],
  },
  {
    id: 'api-doc-delivery', title: 'Message delivery, ordering and deduplication',
    body: [
      `<p>At-least-once delivery allows a broker to deliver a message again after a failure. Use a stable event ID and commit the consumer's deduplication record atomically with its local effects where possible. For an external side effect, use its idempotency mechanism or reconcile the result. Scope ordering to a stream, partition or aggregate when the broker provides that guarantee.</p>`,
      CODE(`{
  "id": "evt_812",
  "type": "OrderPlaced",
  "orderId": "ord_42",
  "orderVersion": 3,
  "data": {"productId":"sku_7","quantity":2}
}`, 'json'),
    ],
  },
  {
    id: 'api-doc-outbox', title: 'Transactional outbox',
    body: [
      `<p>Saving a business record and publishing to a broker are separate writes. An outbox makes the business update and the intent to publish one local transaction. A relay publishes committed outbox records. If publish succeeds and the relay crashes before recording progress, it may publish again, so consumers should handle duplicates.</p>`,
      CODE(`BEGIN;
INSERT INTO orders (id, state) VALUES ('ord_42', 'pending');
INSERT INTO outbox (event_id, event_type, order_id)
VALUES ('evt_812', 'OrderPlaced', 'ord_42');
COMMIT;

-- A relay reads committed outbox rows and publishes them.`, 'sql'),
      `<p><a href="https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html">AWS guidance on the transactional outbox</a></p>`,
    ],
  },
  {
    id: 'api-doc-saga', title: 'Sagas and compensation',
    body: [
      `<p>A saga coordinates local transactions across services. Orchestration uses a coordinator to track transitions. Choreography lets services react to events. On a failed step, a compensating action can undo the business effect of an earlier step. Store progress durably and plan for failed or repeated compensation.</p>`,
      CODE(`1. Orders creates a pending order.
2. Inventory reserves stock.
3. Payments attempts authorization.
4. On success, Orders confirms the order.
5. On failure, Inventory releases the reservation and Orders cancels.`, 'text'),
      `<p><a href="https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/saga.html">AWS guidance on sagas</a></p>`,
    ],
  },
  {
    id: 'api-doc-consistency', title: 'Eventual consistency and read models',
    body: [
      `<p>A read model can combine events from several services to answer a query efficiently. Updates arrive after the source transaction, so consumers can temporarily see older state. Design for duplicates and stale events, and show the user a pending state when that delay matters. Use an authoritative service for operations that must enforce a current invariant.</p>`,
      CODE(`Order service commits order version 3.
Dashboard projection still shows version 2.
The event consumer applies version 3.
A later duplicate of version 2 leaves the projection at version 3.`, 'text'),
    ],
  },
]);

addDocs('api-design', 'Resilience and operations', [
  {
    id: 'api-doc-deadlines', title: 'Deadlines, retries and backoff',
    body: [
      `<p>A request deadline bounds the total time the caller is willing to wait. Pass a remaining time budget to dependencies, cap retries and retry only when the operation can tolerate repeats and the error is likely transient. Use backoff with jitter to spread retry traffic. Assign retry responsibility deliberately so retries across layers do not multiply.</p>`,
      CODE(`Client deadline: 800 ms.
Dependency call timeout: up to 250 ms, limited by time remaining.
Retry: at most once for a transient, replay-safe failure.
Budget remaining after backoff: too small → return the available result.`, 'text'),
    ],
  },
  {
    id: 'api-doc-circuit-breaker', title: 'Circuit breakers and bulkheads',
    body: [
      `<p>A circuit breaker stops sending normal traffic to a failing dependency after a threshold is reached. It later allows limited probes to check recovery. A bulkhead reserves independent resource pools or concurrency budgets so one dependency or workload cannot exhaust capacity for the others. Both patterns work alongside timeouts.</p>`,
      CODE(`Closed: send requests and track recent failures.
Open: fail fast or use an acceptable fallback.
Half-open: allow a limited number of recovery probes.
Bulkhead: separate concurrency limits for payment and reporting calls.`, 'text'),
    ],
  },
  {
    id: 'api-doc-gateway', title: 'API gateways and service-side policies',
    body: [
      `<p>A gateway can route public requests, apply shared policies and enforce edge quotas. Keep the resource-specific authorization and business invariants with the service that owns them. Bound request fan-out and propagate deadlines and trace context through any gateway aggregation calls.</p>`,
      CODE(`Client → Gateway → Orders
  Gateway: public routing and client quota
  Orders: permission to read this order and order-specific validation`, 'text'),
    ],
  },
  {
    id: 'api-doc-observability', title: 'Logs, metrics and distributed traces',
    body: [
      `<p>Use metrics to see request rates, errors and latency over time. Logs record individual events, and traces show how one request moves through components. Propagate trace context across network boundaries so related spans can be connected. Keep credentials and unnecessary personal data out of telemetry.</p>`,
      CODE(`Trace: create order
  Gateway: 480 ms total
  Orders: 450 ms total
    Insert order and outbox record: 20 ms
    Inventory availability call: 390 ms`, 'text'),
      `<p><a href="https://www.w3.org/TR/trace-context/">W3C Trace Context specification</a></p>`,
    ],
  },
  {
    id: 'api-doc-health', title: 'Readiness, liveness and graceful shutdown',
    body: [
      `<p>Readiness indicates whether an instance should receive traffic. Liveness indicates whether the process can continue or should be restarted. A transient dependency outage often belongs in a readiness decision only when it makes the instance unable to serve useful work. During shutdown, stop accepting new work, allow bounded draining, and release resources.</p>`,
      CODE(`Deploy new instance → wait until ready → route traffic.
Drain old instance → mark it unready → finish in-flight work within a deadline.
For a message consumer, acknowledge work only after its durable effects succeed.`, 'text'),
    ],
  },
  {
    id: 'api-doc-contract-testing', title: 'Contract testing and safe rollouts',
    body: [
      `<p>Unit tests cover local rules, integration tests cover real dependencies, and contract tests check required behavior at a service boundary. Verify that old and new versions can overlap during rollout. Use additive schema changes first, deploy consumers that can read both versions, migrate existing data if needed, and remove the old shape after its consumers have moved.</p>`,
      CODE(`Phase 1: Add the optional delivery window field.
Phase 2: Deploy readers that handle records with or without it.
Phase 3: Begin writing it and backfill older records if needed.
Phase 4: Tighten the contract once readers and writers are ready.`, 'text'),
    ],
  },
]);
