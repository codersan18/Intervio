// REST and HTTP examples are excerpts for reading and copying.
addDocs('api-design', 'REST and HTTP fundamentals', [
  {
    id: 'api-doc-resources', title: 'Resources, representations and stateless requests',
    body: [
      `<p>Model the domain as resources such as orders and shipments. A URI identifies a resource, and a representation carries its current information in a format such as JSON. A stateless API request carries the context needed to process it. The service can still persist orders, account data and authorization policies.</p>`,
      CODE(`GET /v1/orders/ord_42 HTTP/1.1
Host: api.example.test
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json

{"id":"ord_42","state":"pending"}`, 'http'),
    ],
  },
  {
    id: 'api-doc-methods', title: 'HTTP methods, safety and idempotency',
    body: [
      `<p>Safe methods such as GET and HEAD are intended for reading. PUT and DELETE can change state and are idempotent by HTTP semantics. Repeating the same request has the same intended effect, though the response may differ. PUT supplies the desired resource state. PATCH requests partial modification, with idempotency depending on the patch operation. POST submits data for resource-specific processing.</p>`,
      CODE(`DELETE /v1/orders/ord_42
First response: 204 No Content
Later response: 404 Not Found
Final state after each request: the order is absent.`, 'text'),
      `<p><a href="https://www.rfc-editor.org/rfc/rfc9110.html#name-methods">RFC 9110 HTTP methods</a></p>`,
    ],
  },
  {
    id: 'api-doc-status', title: 'Status codes for API responses',
    body: [
      `<p>Use <code>201</code> when a resource has been created and <code>202</code> when processing has been accepted and remains pending. A <code>204</code> response has no content. Use <code>400</code> for a malformed request, <code>409</code> for a conflict with current resource state, and <code>422</code> when well-formed content fails semantic validation. <code>503</code> signals temporary unavailability.</p>`,
      CODE(`HTTP/1.1 202 Accepted
Content-Type: application/json

{"jobId":"job_18","status":"queued","statusUrl":"/v1/jobs/job_18"}`, 'http'),
    ],
  },
  {
    id: 'api-doc-errors', title: 'Structured errors with Problem Details',
    body: [
      `<p>Use <code>application/problem+json</code> for a consistent error body. A stable problem type helps the client decide what to do. Human-readable details can explain the specific issue. Keep internal diagnostics in server logs and return only information appropriate for the caller.</p>`,
      CODE(`HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{
  "type": "https://api.example.test/problems/invalid-quantity",
  "title": "Invalid quantity",
  "status": 422,
  "detail": "Quantity must be between 1 and 20."
}`, 'http'),
      `<p><a href="https://www.rfc-editor.org/rfc/rfc9457.html">RFC 9457 Problem Details for HTTP APIs</a></p>`,
    ],
  },
  {
    id: 'api-doc-pagination', title: 'Filtering, sorting and pagination',
    body: [
      `<p>Offset pagination is simple for small or stable collections. For a large changing collection, use a cursor that represents a position in a deterministic sort, such as creation time followed by a unique order ID. Limit page size, keep filters consistent between pages, and treat the cursor as opaque in clients. Document whether pages reflect a snapshot or ongoing changes.</p>`,
      CODE(`GET /v1/orders?state=paid&limit=2

{
  "items": [{"id":"ord_42"},{"id":"ord_39"}],
  "nextCursor": "cursor_4j2"
}

GET /v1/orders?state=paid&limit=2&cursor=cursor_4j2`, 'text'),
    ],
  },
  {
    id: 'api-doc-caching', title: 'Caching, ETags and conditional requests',
    body: [
      `<p>Cache directives describe who may reuse a response and when. A client can send <code>If-None-Match</code> with an earlier ETag to revalidate a cached GET response. If the selected representation still matches, the server can return <code>304</code> without a body. A write using <code>If-Match</code> and a strong ETag can prevent a lost update. A failed precondition returns <code>412</code>.</p>`,
      CODE(`GET /v1/orders/ord_42 HTTP/1.1
Host: api.example.test
If-None-Match: "order-42-v7"

HTTP/1.1 304 Not Modified
ETag: "order-42-v7"
Cache-Control: private, max-age=30`, 'http'),
      `<p><a href="https://www.rfc-editor.org/rfc/rfc9111.html">RFC 9111 HTTP Caching</a></p>`,
    ],
  },
]);

