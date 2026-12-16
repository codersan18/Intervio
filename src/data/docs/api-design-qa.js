// REST APIs & Microservices interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('api-design', 'REST and HTTP semantics', [
  QA(B, 'What is the difference between a resource and its representation?',
    `<p>A resource is the thing identified by a URI, such as an order. A representation is the information transferred about it, such as a JSON document selected for a response.</p>`),
  QA(B, 'How do safe and idempotent HTTP methods differ?',
    `<p>A safe method is intended for reading. An idempotent method has the same intended effect when an identical request is repeated. GET is both safe and idempotent. DELETE is idempotent and can change state.</p>`),
  QA(B, 'When would you return 201, 202 or 204?',
    `<p>Return <code>201</code> when creation has completed, often with a <code>Location</code> header identifying the new resource. Return <code>202</code> when work has been accepted for later processing and provide a way to check progress. Return <code>204</code> for a successful response with no content.</p>`),
  QA(I, 'When do 409, 412 and 422 make sense?',
    `<p><code>409</code> describes a conflict with current resource state. <code>412</code> means an explicit request precondition failed, such as an <code>If-Match</code> validator. <code>422</code> fits well-formed content that fails semantic validation.</p>`),
  QA(I, 'Is DELETE still idempotent if the second response is 404?',
    `<p>Yes. Idempotency concerns the intended effect. After both requests the resource is absent. The status can change to reflect whether this particular request removed an existing resource.</p>`),
  QA(I, 'How does a client use an ETag for revalidation?',
    `<p>Store the ETag alongside the representation. Send it in <code>If-None-Match</code> on the next GET. For a match, reuse the cached representation after a <code>304</code>. Otherwise, use the new representation and validator from the response.</p>`),
  QA(A, 'How do you prevent two clients from overwriting each other’s updates?',
    `<p>Return a strong validator for the selected representation and require it with <code>If-Match</code> on writes. Compare the validator and perform the write atomically. If the validator is stale, return <code>412</code> so the client can reload and reconcile changes.</p>`),
]);

addQA('api-design', 'API contracts and request handling', [
  QA(B, 'What belongs in an OpenAPI description?',
    `<p>Document paths, methods, parameters, request and response schemas, authentication requirements and error responses. Use it to communicate the contract and to check whether code and consumers honor it.</p>`),
  QA(B, 'How do authentication and authorization differ?',
    `<p>Authentication establishes the caller's identity. Authorization decides whether that identity is permitted to perform a particular action on a particular resource.</p>`),
  QA(I, 'When is cursor pagination a better fit than offset pagination?',
    `<p>Use a cursor for a large collection or a collection receiving frequent writes, where a moving offset can repeat or skip rows. Choose a stable sort and a unique tie-breaker. Document what happens when rows change between requests.</p>`),
  QA(I, 'What makes an API change backward-compatible?',
    `<p>Existing valid clients can continue to send their requests and interpret responses as the contract promises. Adding an optional field can be compatible when clients tolerate unknown fields. Removing a field or narrowing allowed values can require a migration.</p>`),
  QA(I, 'When should an API return 401 or 403?',
    `<p>Use <code>401</code> when the request lacks valid authentication credentials and include the applicable authentication challenge. Use <code>403</code> when the server refuses the operation, commonly because the caller lacks permission. An API may use <code>404</code> to avoid revealing a protected resource's existence.</p>`),
  QA(A, 'What if two identical POST requests with the same idempotency key arrive at once?',
    `<p>Ensure a single request claims the key using a unique constraint or equivalent atomic coordination. Record the request fingerprint and result, and return or expose the same logical outcome to the duplicate. Treat a different payload under the same key according to the documented conflict rule.</p>`),
  QA(A, 'How would you design a public endpoint’s rate limit?',
    `<p>Choose a key and budget that reflect who consumes capacity. A token bucket allows controlled bursts and limits the long-term rate. Define the behavior across instances, return <code>429</code> when the caller exceeds the allowance, and provide retry guidance if the service can estimate it.</p>`),
]);

