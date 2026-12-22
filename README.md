<p align="center"><img src="src/icon.png" width="96" alt="Intervio logo"></p>

<h1 align="center">Intervio</h1>
<p align="center"><b>Free, open-source website for interview preparation.</b><br>
Learn coding languages · work out on coding problems · take AI mock interviews.</p>

<p align="center">
  <a href="https://codersan18.github.io/Intervio/"><b>🌐 Open Intervio → codersan18.github.io/Intervio</b></a>
</p>

No sign-up, no install — it runs entirely in your browser, on computers and phones.

---

## Features

### Technologies (26, grouped by area)
Short lessons for the technologies companies hire for, each ending with a quiz (nearly 700 questions in total).

- **JavaScript A–Z**: 42 lessons in 10 chapters (39 coding exercises, 200+ quiz questions), from the basics to regular expressions, dates, `this`, generators, Proxy, modules, promise patterns, browser APIs, memory, security, testing, design patterns and every ES2015–ES2025 feature.
- **Full language courses**: Python (14), TypeScript (9), SQL (11), Java (12), C# & .NET (12) and Go (12), from basics to interview-level topics such as closures, the event loop, generics, memory, concurrency and testing.
### Documentation & interview questions
Open **Docs & interview Q&A** (a grid of technologies you can filter by area), or the tabs on each technology's page:
- **Documentation**: a complete JavaScript reference in 104 short pages and 18 sections, read from A to Z with a searchable sidebar: basics, strings and numbers, arrays, dates and Math, loops, collections, types, regular expressions, errors and scope, `this`, modules and JSON, best practices, versions (ES5–ES2025), functions, classes, async, the HTML DOM, the browser BOM, Web APIs and quick-reference tables. 94 **"Try it yourself"** examples can be edited and run on the page.
- **Interview questions**: 104 questions with model answers in 11 topics, filterable by level (Beginner / Intermediate / Advanced), searchable, with a "known" tick-box that saves your progress.
- **TypeScript**: 43 documentation pages in 10 sections (types, functions and classes, generics, utility types, narrowing, discriminated unions, conditional, mapped and template literal types, `satisfies`, async and errors, modules, `.d.ts` files, tsconfig, strict mode, decorators, React, Node/Express, migrating from JavaScript, versions and references) with 38 runnable examples, plus 59 interview questions. Every TypeScript example is type-checked in strict mode by `npm test`, and lines marked `// @ts-expect-error` are verified to really be errors.
- **Python**: 63 documentation pages in 10 sections (syntax, strings and f-strings, operators, `match`, loops, functions and scope, modules, lists, comprehensions, tuples, sets, dicts, `collections`, iterators and generators, exceptions, classes, dunder methods, dataclasses, enums, ABCs and protocols, decorators, context managers, type hints, `functools`/`itertools`, asyncio, threads and processes, files, JSON, dates, regex, CSV and logging, pip and venv, testing, PEP 8, common mistakes, performance, versions and references) with 60 runnable examples, plus 66 interview questions. Examples run in the browser with Pyodide and are checked with CPython by `npm test`.
- **SQL**: 23 documentation pages in 4 sections with 22 runnable SQLite examples and 24 interview questions. Topics include joins, aggregation, subqueries, CTEs, window functions, constraints, transactions and indexes. Examples use the same sample database as the SQL course and are checked with SQLite by `npm test`.
- **HTML**: 24 documentation pages with copyable markup examples and 28 interview questions. Topics include semantic structure, links, tables, responsive images, forms, accessibility, dialogs and script loading.
- **CSS**: 24 documentation pages with copyable stylesheet examples and 28 interview questions. Topics include selectors, cascade layers, the box model, positioning, Flexbox, Grid, media and container queries, and accessible focus and motion.
- **Data Structures & Algorithms**: 24 documentation pages with 24 runnable JavaScript examples and 28 interview questions. Topics include complexity, common data structures, search and sorting, array patterns, trees, graphs, backtracking, dynamic programming and greedy algorithms.
- **REST APIs & Microservices**: 24 documentation pages with protocol and architecture examples, plus 28 interview questions. Topics include HTTP semantics, API contracts, access control, service boundaries, messaging, outboxes, sagas, retries and observability.
- **PostgreSQL**: 24 documentation pages with SQL and administration examples, plus 28 interview questions. Topics include schema design, JSONB, indexes and query plans, transaction isolation, locking, vacuum, row-level security, replication and recovery.
- **MongoDB**: 24 documentation pages with copyable `mongosh` examples and 28 interview questions. Topics include BSON, queries, schema validation, aggregation, indexes, transactions, replica sets, sharding and change streams.
- **Python for Data (pandas)**: 24 documentation pages with 24 runnable pandas examples and 28 interview questions. Topics include selection, cleaning, joins, reshaping, time series, and processing large files. The browser loads pandas on first use, and the content checks run the examples with CPython and pandas.
- **Git**: 24 documentation pages with copyable practice commands and 28 interview questions. Topics include staging, branching, merge conflicts, rebasing, remote branches, pull request review, recovery and regression hunting with bisect.
- **Linux & Bash**: 24 documentation pages with copyable commands and 28 interview questions. Topics include permissions, filesystems, quoting, pipelines, text processing, shell automation, processes, systemd and local network diagnostics.
- **Docker**: 24 documentation pages with copyable commands, Dockerfiles and Compose examples, plus 28 interview questions. Topics include images, container lifecycle, caching, multi-stage builds, storage, networking, health checks and troubleshooting.
- **Kubernetes**: 24 documentation pages with copyable manifests and kubectl commands, plus 28 interview questions. Topics include workloads, Services, Ingress, NetworkPolicy, configuration, probes, autoscaling, storage, RBAC and troubleshooting.
- **AWS & Azure**: 24 documentation pages with architecture and CLI examples, plus 28 interview questions. Topics include cloud resources, workload identity, private networking, reliability, messaging, infrastructure previews, monitoring and cost management.
- **CI/CD**: 24 documentation pages with workflow and release examples, plus 28 interview questions. Topics include build matrices, artifacts, promotion, deployment gates, permissions, OIDC, provenance, safe migrations and DORA metrics.
- **Java**: 24 documentation pages with standalone Java 17 examples, plus 28 interview questions. Topics include classes, records, exceptions, collections, streams, concurrency and testing.
- **C# & .NET**: 24 documentation pages with standalone .NET 10 examples, plus 28 interview questions. Topics include nullable types, LINQ, async and cancellation, ASP.NET Core, dependency injection and testing.
- **Go**: 24 documentation pages with standard-library examples, plus 28 interview questions. Topics include slices, interfaces, error wrapping, channels, cancellation, HTTP and testing.
- **Spring Boot**: 24 documentation pages with a Maven starter project and testable examples, plus 28 interview questions. Topics include configuration, REST APIs, security, persistence, testing and Actuator.
- **System Design**: 24 documentation pages with editable capacity and reliability calculators, architecture examples and three worked interview cases, plus 28 interview questions.
- **Next.js**: 24 App Router documentation pages with a practice project and 28 interview questions. Topics include routing, Server and Client Components, caching, Server Actions, testing and deployment.
- **React**: 50 documentation pages in 7 sections (JSX, components, props, children, events, conditional rendering, lists and keys, forms, styling, every hook, custom hooks, transitions, React 19 Actions, `useActionState`, `useFormStatus`, `useOptimistic`, `use`, lifting state, composition patterns, error boundaries, portals, Suspense and `lazy`, `memo`, Strict Mode, data fetching, routing, state management, TypeScript, testing, Server Components, rendering internals, performance, best practices, common mistakes, versions and references) with 44 live examples, plus 56 interview questions. Examples are compiled in the browser and rendered with React 19 in a sandboxed frame; `npm test` renders each one with `react-dom/server` and fails on errors or React warnings.
- **Angular**: 65 documentation pages in 10 sections (components, templates and interpolation, property, event and two-way binding, `@if`/`@for`/`@switch`/`@let`, class and style binding, pipes and custom pipes, component styles, signals, `computed`, `effect`, `linkedSignal`, `resource`, RxJS interop, inputs, outputs, `model()`, content projection, queries, lifecycle hooks, host bindings, directives, `ng-template`, dynamic components, services and dependency injection, hierarchical injectors, template-driven, reactive and signal forms, validators, the router, route parameters, guards, lazy loading, `HttpClient`, `httpResource`, interceptors, RxJS operators, the `async` pipe, change detection and zoneless, `@defer`, performance, SSR and hydration, testing, animations, security, i18n, NgModules, state management, best practices, versions and references) with 51 live examples, plus 63 interview questions. Examples are compiled in the browser and bootstrapped with Angular 22 in a sandboxed frame; `npm test` renders each one with `@angular/platform-server` and fails on errors or Angular warnings.
- **Node.js**: 48 documentation pages in 8 sections (modules, ES modules, npm, globals, the event loop, events, fs, path, Buffer, process, util, timers, crypto, URL, assert, callbacks, promises, error handling, async patterns, HTTP, routing and middleware, Express, REST APIs, authentication, streams, JSON/CSV, databases, caching, WebSockets, testing, debugging, worker threads, cluster, child processes, performance, configuration, security, deployment, TypeScript, best practices, versions and references) with 31 runnable examples, plus 61 interview questions. Examples run in a Node.js-compatible runtime in the browser (event loop, `require`/`import`, an in-memory file system, core modules); `npm test` runs each one in real Node.js as well and fails if the output differs, and checks every "what does this print" answer against real Node.js.
- **AI Engineering**: a step-by-step AI study roadmap, then 27 pages in 8 sections (AI/ML/deep learning basics, the Python and maths you need, gradient descent, neural networks, transformers and attention, tokens and cost, sampling, LLM APIs, structured output, choosing models, prompt engineering, embeddings, chunking, RAG pipelines, vector databases, improving RAG, fine-tuning vs RAG, open-weight models, multimodal AI, evals, hallucinations and prompt injection, LLMOps, glossary and tools) with 18 runnable Python examples, plus 29 interview questions.
- **AI Agents & Workflows**: a roadmap, then 19 pages in 7 sections (workflows vs agents, prompt chaining, routing, parallelisation, orchestrator–workers, evaluator–optimiser, tool use, the agent loop, memory and context, planning and multi-agent systems, MCP and building MCP servers, agent frameworks, n8n/Zapier/Make automation, guardrails, evaluating agents, durable execution) with 15 runnable Python examples, plus 17 interview questions. The examples use a scripted stand-in for the model, so they run without an API key.

