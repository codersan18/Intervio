// Spring Boot 4.0 reference. Start with the Maven project on the first page.
addDocs('spring-boot', "Application setup and configuration", [
  {
    id: 'spring-boot-doc-start', title: "Start a Spring Boot application",
    body: [
      `<p>The starter parent manages dependency and plugin versions. The MVC starter supplies Spring MVC and an embedded web server. <code>@SpringBootApplication</code> enables auto-configuration and scans the application's package and its descendants. This guide uses Spring Boot 4.0.10 with Java 17 and Maven. <a href="https://docs.spring.io/spring-boot/4.0/system-requirements.html">Spring Boot system requirements</a>.</p>`,
      `<p>Save the first listing as <code>pom.xml</code> and the second as <code>src/main/java/example/bootguide/DemoApplication.java</code>. Run <code>mvn spring-boot:run</code>, then request <code>http://localhost:8080/hello</code> for a JSON greeting. Stop it with Ctrl+C. Run <code>mvn package</code> to build the executable JAR and <code>java -jar target/boot-guide-0.0.1-SNAPSHOT.jar</code> to launch it. Use this Maven project for the remaining examples.</p>`,
      CODE(`<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>4.0.10</version>
    <relativePath/>
  </parent>
  <groupId>example</groupId>
  <artifactId>boot-guide</artifactId>
  <version>0.0.1-SNAPSHOT</version>
  <properties>
    <java.version>17</java.version>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-webmvc</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-actuator</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-webmvc-test</artifactId>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-data-jpa</artifactId>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-data-jpa-test</artifactId>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-security</artifactId>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-security-test</artifactId>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>com.h2database</groupId>
      <artifactId>h2</artifactId>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>org.flywaydb</groupId>
      <artifactId>flyway-core</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>
  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>`, 'xml'),
      CODE(`package example.bootguide;

import java.util.Map;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@SpringBootApplication
public class DemoApplication {
    public static void main(String[] args) {
        SpringApplication.run(DemoApplication.class, args);
    }
}

@RestController
class HelloController {
    @GetMapping("/hello")
    Map<String, String> hello() {
        return Map.of("message", "Hello, Spring Boot!");
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-wiring', title: "Beans and constructor injection",
    body: [
      `<p>Spring creates beans and supplies their dependencies. With one constructor, a component can usually omit <code>@Autowired</code>. Explicit <code>@Bean</code> methods are useful when you want to configure an object directly or adapt a third-party class.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/wiring/WiringTest.java</code> and run <code>mvn -Dtest=WiringTest test</code>.</p>`,
      CODE(`package example.wiring;

import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;

import static org.assertj.core.api.Assertions.assertThat;

class WiringTest {
    @Configuration(proxyBeanMethods = false)
    @Import(Greeter.class)
    static class Config {
        @Bean
        Greeting greeting() {
            return name -> "Hello, " + name;
        }
    }

    interface Greeting {
        String format(String name);
    }

    static class Greeter {
        private final Greeting greeting;

        Greeter(Greeting greeting) {
            this.greeting = greeting;
        }

        String welcome(String name) {
            return greeting.format(name);
        }
    }

    @Test
    void injectsTheGreetingThroughTheConstructor() {
        try (var context = new AnnotationConfigApplicationContext(Config.class)) {
            assertThat(context.getBean(Greeter.class).welcome("Ada")).isEqualTo("Hello, Ada");
        }
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-autoconfig', title: "Conditional auto-configuration",
    body: [
      `<p>Auto-configuration registers beans when suitable classes, properties or beans are available. Defaults can back off when user configuration supplies the same service. Use the condition evaluation report, for example with <code>--debug</code>, to see which conditions matched.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/autoconfig/AutoConfigurationTest.java</code> and run <code>mvn -Dtest=AutoConfigurationTest test</code>.</p>`,
      CODE(`package example.autoconfig;

import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Bean;

import static org.assertj.core.api.Assertions.assertThat;

class AutoConfigurationTest {
    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withConfiguration(AutoConfigurations.of(GreetingAutoConfiguration.class));

    record Greeting(String value) {}

    @AutoConfiguration
    static class GreetingAutoConfiguration {
        @Bean
        @ConditionalOnMissingBean(Greeting.class)
        Greeting defaultGreeting() {
            return new Greeting("Hello");
        }
    }

    @Test
    void suppliesADefault() {
        runner.run(context -> assertThat(context.getBean(Greeting.class).value())
                .isEqualTo("Hello"));
    }

    @Test
    void backsOffWhenTheApplicationSuppliesAGreeting() {
        runner.withBean(Greeting.class, () -> new Greeting("Welcome"))
                .run(context -> assertThat(context.getBean(Greeting.class).value())
                        .isEqualTo("Welcome"));
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-properties', title: "External configuration and typed binding",
    body: [
      `<p>Use <code>@ConfigurationProperties</code> for a group of settings. Register the type with <code>@EnableConfigurationProperties</code> or configuration properties scanning. Supply values from properties files, environment variables or arguments. Choose one clear override source per deployment and keep credentials in a secret store.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/properties/PropertiesTest.java</code> and run <code>mvn -Dtest=PropertiesTest test</code>.</p>`,
      CODE(`package example.properties;

import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Configuration;

import static org.assertj.core.api.Assertions.assertThat;

class PropertiesTest {
    @ConfigurationProperties("catalog")
    record CatalogProperties(Duration timeout, int limit) {}

    @Configuration(proxyBeanMethods = false)
    @EnableConfigurationProperties(CatalogProperties.class)
    static class Config {}

    @Test
    void bindsDurationAndLimit() {
        new ApplicationContextRunner().withUserConfiguration(Config.class)
                .withPropertyValues("catalog.timeout=2s", "catalog.limit=25")
                .run(context -> {
                    var settings = context.getBean(CatalogProperties.class);
                    assertThat(settings.timeout()).isEqualTo(Duration.ofSeconds(2));
                    assertThat(settings.limit()).isEqualTo(25);
                });
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-profiles', title: "Profiles and environment-specific beans",
    body: [
      `<p>Profiles change which beans or config documents are active. Activate a profile with <code>spring.profiles.active</code> through external configuration. Keep routine numeric or text differences in properties. Use profiles when environments need a different set of beans.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/profiles/ProfilesTest.java</code> and run <code>mvn -Dtest=ProfilesTest test</code>.</p>`,
      CODE(`package example.profiles;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import static org.assertj.core.api.Assertions.assertThat;

class ProfilesTest {
    record Message(String value) {}

    @Configuration(proxyBeanMethods = false)
    static class Config {
        @Bean
        @Profile("local")
        Message localMessage() {
            return new Message("Local catalog");
        }
    }

    @Test
    void registersTheBeanOnlyForTheLocalProfile() {
        var runner = new ApplicationContextRunner().withUserConfiguration(Config.class);
        runner.run(context -> assertThat(context).doesNotHaveBean(Message.class));
        runner.withInitializer(context -> context.getEnvironment().setActiveProfiles("local"))
                .run(context -> assertThat(context.getBean(Message.class).value())
                        .isEqualTo("Local catalog"));
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-lifecycle', title: "Bean scopes and cleanup",
    body: [
      `<p>Singleton scope provides one bean instance per bean definition in an application context. A singleton can serve several requests at once, so guard mutable shared state. Register cleanup for resources your bean owns. Spring calls managed singleton destruction callbacks when the context closes.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/lifecycle/LifecycleTest.java</code> and run <code>mvn -Dtest=LifecycleTest test</code>.</p>`,
      CODE(`package example.lifecycle;

import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import static org.assertj.core.api.Assertions.assertThat;

class LifecycleTest {
    static class CacheHandle implements AutoCloseable {
        boolean closed;

        @Override
        public void close() {
            closed = true;
        }
    }

    @Configuration(proxyBeanMethods = false)
    static class Config {
        @Bean(destroyMethod = "close")
        CacheHandle handle() {
            return new CacheHandle();
        }
    }

    @Test
    void sharesTheSingletonAndClosesItWithTheContext() {
        CacheHandle handle;
        try (var context = new AnnotationConfigApplicationContext(Config.class)) {
            handle = context.getBean(CacheHandle.class);
            assertThat(context.getBean(CacheHandle.class)).isSameAs(handle);
            assertThat(handle.closed).isFalse();
        }
        assertThat(handle.closed).isTrue();
    }
}`, 'java'),
    ],
  },
]);

addDocs('spring-boot', "HTTP APIs and security", [
  {
    id: 'spring-boot-doc-routes', title: "Controllers, HTTP methods and response status",
    body: [
      `<p>A controller method maps an HTTP method and route to a response. Use <code>@PathVariable</code> for resource identifiers and <code>ResponseEntity</code> when status or headers vary. Return 404 for a missing resource and 200 with the representation when it exists.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/routes/RoutesTest.java</code> and run <code>mvn -Dtest=RoutesTest test</code>.</p>`,
      CODE(`package example.routes;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class RoutesTest {
    @RestController
    static class BookController {
        @GetMapping("/books/{id}")
        ResponseEntity<Map<String, Object>> book(@PathVariable long id) {
            if (id != 1) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(Map.of("id", id, "title", "Spring in Practice"));
        }
    }

    @Test
    void distinguishesAnExistingBookFromAMissingBook() throws Exception {
        var mvc = MockMvcBuilders.standaloneSetup(new BookController()).build();
        mvc.perform(get("/books/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Spring in Practice"));
        mvc.perform(get("/books/2")).andExpect(status().isNotFound());
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-validation', title: "Request DTOs and Bean Validation",
    body: [
      `<p>Use a request DTO to define the fields that callers can submit. Annotate fields with Jakarta Bean Validation constraints and enable request-body validation with <code>@Valid</code>. Check business rules, such as inventory and permissions, in the service that owns them.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/validation/ValidationTest.java</code> and run <code>mvn -Dtest=ValidationTest test</code>.</p>`,
      CODE(`package example.validation;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ValidationTest {
    record NewBook(@NotBlank String title) {}

    @RestController
    static class BookController {
        @PostMapping("/book-previews")
        Map<String, String> preview(@Valid @RequestBody NewBook input) {
            return Map.of("title", input.title().strip());
        }
    }

    @Test
    void rejectsABlankTitleAndAcceptsAValidOne() throws Exception {
        var mvc = MockMvcBuilders.standaloneSetup(new BookController()).build();
        mvc.perform(post("/book-previews").contentType(MediaType.APPLICATION_JSON)
                        .content("{\\"title\\":\\" \\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/book-previews").contentType(MediaType.APPLICATION_JSON)
                        .content("{\\"title\\":\\"Spring in Practice\\"}"))
                .andExpect(status().isOk());
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-errors', title: "Exception advice and Problem Details",
    body: [
      `<p>Use <code>@RestControllerAdvice</code> to translate expected failures consistently across controllers. Spring's <code>ProblemDetail</code> represents RFC 9457 problem responses. Use meaningful status codes and stable error identifiers when clients need them. Keep internal exception details in server logs.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/errors/ProblemDetailTest.java</code> and run <code>mvn -Dtest=ProblemDetailTest test</code>.</p>`,
      CODE(`package example.errors;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ProblemDetailTest {
    static class BookUnavailable extends RuntimeException {}

    @RestController
    static class BookController {
        @GetMapping("/reserved-book")
        void reservedBook() {
            throw new BookUnavailable();
        }
    }

    @RestControllerAdvice
    static class ApiErrors {
        @ExceptionHandler(BookUnavailable.class)
        ProblemDetail unavailable() {
            return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
                    "The book is already reserved.");
        }
    }

    @Test
    void returnsTheConflictAsAProblemResponse() throws Exception {
        var mvc = MockMvcBuilders.standaloneSetup(new BookController())
                .setControllerAdvice(new ApiErrors()).build();
        mvc.perform(get("/reserved-book"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("The book is already reserved."));
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-pagination', title: "Pagination and bounded API responses",
    body: [
      `<p>Choose deterministic ordering and a maximum page size. Offset pagination can drift if rows are inserted or deleted between requests. A cursor based on stable sort columns can help when navigating results that change frequently.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/pagination/PaginationTest.java</code> and run <code>mvn -Dtest=PaginationTest test</code>.</p>`,
      CODE(`package example.pagination;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;

class PaginationTest {
    @RestController
    static class BookController {
        @GetMapping("/titles")
        List<String> titles(@RequestParam(defaultValue = "0") int page,
                            @RequestParam(defaultValue = "2") int size) {
            int limit = Math.max(1, Math.min(size, 25));
            long offset = (long) Math.max(page, 0) * limit;
            return List.of("Almanac", "Cookbook", "Field Guide").stream()
                    .sorted()
                    .skip(offset)
                    .limit(limit)
                    .toList();
        }
    }

    @Test
    void returnsTheRequestedPageInStableOrder() throws Exception {
        var mvc = MockMvcBuilders.standaloneSetup(new BookController()).build();
        mvc.perform(get("/titles").param("page", "1").param("size", "2"))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0]").value("Field Guide"));
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-security', title: "Security filter chains and authorization",
    body: [
      `<p>Authentication establishes identity. Authorization checks whether that identity can perform an operation. In Spring Security, a <code>SecurityFilterChain</code> scopes rules to requests. Keep rules explicit, including the fallback, and test permitted and denied cases.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/security/AuthorizationTest.java</code> and run <code>mvn -Dtest=AuthorizationTest test</code>.</p>`,
      CODE(`package example.security;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;
import org.springframework.test.context.web.WebAppConfiguration;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringJUnitConfig(AuthorizationTest.Config.class)
@WebAppConfiguration
class AuthorizationTest {
    @Configuration(proxyBeanMethods = false)
    @EnableWebMvc
    @EnableWebSecurity
    static class Config {
        @Bean
        SecurityFilterChain rules(HttpSecurity http) throws Exception {
            return http.authorizeHttpRequests(requests -> requests
                            .requestMatchers("/reports").hasRole("REPORTER")
                            .anyRequest().denyAll())
                    .httpBasic(Customizer.withDefaults())
                    .build();
        }

        @Bean
        InMemoryUserDetailsManager testUsers() {
            return new InMemoryUserDetailsManager();
        }

        @Bean
        ReportController reportController() {
            return new ReportController();
        }
    }

    @RestController
    static class ReportController {
        @GetMapping("/reports")
        String report() {
            return "Daily report";
        }
    }

    @Test
    void enforcesTheReportRole(@Autowired WebApplicationContext context) throws Exception {
        var mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        mvc.perform(get("/reports")).andExpect(status().isUnauthorized());
        mvc.perform(get("/reports").with(user("reader").roles("READER")))
                .andExpect(status().isForbidden());
        mvc.perform(get("/reports").with(user("reporter").roles("REPORTER")))
                .andExpect(status().isOk());
    }
}`, 'java'),
    ],
  },
  {
    id: 'spring-boot-doc-restclient', title: "Outbound HTTP with RestClient",
    body: [
      `<p><code>RestClient</code> is Spring's synchronous HTTP client. Configure the underlying HTTP client's timeouts to fit the request budget. Define how the application should handle remote 4xx and 5xx responses. This test binds a mock server to the builder and verifies the request without sending real traffic.</p>`,
      `<p>In the Maven project from the first page, save this file as <code>src/test/java/example/restclient/RestClientTest.java</code> and run <code>mvn -Dtest=RestClientTest test</code>.</p>`,
      CODE(`package example.restclient;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class RestClientTest {
    @Test
    void readsTheCatalogStatus() {
        var builder = RestClient.builder().baseUrl("https://catalog.example");
        var server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://catalog.example/status"))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess("ready", MediaType.TEXT_PLAIN));

        String status = builder.build().get().uri("/status").retrieve().body(String.class);

        assertThat(status).isEqualTo("ready");
        server.verify();
    }
}`, 'java'),
    ],
  },
]);