addQA('api-design', 'Service boundaries and distributed data', [
  QA(B, 'When would you choose a modular monolith before microservices?',
    `<p>Choose a modular monolith when a single deployment keeps development, testing and transactions simpler. Split a capability into a service when independent releases, load patterns or team ownership justify the extra network and operational cost.</p>`),
  QA(B, 'When is asynchronous messaging a good fit?',
    `<p>Use it when a caller can proceed before the work finishes, when work needs durable buffering, or when several consumers react to one event. Plan how the caller learns the final status.</p>`),
  QA(I, 'Why should services own their data?',
    `<p>Ownership lets a service enforce its invariants and change storage independently. Other services should depend on published contracts such as APIs or events. Shared writes to the same tables couple deployments and can bypass the owner's rules.</p>`),
  QA(I, 'How can a consumer handle at-least-once delivery?',
    `<p>Use a stable event ID and record successful processing alongside the consumer's local update in one transaction. If the event triggers an external action, use that dependency's idempotency mechanism or reconcile its result before repeating it.</p>`),
  QA(I, 'What is the difference between a command and an event?',
    `<p>A command requests work from a responsible component, such as ReserveInventory. An event records something that happened, such as InventoryReserved. Multiple consumers may react to the event independently.</p>`),
  QA(A, 'What happens if an outbox relay publishes and then crashes?',
    `<p>The event can be published again because the relay might not have committed its progress. Preserve the same event ID on retries and make consumers idempotent. The outbox keeps the intent to publish durable and consistent with the business write.</p>`),
  QA(A, 'How would you handle a failure in the middle of an order saga?',
    `<p>Read the durable saga state to find completed steps. Retry a transient failure within policy. For a permanent failure, run the compensations that apply, such as releasing stock. Track outstanding compensations and provide a recovery path if they repeatedly fail.</p>`),
]);

addQA('api-design', 'Resilience, testing and observability', [
  QA(B, 'What is a downstream timeout for?',
    `<p>A timeout bounds how long the caller waits. It limits how long slow dependencies occupy capacity and gives the caller a chance to fail, retry within budget or return a fallback.</p>`),
  QA(B, 'How do metrics, logs and traces complement one another?',
    `<p>Metrics summarize system behavior across requests. Logs describe individual events. A distributed trace connects work across services so you can see latency and failures along one request path.</p>`),
  QA(I, 'When should you retry a failure from another service?',
    `<p>Retry when the failure is likely transient, the operation is replay-safe and time remains. Honor server retry guidance where applicable, add backoff and jitter, and cap attempts. After a timeout on an unsafe write, reconcile the result or use an idempotency key before repeating it.</p>`),
  QA(I, 'How do circuit breakers and bulkheads help under failure?',
    `<p>A circuit breaker avoids sending more normal traffic to a dependency that is persistently failing, then probes for recovery. A bulkhead caps the resources one dependency or workload can use so the rest can keep operating.</p>`),
  QA(I, 'What is the difference between readiness and liveness checks?',
    `<p>Readiness tells the platform which instances should receive traffic. Liveness signals whether a process needs to be restarted. Use a bounded shutdown process to drain requests once an instance is no longer ready.</p>`),
  QA(A, 'How do you keep retries from multiplying through a service chain?',
    `<p>Give the request an end-to-end deadline, pass the remaining budget through the chain and choose where retries occur. Cap attempts, apply jitter and measure retry volume. Retrying independently at each layer can multiply downstream calls during an outage.</p>`),
  QA(A, 'How would you roll out a breaking change while old service versions still run?',
    `<p>Introduce a shape that old and new consumers can read, deploy compatible readers first, and migrate the producers and stored data. Use contract checks and telemetry to confirm adoption. Remove the old shape after callers have moved and the rollback plan allows it.</p>`),
]);
})();