addDocs('api-design', 'Contracts and API security', [
  {
    id: 'api-doc-idempotency-keys', title: 'Idempotency keys for writes',
    body: [
      `<p>A client can reuse a key for the same logical POST after a timeout. The API defines the key's scope, retention and replay behavior. Bind the key to the caller, operation and request fingerprint. Make claiming the key and recording the result consistent with the write so concurrent repeats cannot both succeed. Document how a different payload with the same key is handled.</p>`,
      CODE(`POST /v1/orders HTTP/1.1
Host: api.example.test
Content-Type: application/json
Idempotency-Key: order-submit-01
Content-Length: 34

{"productId":"sku_7","quantity":2}`, 'http'),
    ],
  },
  {
    id: 'api-doc-openapi', title: 'Describing a contract with OpenAPI',
    body: [
      `<p>An OpenAPI description records operations, request inputs, response schemas and authentication requirements. Use it in reviews, generated documentation and contract checks. Match the description to the deployed behavior, including common failure responses.</p>`,
      CODE(`openapi: 3.1.0
info:
  title: Orders API
  version: 1.0.0
paths:
  /v1/orders/{id}:
    get:
      operationId: getOrder
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        "200":
          description: Order found
        "404":
          description: Order unavailable to this caller`, 'yaml'),
      `<p><a href="https://spec.openapis.org/oas/v3.1.0.html">OpenAPI 3.1 specification</a></p>`,
    ],
  },
  {
    id: 'api-doc-versioning', title: 'Compatible changes and versioning',
    body: [
      `<p>A change is compatible when existing clients keep working under the contract. Renaming a field, changing its meaning or making an optional request field required can break clients. Adding a response field is generally safe only if the contract allows unknown fields. Publish migration guidance and an overlap window for breaking changes.</p>`,
      CODE(`GET /v1/orders/ord_42 → {"id":"ord_42","state":"paid"}
GET /v2/orders/ord_42 → {"id":"ord_42","payment":{"state":"paid"}}`, 'text'),
    ],
  },
  {
    id: 'api-doc-auth', title: 'Authentication, authorization and token roles',
    body: [
      `<p>Authentication identifies the principal. Authorization checks which resource and operation that principal may access. OAuth 2.0 provides delegated access, while OpenID Connect adds an identity layer. APIs use access tokens intended for the resource server. When a token is a JWT, verify the signature and required claims against trusted configuration. Never rely on merely decoding it.</p>`,
      CODE(`GET /v1/orders/ord_42 HTTP/1.1
Host: api.example.test
Authorization: Bearer <access-token>`, 'http'),
      `<p><a href="https://openid.net/specs/openid-connect-core-1_0.html">OpenID Connect Core specification</a></p>`,
    ],
  },
  {
    id: 'api-doc-request-validation', title: 'Validation and resource access checks',
    body: [
      `<p>Validate the request's shape and allowed field values, then enforce business rules. For every object read or write, check that the authenticated caller can access that object. Resolve account or tenant scope from verified identity and policy. Validate again wherever another entry point can change the same data.</p>`,
      CODE(`Read order:
  Authenticate caller.
  Validate the order ID.
  Find the order within the caller's authorized tenant scope.
  Check permission for the requested operation.
  Return the fields this caller is allowed to read.`, 'text'),
    ],
  },
  {
    id: 'api-doc-rate-limits', title: 'Rate limits and overload responses',
    body: [
      `<p>Rate limits bound the work one caller can generate. A token bucket refills at a steady rate and allows a short burst up to its capacity. Apply limits by a meaningful identity or workload. Use <code>429</code> for a caller's rate limit and document whether the response includes <code>Retry-After</code>. A service-wide overload can warrant <code>503</code>.</p>`,
      CODE(`HTTP/1.1 429 Too Many Requests
Retry-After: 15
Content-Type: application/problem+json

{"title":"Request limit reached","status":429}`, 'http'),
    ],
  },
]);