- **JavaScript, TypeScript, Python and SQL** lessons also have a code editor and an automatically checked exercise.
- **Code challenges**: "What does this print?" and "find the bug" questions with real code, the way interviewers ask them.

| Area | Technologies |
|---|---|
| Fundamentals | JavaScript, Python, Data Structures & Algorithms |
| Frontend | HTML, CSS, TypeScript, React, Angular, Next.js |
| Backend | Java, Spring Boot, Node.js, C# & .NET, Go, REST APIs & Microservices, System Design |
| Data & Databases | SQL (runs on a sample database in your browser), PostgreSQL, MongoDB, Python for Data (pandas) |
| Cloud & DevOps | Git, Linux & Bash, Docker, Kubernetes, AWS & Azure, CI/CD |
| AI & Workflows | AI Engineering (LLMs, prompting, RAG, evals), AI Agents & Workflows (tool use, agents, MCP, automation) |

### Coding practice
47 interview-style coding problems (Easy → Hard) such as Two Sum, 3Sum, Merge Intervals, Number of Islands, Course Schedule, Trapping Rain Water and Edit Distance. Solve them in **JavaScript or Python**; your code runs against test cases right inside the app. Get hints, ask the AI for a personalised hint, or reveal the solution.

The **HTML** practice tab has six markup exercises covering semantic structure, links, images, forms, tables and disclosures. Check each requirement in the browser, use hints or view the solution, and keep your drafts and solved progress.

