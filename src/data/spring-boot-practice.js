// Configuration exercises for Spring Boot application.properties files.
(() => {
  const leftTrim = value => value.replace(/^[ \t\f]+/, '');
  const unescape = value => value.replace(/\\(?:u([0-9a-fA-F]{4})|(.))/g, (_, unicode, escaped) => {
    if (unicode) return String.fromCharCode(parseInt(unicode, 16));
    if (escaped === 'u') throw new Error('A Unicode escape needs four hexadecimal digits.');
    return ({ t: '\t', r: '\r', n: '\n', f: '\f' })[escaped] ?? escaped;
  });
  const continued = line => /(^|[^\\])(?:\\\\)*\\$/.test(line);

  function readDocuments(code) {
    const lines = code.split(/\r\n?|\n/);
    const documents = [new Map()];
    for (let index = 0; index < lines.length; index++) {
      let line = lines[index];
      if ((line === '#---' || line === '!---') &&
          !lines[index - 1]?.startsWith(line[0]) && !lines[index + 1]?.startsWith(line[0])) {
        documents.push(new Map());
        continue;
      }

      line = leftTrim(line);
      if (!line || /^[#!]/.test(line)) continue;
      while (continued(line)) {
        line = line.slice(0, -1);
        if (index + 1 === lines.length) break;
        line += leftTrim(lines[++index]);
      }
      const [, key, value] = line.match(/^((?:\\.|[^\\ \t\f=:])*)[ \t\f]*(?:[=:][ \t\f]*)?(.*)$/);
      documents.at(-1).set(unescape(key), unescape(value));
    }
    return documents;
  }

  const property = (label, key, expected) => [label, ([base]) => base.get(key) === expected];
  const accepts = (label, key, values) => [label, ([base]) => values.includes(base.get(key))];
  const exposure = ([base]) => (base.get('management.endpoints.web.exposure.include') ?? '')
    .split(',').map(endpoint => endpoint.trim()).filter(Boolean);

  const exercise = (id, title, difficulty, tags, description, hint, starter, solution, checks) => ({
    id: 'spring-boot-' + id,
    title, difficulty, tags, description, hint, checks,
    starter: { 'spring-boot': starter },
    solution: { 'spring-boot': solution },
  });

  const problems = [
    exercise(
      'external-config', 'Configure a port with a fallback', 'Easy', ['External configuration', 'Placeholders'],
      '<p>Set the application name to <code>catalog-service</code>. Read the HTTP port from the <code>APP_PORT</code> environment variable and use <code>8080</code> when it is absent.</p>',
      'Look for spring.application.name and server.port. Spring Boot placeholders use a colon to separate a property name from its fallback.',
      '# application.properties\nspring.application.name=demo\nserver.port=8080',
      'spring.application.name=catalog-service\nserver.port=${APP_PORT:8080}',
      [
        property('The application name is catalog-service', 'spring.application.name', 'catalog-service'),
        property('The HTTP port reads APP_PORT with an 8080 fallback', 'server.port', '${APP_PORT:8080}'),
      ]
    ),
    exercise(
      'typed-properties', 'Bind catalog settings', 'Easy', ['ConfigurationProperties', 'Typed values'],
      '<p>A catalog bean binds the prefix <code>catalog</code>. Set its <code>timeout</code> duration to two seconds using <code>2s</code>, <code>2000ms</code> or <code>PT2S</code>. Set <code>max-items</code> to <code>25</code> and <code>enabled</code> to <code>true</code>.</p>',
      'Give each setting a key starting with catalog. Include a time unit on the duration.',
      'catalog.timeout=30s\ncatalog.max-items=100\ncatalog.enabled=false',
      'catalog.timeout=2s\ncatalog.max-items=25\ncatalog.enabled=true',
      [
        accepts('The timeout represents two seconds', 'catalog.timeout', ['2s', '2000ms', 'PT2S']),
        property('The catalog limit is 25', 'catalog.max-items', '25'),
        property('The catalog is enabled', 'catalog.enabled', 'true'),
      ]
    ),
    exercise(
      'logging-profile', 'Override logging in a development profile', 'Medium', ['Profiles', 'Logging'],
      '<p>Keep the root logging level at <code>INFO</code> by default. In a second document in the same file, activate the <code>dev</code> profile and override the root level to <code>DEBUG</code>. The exercise checks for exactly one default document and one dev document.</p>',
      'Separate the documents with #--- on its own line, then use spring.config.activate.on-profile in the second document.',
      'logging.level.root=DEBUG',
      'logging.level.root=INFO\n#---\nspring.config.activate.on-profile=dev\nlogging.level.root=DEBUG',
      [
        ['The base document sets INFO and applies by default', ([base]) =>
          base.get('logging.level.root') === 'INFO' &&
          !base.has('spring.config.activate.on-profile') && !base.has('spring.config.activate.on-cloud-platform')],
        ['A second document applies only to dev', documents =>
          documents.length === 2 && documents[1].get('spring.config.activate.on-profile') === 'dev' &&
          !documents[1].has('spring.config.activate.on-cloud-platform')],
        ['The dev document overrides the root level to DEBUG', ([, dev]) => dev?.get('logging.level.root') === 'DEBUG'],
      ]
    ),
    exercise(
      'actuator', 'Configure health endpoints for operations', 'Medium', ['Actuator', 'Health probes'],
      '<p>Assume the Actuator starter is installed. Configure web exposure for only <code>health</code> and <code>info</code>, enable health probes, and explicitly set health details to <code>never</code>.</p>',
      'Use management.endpoints.web.exposure.include for the comma-separated list. Probe and detail settings are under management.endpoint.health.',
      'management.endpoints.web.exposure.include=health\nmanagement.endpoint.health.probes.enabled=false',
      'management.endpoints.web.exposure.include=health,info\nmanagement.endpoint.health.probes.enabled=true\nmanagement.endpoint.health.show-details=never',
      [
        ['The web exposure list contains exactly health and info', documents => {
          const endpoints = new Set(exposure(documents));
          return endpoints.size === 2 && endpoints.has('health') && endpoints.has('info');
        }],
        property('Liveness and readiness probes are enabled', 'management.endpoint.health.probes.enabled', 'true'),
        property('Health responses are set to omit component details', 'management.endpoint.health.show-details', 'never'),
      ]
    ),
    exercise(
      'datasource', 'Configure migrations and a connection pool', 'Medium', ['DataSource', 'Flyway', 'Hibernate'],
      '<p>Assume the JDBC, Flyway, and JPA starters are installed and the application uses HikariCP. Read the datasource URL from <code>DB_URL</code> without a fallback. Enable Flyway, set Hibernate to <code>validate</code> the schema, and cap the connection pool at <code>10</code>.</p>',
      'Set the datasource URL and Hikari maximum size under spring.datasource. Flyway migrates the schema and Hibernate checks it.',
      'spring.datasource.url=jdbc:h2:mem:demo\nspring.jpa.hibernate.ddl-auto=update',
      'spring.datasource.url=${DB_URL}\nspring.flyway.enabled=true\nspring.jpa.hibernate.ddl-auto=validate\nspring.datasource.hikari.maximum-pool-size=10',
      [
        property('The datasource URL uses DB_URL with no fallback', 'spring.datasource.url', '${DB_URL}'),
        property('Flyway is explicitly enabled', 'spring.flyway.enabled', 'true'),
        property('Hibernate validates the schema', 'spring.jpa.hibernate.ddl-auto', 'validate'),
        property('The maximum Hikari pool size is 10', 'spring.datasource.hikari.maximum-pool-size', '10'),
      ]
    ),
    exercise(
      'upload-limits', 'Limit multipart uploads', 'Easy', ['Spring MVC', 'Multipart'],
      '<p>For an MVC application, explicitly enable multipart handling. Set the per-file limit to <code>5MB</code> and the total request limit to <code>10MB</code>.</p>',
      'Use the spring.servlet.multipart prefix. The file size and request size are separate limits.',
      'spring.servlet.multipart.max-file-size=20MB\nspring.servlet.multipart.max-request-size=20MB',
      'spring.servlet.multipart.enabled=true\nspring.servlet.multipart.max-file-size=5MB\nspring.servlet.multipart.max-request-size=10MB',
      [
        property('Multipart handling is explicitly enabled', 'spring.servlet.multipart.enabled', 'true'),
        property('Each file is limited to 5MB', 'spring.servlet.multipart.max-file-size', '5MB'),
        property('The whole request is limited to 10MB', 'spring.servlet.multipart.max-request-size', '10MB'),
      ]
    ),
  ];

  window.SpringPractice = {
    problems,
    grade(code, { id, checks }) {
      try {
        const documents = readDocuments(code);
        if (id !== 'spring-boot-logging-profile' && documents.length !== 1) {
          return { ok: false, error: 'Keep these settings in a single properties document.' };
        }
        return { ok: true, results: checks.map(([label, test]) => ({ label, pass: Boolean(test(documents)) })) };
      } catch (error) {
        return { ok: false, error: error.message };
      }
    },
  };
})();
