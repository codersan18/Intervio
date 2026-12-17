// Spring Boot interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('spring-boot', "Application setup and configuration", [
  QA(B, "What does Spring Boot add to Spring Framework?",
    `<p>Spring Framework supplies tools such as dependency injection and Spring MVC. Boot adds convention-based configuration, starters, executable packaging and operational features. You can still configure the underlying Spring components directly.</p>`),
  QA(B, "What does a starter dependency provide?",
    `<p>A starter brings together dependencies for a capability such as MVC or data access. Boot's dependency management aligns compatible versions. The starter can also bring modules whose auto-configuration activates when its conditions match.</p>`),
  QA(B, "Why prefer constructor injection for required dependencies?",
    `<p>A constructor makes required collaborators visible and enables creation of a complete object at once. Tests can instantiate that object with explicit collaborators. With one constructor, a Spring component normally needs no autowiring annotation on it.</p>`),
  QA(I, "How does conditional auto-configuration back off?",
    `<p>Many auto-configured defaults use conditions on the classpath, properties or existing bean definitions. A missing-bean condition lets application configuration provide the same service before Boot chooses its default. The condition report helps explain the result.</p>`),
  QA(I, "When would you use ConfigurationProperties instead of individual Value injections?",
    `<p>Use configuration properties when settings form a group with a shared prefix. A typed object supports binding, defaults, validation and straightforward tests of the settings together.</p>`),
  QA(I, "How do profiles and configuration properties work together?",
    `<p>Profiles control which beans and config documents are active. Properties supply settings such as an endpoint URL or timeout. Use ordinary external settings for routine value differences and profiles for genuinely different wiring.</p>`),
  QA(A, "What should you consider before putting mutable state in a singleton bean?",
    `<p>One instance can receive concurrent calls. Prefer keeping per-request state in method arguments or request-scoped objects. If shared state is necessary, design its synchronization and lifecycle explicitly.</p>`),
]);

addQA('spring-boot', "HTTP APIs and security", [
  QA(B, "How does RestController differ from Controller?",
    `<p>RestController combines Controller with ResponseBody semantics, so handlers write return values to the response using message converters. A regular MVC controller can return a view name unless response-body behavior is requested.</p>`),
  QA(B, "Where should input validation happen in a Spring API?",
    `<p>Validate basic request shape and field constraints at the controller boundary, typically through a DTO and Valid. Check business rules and resource permissions in the layer that owns the operation.</p>`),
  QA(I, "How do you make API error responses consistent across controllers?",
    `<p>Use controller advice with exception handlers that map expected failures to HTTP status codes and a stable body such as Problem Details. Include actionable client information and keep sensitive diagnostic data in logs.</p>`),
  QA(I, "How do authentication and authorization relate to HTTP 401 and 403?",
    `<p>Authentication establishes the caller's identity. Authorization checks whether that identity may perform the operation. An API commonly uses 401 when valid authentication is required and 403 when access is refused.</p>`),
  QA(I, "What is the difference between CORS and CSRF protection?",
    `<p>CORS controls which browser origins may read responses across origins. CSRF protection checks that a state-changing request is authorized by the user's application session when a browser automatically attaches credentials. Configure and test each mechanism according to how the client authenticates.</p>`),
  QA(A, "How do you keep pagination stable as data changes?",
    `<p>Use deterministic ordering with a unique tie-breaker. Offset pagination can skip or repeat results when rows move between pages. A cursor based on the last sort key can make navigation more consistent for a frequently changing dataset.</p>`),
  QA(A, "What should you set on an outbound RestClient call path?",
    `<p>Configure connection and response timeouts on the underlying HTTP client, and give the operation an overall request budget. Decide how to map remote status codes to local outcomes. Limit retries to operations that are safe to retry.</p>`),
]);

addQA('spring-boot', "Persistence and transactions", [
  QA(B, "What does JdbcTemplate do for a data-access method?",
    `<p>It manages JDBC resources, binds parameters, maps results and translates SQL exceptions. Application code still owns the query, its performance and the business meaning of its results.</p>`),
  QA(B, "What does a Spring Data JPA repository provide?",
    `<p>It generates implementation code for repository operations and can derive simple queries from method names. Use explicit queries or projections when the required fetch plan or query shape needs tighter control.</p>`),
  QA(I, "Where should you place a transaction boundary?",
    `<p>Put it around a complete business operation so related writes commit or roll back together. Keep external calls and slow work outside the transaction when they can be separated safely.</p>`),
  QA(I, "Why might Transactional have no effect on a call within the same bean?",
    `<p>In Spring's default proxy mode, the interceptor runs when a call goes through the proxy. A method calling another method on the same target normally bypasses the proxy. Move the operation across a bean boundary or use an explicit transaction template.</p>`),
  QA(I, "How should you evolve a schema managed by Flyway?",
    `<p>Add a new migration with a new version and test it against the existing schema. Applied migrations stay consistent with recorded history and checksums. Coordinate changes with application versions that will be deployed together.</p>`),
  QA(A, "What causes the N+1 query problem in a JPA endpoint?",
    `<p>One query loads a set of parent entities, and accessing a lazy association can issue an additional query for each parent. Review the emitted SQL and fetch the data needed for that operation with a projection, fetch join or entity graph when appropriate.</p>`),
  QA(A, "Why keep a unique constraint if the service checks for duplicates?",
    `<p>Concurrent callers can both pass a pre-check and then attempt the same write. The database constraint enforces uniqueness atomically. Translate the resulting duplicate error at an appropriate service or HTTP boundary.</p>`),
]);

addQA('spring-boot', "Testing and operating Spring Boot", [
  QA(B, "When is a plain unit test enough for a Spring application?",
    `<p>Use it when the behavior lives in a class and can be checked using regular inputs and collaborators. Start a Spring context when the test needs configuration, framework dispatch, a proxy or application wiring.</p>`),
  QA(B, "What does Spring Boot Actuator provide?",
    `<p>Actuator exposes operational information such as health and metrics through configured management endpoints. Choose what to expose and secure access according to the deployment's needs.</p>`),
  QA(I, "How do WebMvcTest, DataJpaTest and SpringBootTest differ?",
    `<p>WebMvcTest focuses on MVC behavior. DataJpaTest focuses on entities, repositories and persistence configuration. SpringBootTest loads the application context and can start an embedded server when the test needs real HTTP.</p>`),
  QA(I, "What is the difference between liveness and readiness?",
    `<p>Liveness answers whether a process should be restarted. Readiness answers whether it should receive traffic now. An unavailable shared dependency can make a process unready while leaving it capable of recovering without a restart.</p>`),
  QA(I, "Why do high-cardinality metric tags cause problems?",
    `<p>Every distinct combination of tag values can create a time series. Request or user IDs can produce excessive memory and storage use. Put those identifiers in logs or traces and keep metric labels bounded.</p>`),
  QA(A, "How do you diagnose an auto-configuration that did not activate?",
    `<p>Inspect the condition evaluation report for unmatched class, property or bean conditions. Check the starter dependencies and effective properties, then reproduce the expected behavior with a focused context test.</p>`),
  QA(A, "How would you validate a new API before rolling it out?",
    `<p>Test business logic in isolation, exercise routing, validation and authorization through MVC tests, and add a few full application checks for real wiring and startup. Verify migration compatibility and check service health and error metrics during rollout.</p>`),
]);
})();