The **CSS** tab has six exercises covering selectors, the box model, Flexbox, Grid, responsive breakpoints and custom properties. Checks use the browser’s computed styles and layout on the supplied HTML.

The **Next.js** tab has six JavaScript exercises covering route parameters, search filters, prerendering, metadata, Route Handlers and Server Actions. The checks run in the browser with sample requests and mock server services.

The **Spring Boot** tab has six `application.properties` exercises covering external configuration, typed settings, profiles, Actuator, persistence and upload limits. Each check evaluates the submitted configuration in the browser.

The **REST APIs & Microservices** tab has six JavaScript exercises covering resource lookup, cursor pagination, Problem Details, idempotency, bounded retries and event acknowledgments. Checks use sample HTTP requests and simulated dependencies.

The **PostgreSQL** tab has six SQL exercises covering JSONB, latest-row selection, joins, window functions, upserts and conditional updates. PGlite runs the statements against fresh PostgreSQL fixtures in the browser and checks returned rows and stored changes.

The **MongoDB** tab has six JSON filter and aggregation exercises covering nested fields, arrays, missing values, grouping, unwinding and joins. Mingo evaluates the MongoDB query operators against in-memory sample collections in the browser.

The **Git** tab has six exercises on staging, unstaging, selective commits, branches, restoring a working copy and tagging. Enter Git commands and check the resulting state of a practice repository in the browser.

