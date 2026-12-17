// Spring Boot 4.0 reference. Start with the Maven project on the first page.
addDocs('spring-boot', "Persistence and transactions", [
  {
    id: 'spring-boot-doc-jdbc', title: "JdbcTemplate and parameterized SQL",
    body: [
      `<p><code>JdbcTemplate</code> manages JDBC resources, maps query results and translates SQL exceptions into Spring data-access exceptions. Bind input values as parameters. Choose allowed sort columns explicitly if the application needs to construct an identifier.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/jdbc/JdbcTest.java</code> and run <code>mvn -Dtest=JdbcTest test</code>.</p>`,
      CODE(`package example.jdbc;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseBuilder;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseType;

import static org.assertj.core.api.Assertions.assertThat;

class JdbcTest {
    @Test
    void bindsAValueAndMapsTheResult() {
        var database = new EmbeddedDatabaseBuilder().setType(EmbeddedDatabaseType.H2)
                .generateUniqueName(true).build();
        try {
            var jdbc = new JdbcTemplate(database);
            jdbc.execute("create table books (id bigint primary key, title varchar(120))");
            jdbc.update("insert into books (id, title) values (?, ?)", 1L, "A Reader's Guide");

            var titles = jdbc.queryForList("select title from books where id = ?",
                    String.class, 1L);
            assertThat(titles).containsExactly("A Reader's Guide");
        } finally {
            database.shutdown();
        }
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-jpa', title: "Entities and Spring Data JPA repositories",
    body: [
      `<p>An entity maps Java state to persistent data. A repository can derive queries from method names, such as <code>findByTitle</code>. Keep API DTOs independent of persistence entities and load the data each operation needs. <code>@DataJpaTest</code> focuses on the persistence layer and rolls back these test transactions by default.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/jpa/RepositoryTest.java</code> and run <code>mvn -Dtest=RepositoryTest test</code>.</p>`,
      CODE(`package example.jpa;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.test.context.ContextConfiguration;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ContextConfiguration(classes = RepositoryTest.Config.class)
class RepositoryTest {
    @Configuration(proxyBeanMethods = false)
    @EntityScan(basePackageClasses = Book.class)
    @EnableJpaRepositories(basePackageClasses = Books.class)
    static class Config {}

    @Test
    void findsOnlyBooksWithTheRequestedTitle(@Autowired Books books) {
        books.saveAllAndFlush(List.of(new Book("Poems"), new Book("Atlas")));

        assertThat(books.findByTitle("Atlas")).extracting(Book::title).containsExactly("Atlas");
    }
}

interface Books extends JpaRepository<Book, Long> {
    List<Book> findByTitle(String title);
}

@Entity
class Book {
    @Id
    @GeneratedValue
    private Long id;
    private String title;

    protected Book() {}

    Book(String title) {
        this.title = title;
    }

    String title() {
        return title;
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-transactions', title: "Transaction boundaries and rollback",
    body: [
      `<p>Place a transaction around a complete business operation. In Spring's usual proxy mode, <code>@Transactional</code> takes effect when the call goes through the proxy. This test uses <code>TransactionTemplate</code> to show the boundary directly and verifies that a runtime exception rolls back the write.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/transactions/TransactionsTest.java</code> and run <code>mvn -Dtest=TransactionsTest test</code>.</p>`,
      CODE(`package example.transactions;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseBuilder;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseType;
import org.springframework.transaction.support.TransactionTemplate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class TransactionsTest {
    @Test
    void rollsBackBothWritesWhenTheBusinessOperationFails() {
        var database = new EmbeddedDatabaseBuilder().setType(EmbeddedDatabaseType.H2)
                .generateUniqueName(true).build();
        try {
            var jdbc = new JdbcTemplate(database);
            var transactions = new TransactionTemplate(new DataSourceTransactionManager(database));
            jdbc.execute("create table holds (id bigint primary key)");

            assertThatThrownBy(() -> transactions.executeWithoutResult(status -> {
                jdbc.update("insert into holds (id) values (?)", 1L);
                jdbc.update("insert into holds (id) values (?)", 2L);
                throw new IllegalStateException("Reservation unavailable");
            })).isInstanceOf(IllegalStateException.class);

            assertThat(jdbc.queryForObject("select count(*) from holds", Long.class)).isZero();
        } finally {
            database.shutdown();
        }
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-migrations', title: "Versioned migrations with Flyway",
    body: [
      `<p>Versioned migrations change the schema and record an applied version. With the Spring Boot Flyway starter, put SQL files such as <code>V1__create_books.sql</code> in <code>src/main/resources/db/migration</code>. Add a new version for later changes. This test uses an equivalent Java migration and runs it twice against an embedded database.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/migrations/MigrationTest.java</code> and run <code>mvn -Dtest=MigrationTest test</code>.</p>`,
      CODE(`package example.migrations;

import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.migration.BaseJavaMigration;
import org.flywaydb.core.api.migration.Context;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseBuilder;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseType;

import static org.assertj.core.api.Assertions.assertThat;

class MigrationTest {
    public static class V1__CreateBooks extends BaseJavaMigration {
        @Override
        public void migrate(Context context) throws Exception {
            try (var statement = context.getConnection().createStatement()) {
                statement.execute("create table books (id bigint primary key)");
            }
        }
    }

    @Test
    void recordsTheMigrationAndDoesNotApplyItTwice() {
        var database = new EmbeddedDatabaseBuilder().setType(EmbeddedDatabaseType.H2)
                .generateUniqueName(true).build();
        try {
            var flyway = Flyway.configure().dataSource(database)
                    .javaMigrations(new V1__CreateBooks()).load();

            assertThat(flyway.migrate().migrationsExecuted).isEqualTo(1);
            assertThat(flyway.migrate().migrationsExecuted).isZero();
            assertThat(new JdbcTemplate(database)
                    .queryForObject("select count(*) from books", Long.class)).isZero();
        } finally {
            database.shutdown();
        }
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-constraints', title: "Database constraints and translated exceptions",
    body: [
      `<p>Application validation can report problems early, but the database must still enforce durable invariants such as uniqueness. A pre-insert lookup can race with another writer. Spring translates constraint failures to data-access exceptions so the service can map an expected duplicate to an appropriate outcome.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/constraints/ConstraintTest.java</code> and run <code>mvn -Dtest=ConstraintTest test</code>.</p>`,
      CODE(`package example.constraints;

import org.junit.jupiter.api.Test;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseBuilder;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseType;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ConstraintTest {
    @Test
    void enforcesTheUniqueBookCodeInTheDatabase() {
        var database = new EmbeddedDatabaseBuilder().setType(EmbeddedDatabaseType.H2)
                .generateUniqueName(true).build();
        try {
            var jdbc = new JdbcTemplate(database);
            jdbc.execute("create table books (id bigint primary key, code varchar(30) not null unique)");
            jdbc.update("insert into books (id, code) values (?, ?)", 1L, "atlas");

            assertThatThrownBy(() -> jdbc.update("insert into books (id, code) values (?, ?)",
                    2L, "atlas")).isInstanceOf(DuplicateKeyException.class);
            assertThat(jdbc.queryForObject("select count(*) from books", Long.class)).isEqualTo(1);
        } finally {
            database.shutdown();
        }
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-caching', title: "Caching, keys and invalidation",
    body: [
      `<p>The caching abstraction can reuse a method result for the same cache key. Select a cache provider with availability, size and expiration policies that match the application. Invalidate affected keys when data changes. In proxy mode, call an annotated method through its Spring-managed bean.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/caching/CachingTest.java</code> and run <code>mvn -Dtest=CachingTest test</code>.</p>`,
      CODE(`package example.caching;

import org.junit.jupiter.api.Test;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import static org.assertj.core.api.Assertions.assertThat;

class CachingTest {
    public static class Catalog {
        private int loads;

        @Cacheable("titles")
        public String title(long id) {
            loads++;
            return "Book " + id;
        }

        public int loads() {
            return loads;
        }
    }

    @EnableCaching
    @Configuration(proxyBeanMethods = false)
    static class Config {
        @Bean
        CacheManager cacheManager() {
            return new ConcurrentMapCacheManager("titles");
        }

        @Bean
        Catalog catalog() {
            return new Catalog();
        }
    }

    @Test
    void reusesTheResultForAnIdenticalKey() {
        try (var context = new AnnotationConfigApplicationContext(Config.class)) {
            var catalog = context.getBean(Catalog.class);
            assertThat(catalog.title(1)).isEqualTo("Book 1");
            assertThat(catalog.title(1)).isEqualTo("Book 1");
            assertThat(catalog.title(2)).isEqualTo("Book 2");
            assertThat(catalog.loads()).isEqualTo(2);
        }
    }
}`, 'java'),
    ],
  },
]);

addDocs('spring-boot', "Testing and operating Spring Boot", [
  {
    id: 'spring-boot-doc-unit', title: "Unit tests for application logic",
    body: [
      `<p>Unit tests can instantiate a class directly and exercise its outcomes without starting Spring. Check boundaries and invariants with concrete inputs. Use a Spring test when container behavior, proxying, configuration or framework integration is part of the behavior under test.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/unit/ShippingTest.java</code> and run <code>mvn -Dtest=ShippingTest test</code>.</p>`,
      CODE(`package example.unit;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class ShippingTest {
    static class ShippingPolicy {
        boolean isFree(int subtotalCents) {
            return subtotalCents >= 5000;
        }
    }

    @Test
    void appliesTheThresholdInclusively() {
        var policy = new ShippingPolicy();

        assertThat(policy.isFree(4999)).isFalse();
        assertThat(policy.isFree(5000)).isTrue();
        assertThat(policy.isFree(7500)).isTrue();
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-mvctest', title: "Controller slices with WebMvcTest",
    body: [
      `<p><code>@WebMvcTest</code> loads MVC components and configures MockMvc. Use it to exercise routing, validation, serialization and relevant filters without starting a server. Supply controller collaborators with test beans or <code>@MockitoBean</code>. <a href="https://docs.spring.io/spring-boot/4.0/reference/testing/spring-boot-applications.html">Spring Boot testing reference</a>.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/mvctest/MvcSliceTest.java</code> and run <code>mvn -Dtest=MvcSliceTest test</code>.</p>`,
      CODE(`package example.mvctest;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(MvcSliceTest.TitleController.class)
@ContextConfiguration(classes = MvcSliceTest.TitleController.class)
class MvcSliceTest {
    @RestController
    static class TitleController {
        @GetMapping("/title")
        Map<String, String> title() {
            return Map.of("title", "Atlas");
        }
    }

    @Test
    @WithMockUser
    void serializesTheControllerResult(@Autowired MockMvc mvc) throws Exception {
        mvc.perform(get("/title"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Atlas"));
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-integration', title: "Full application tests on a random port",
    body: [
      `<p><code>@SpringBootTest(webEnvironment = RANDOM_PORT)</code> starts the application and binds a local server without assuming a free fixed port. Use it for a small number of integration tests that cross framework boundaries. This test calls the real greeting endpoint from the first page.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/integration/BootHttpTest.java</code> and run <code>mvn -Dtest=BootHttpTest test</code>.</p>`,
      CODE(`package example.integration;

import example.bootguide.DemoApplication;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(classes = {DemoApplication.class, BootHttpTest.TestSecurity.class},
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class BootHttpTest {
    @LocalServerPort
    private int port;

    @TestConfiguration(proxyBeanMethods = false)
    static class TestSecurity {
        @Bean
        SecurityFilterChain testAccess(HttpSecurity http) throws Exception {
            return http.authorizeHttpRequests(requests -> requests
                    .requestMatchers("/hello").permitAll()
                    .anyRequest().denyAll()).build();
        }

        @Bean
        InMemoryUserDetailsManager testUsers() {
            return new InMemoryUserDetailsManager();
        }
    }

    @Test
    void returnsTheGreetingOverHttp() throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/hello"))
                .build();
        var response = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.body()).contains("Hello, Spring Boot!");
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-health', title: "Actuator, health and readiness",
    body: [
      `<p>The Actuator starter provides management endpoints, including <code>/actuator/health</code>. Health contributors report the state of components that matter to operations. A readiness check can depend on services required to handle traffic. Keep liveness independent of shared external dependencies that a restart cannot fix. <a href="https://docs.spring.io/spring-boot/4.0/reference/actuator/endpoints.html">Spring Boot Actuator endpoints</a>.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/health/HealthTest.java</code> and run <code>mvn -Dtest=HealthTest test</code>.</p>`,
      CODE(`package example.health;

import org.junit.jupiter.api.Test;
import org.springframework.boot.health.contributor.Health;
import org.springframework.boot.health.contributor.HealthIndicator;

import static org.assertj.core.api.Assertions.assertThat;

class HealthTest {
    private HealthIndicator catalogReadiness(boolean ready) {
        return () -> ready ? Health.up().build() : Health.down().build();
    }

    @Test
    void reportsWhetherTheCatalogCanServeRequests() {
        assertThat(catalogReadiness(true).health().getStatus().getCode()).isEqualTo("UP");
        assertThat(catalogReadiness(false).health().getStatus().getCode()).isEqualTo("DOWN");
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-metrics', title: "Micrometer counters and tags",
    body: [
      `<p>Use a counter for events and a timer for duration distributions. Choose bounded tag values such as operation and outcome so each measurement creates a manageable number of time series. Keep request IDs and user IDs in logs or traces.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/metrics/MetricsTest.java</code> and run <code>mvn -Dtest=MetricsTest test</code>.</p>`,
      CODE(`package example.metrics;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class MetricsTest {
    @Test
    void recordsEventsWithABoundedOutcomeTag() {
        var registry = new SimpleMeterRegistry();
        try {
            var accepted = Counter.builder("catalog.reservations")
                    .tag("outcome", "accepted")
                    .register(registry);

            accepted.increment();
            accepted.increment();

            assertThat(registry.get("catalog.reservations").tag("outcome", "accepted")
                    .counter().count()).isEqualTo(2.0);
        } finally {
            registry.close();
        }
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-logging', title: "Logging and request correlation",
    body: [
      `<p>Log meaningful business and operational events with consistent fields. A mapped diagnostic context can attach a correlation ID to logs on the current thread when the logging configuration renders it. Clear the value after the request and handle context explicitly when work crosses threads.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/logging/LoggingTest.java</code> and run <code>mvn -Dtest=LoggingTest test</code>.</p>`,
      CODE(`package example.logging;

import org.junit.jupiter.api.Test;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;

import static org.assertj.core.api.Assertions.assertThat;

class LoggingTest {
    @Test
    void removesTheCorrelationIdAfterTheOperation() {
        var logger = LoggerFactory.getLogger(LoggingTest.class);

        try (var ignored = MDC.putCloseable("requestId", "sample-42")) {
            logger.info("Catalog request completed");
            assertThat(MDC.get("requestId")).isEqualTo("sample-42");
        }

        assertThat(MDC.get("requestId")).isNull();
    }
}`, 'java'),
    ],
  },
]);