The **Linux & Bash** tab has six exercises on searching logs, reading recent lines, sorting and removing duplicates, counting matches, extracting fields and appending to a file. A simulated shell checks command output and report contents against sample files in the browser.

The **Docker** tab has six Dockerfile exercises covering a Node.js service, dependency caching, non-root users, default arguments, HTTP health checks and multi-stage builds. The browser checks instructions and ordering without building images.

The **Kubernetes** tab has six YAML exercises covering Deployments, Services, HTTP probes, ConfigMaps, resource requests and limits, and CPU autoscaling. The browser parses and checks the manifests without contacting a cluster.

The **AWS & Azure** tab has three CloudFormation YAML exercises for S3, SQS and CloudWatch and three ARM JSON exercises for Azure Storage, network security groups and Log Analytics. Checks run in the browser without cloud credentials or resource creation.

The **CI/CD** tab has six GitHub Actions YAML exercises covering branch triggers, npm caching and test steps, build matrices, artifacts, staging deployment gates and concurrency. The browser checks workflow configuration without running any jobs.

The **Java** tab has six return-expression exercises on integer ranges, string comparison and normalization, map defaults, arrays and list frequency. Checks use a subset of Java expressions in the browser, and the content validator compares the built-in answers with the JDK.

The **C# & .NET** tab has six return-expression exercises on integer division, nullable strings, ordinal prefix matching, dictionary defaults, array indexing and LINQ. The browser checks the supported expressions against sample inputs, and the content validator compares the built-in answers with the .NET compiler when PowerShell 7 is available.

The **Go** tab has six return-expression exercises on capped delays, UTF-8 runes, map zero values, slice bounds, membership and wrapped errors. The browser checks supported expressions against sample inputs, and the content validator compares the built-in answers with the Go compiler when it is installed.

The **React** tab has six JSX exercises covering props, a stateful counter, controlled inputs, list keys, form submission and effect cleanup. Checks mount each component in a sandboxed browser frame and verify its output and interactions.

The **Angular** tab has six standalone component exercises covering signal inputs, computed state, list tracking, output events, reactive forms and currency formatting. Checks mount each component in the Angular preview sandbox and verify its rendering and behavior.

The **Node.js** tab has six exercises on POSIX paths, UTF-8 byte counts, URL queries, event emitters, file handling and promise-based callbacks. The browser checks each function with a Node-compatible runtime and fresh in-memory files, and the content validator compares the built-in submissions with real Node.js.

The **System Design** tab has six JavaScript exercises on capacity estimation, health-aware load balancing, cache expiration, token buckets, shard routing and quorum reads. Tests replay workloads, replica replies, and timestamps in the browser.

The **SQL** tab has six SQLite exercises on sorting and limiting, aggregate filters, anti-joins, null handling, running balances and targeted updates. Each check uses a fresh database and compares returned rows or the stored result of an update.

The **Python for Data (pandas)** tab has six DataFrame exercises on filtering, cleaning, grouping, joining, reshaping and time series. Checks use pandas in the browser and compare the returned columns and rows.

The **AI Engineering** tab has six Python exercises on token costs, vector search, structured responses, citations, retrieval metrics and model regressions. The checks use sample data in the browser and require no model API key.

The **AI Agents & Workflows** tab has six Python exercises on tool arguments, idempotency, retry delays, dependencies, approval states and trace limits. Automatic checks replay recorded scenarios in the browser.

The **TypeScript** tab has six exercises on nullable values, discriminated unions, generics, type predicates, mapped types and overloads. Checks compile each solution in strict mode, verify its public types and run the compiled function against example inputs.

The **JavaScript** tab has six exercises on defaults, Maps, memoization, event subscriptions, promises and debouncing. Checks run JavaScript in the browser with fixed inputs and a simulated clock for timer exercises.

The **Python** tab has six exercises on sorting records, counting words, parsing CSV, merging dates, lazy iteration and context managers. Checks run in the browser and verify generator consumption and context cleanup as well as returned values.

The **Data Structures & Algorithms** tab has six exercises on lower bounds, prefix sums, linked lists, graph distances, tries and union–find. Each exercise runs the same automatic tests in JavaScript and Python.

### AI mock interviews
Mock interviews cover all 28 technologies and three additional roles (Frontend Developer, Backend Developer and Behavioral / HR). The dedicated **JavaScript** interview includes 12 built-in questions on scope, objects, modules, promises and asynchronous execution. The interviewer asks one question at a time and gives you a **scored feedback report** with strengths, improvements and model answers. Optional text-to-speech reads the questions aloud.

### Progress tracking & accounts
Dashboard with completed lessons, solved problems, interview scores and a daily streak. Use it as a guest (progress stays in your browser), or **create a free account** to save your progress and continue on any device. Guest progress is added to your account when you sign up.

Accounts use [Neon](https://neon.com) Auth (email + password) and a Postgres table reached through the Neon Data API. Row-level security means each user can only read and write their own progress. AI API keys are never saved to your account.

## 100% free

Intervio is MIT-licensed and costs nothing. For the AI interviewer you can choose any of these **free** options in **Settings**:

| Option | Cost | Setup |
|---|---|---|
| **Built-in interviewer** | Free, offline | None — works out of the box |
| **[Ollama](https://ollama.com/download)** (local AI) | Free, private, offline | Install Ollama, run `ollama pull llama3.2`, click *Detect models* |
| **Google Gemini** | Free tier | Free key from [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |
| **Groq / OpenRouter** (OpenAI-compatible) | Free tiers / free models | Free key from [console.groq.com/keys](https://console.groq.com/keys) or [openrouter.ai/keys](https://openrouter.ai/keys) |

API keys stay in your browser and are only sent to the provider you choose.

> **Ollama on the website:** browsers need Ollama's permission to talk to it. Set the environment variable `OLLAMA_ORIGINS=https://codersan18.github.io` and restart Ollama.

> Code runs in your browser: Python with [Pyodide](https://pyodide.org) (~10 MB on first use), TypeScript with the official compiler (~3 MB) and SQL with [sql.js](https://sql.js.org) (SQLite).

## Run from source

The website is plain HTML/CSS/JS in `src/` — no build step. Serve that folder with any static server:

```bash
git clone https://github.com/codersan18/Intervio.git
cd Intervio/src
python -m http.server 8000   # then open http://localhost:8000
```

Every push to `main` redeploys the website to GitHub Pages automatically.

| Command | What it does |
|---|---|
| `npm start` | Serve the site at http://localhost:8000 (needs Python) |
| `npm test` | Verify lessons, documentation and coding problems. Use Node.js 20+ and `npm install`, plus Python for Python and SQL examples. Install `pandas==2.2.3` in that Python environment to check the pandas examples. |
| `npm run icon` | Regenerate `src/icon.png` |

## Project structure

```
src/                    The website (deployed to GitHub Pages as-is)
  index.html, styles.css, app.js   UI and views
  ai-core.js            AI provider calls + settings
  web-bridge.js         Browser storage for settings
  interview.js          Mock interview engine (AI + offline)
  runner.js             Code execution manager (time limits)
  workers/              Sandboxed JavaScript, TypeScript, Python (Pyodide) and SQL (sql.js) runners
  data/                 Lessons, practice problems, interview question bank
    tracks/             Technology tracks by area (frontend, backend, data, devops)
    lang/               Full language courses: extra lessons and quizzes
    docs/               Documentation pages and interview question banks
scripts/                Content validator, icon generator
```

## Contributing

New lessons, problems and interview questions are very welcome — they live in plain JavaScript files under `src/data/`. Run `npm test` to check that your solutions and expected outputs are correct before opening a pull request.

## License

[MIT](LICENSE)
