// Docker practice examples target a local Linux-container engine.
addDocs('docker', 'Images, containers and lifecycle', [
  {
    id: 'docker-doc-start', title: 'The Docker CLI, engine and context',
    body: [
      `<p>The Docker CLI sends requests to an engine. A context determines which engine it uses. Check the selected context before creating resources. These examples assume a local engine running Linux containers, the Docker Compose plugin where relevant, and a Bash-compatible shell. Use a scratch project for files and the example-only resource names below.</p>`,
      CODE(`docker context show
docker version
docker run --rm alpine:3.23 echo "Hello from a container"`, 'bash'),
    ],
  },
  {
    id: 'docker-doc-images', title: 'Images, layers and writable containers',
    body: [
      `<p>An image contains filesystem layers and configuration. A container adds runtime settings and a writable layer over the image. Removing the container discards its writable layer. Volumes and bind mounts have a separate lifecycle from that layer.</p>`,
      CODE(`docker pull alpine:3.23
docker image inspect alpine:3.23 --format '{{.Id}} {{.Os}}/{{.Architecture}}'
docker run --rm alpine:3.23 cat /etc/os-release`, 'bash'),
    ],
  },
  {
    id: 'docker-doc-lifecycle', title: 'Starting, stopping and removing containers',
    body: [
      `<p><code>docker run</code> creates and starts a new container. <code>docker start</code> starts an existing stopped container. A container stops when its main process exits. Use <code>docker ps -a</code> to include stopped containers. This example removes only the container it creates.</p>`,
      CODE(`docker run -d --name intervio-docs-job alpine:3.23 sh -c 'echo "Job started"; sleep 60'
docker ps --filter name=intervio-docs-job
docker logs intervio-docs-job
docker stop intervio-docs-job
docker rm intervio-docs-job`, 'bash'),
    ],
  },
  {
    id: 'docker-doc-entrypoint', title: 'ENTRYPOINT and CMD',
    body: [
      `<p>Exec-form <code>ENTRYPOINT</code> defines the executable. With exec-form <code>CMD</code>, the CMD array can supply its default arguments. Arguments after the image name in <code>docker run</code> replace those defaults. Build this Dockerfile as <code>intervio-greeter:1</code>, then compare running the image with and without an extra argument.</p>`,
      CODE(`FROM alpine:3.23
ENTRYPOINT ["echo"]
CMD ["Hello from the default arguments"]`, 'dockerfile'),
      `<p><a href="https://docs.docker.com/reference/dockerfile/#understand-how-cmd-and-entrypoint-interact">Dockerfile reference for CMD and ENTRYPOINT</a></p>`,
    ],
  },
  {
    id: 'docker-doc-logs', title: 'Checking logs, exit codes and OOM status',
    body: [
      `<p>Start with application logs and the container state. <code>docker inspect</code> can show an exit code, error and out-of-memory status for a stopped container. Logs generally come from the process's stdout and stderr through a logging driver. This example deliberately exits with status 2 and leaves the container available for inspection.</p>`,
      CODE(`docker run --name intervio-docs-exit alpine:3.23 sh -c 'echo "Example startup error" >&2; exit 2' \\
  || test "$(docker inspect --format '{{.State.ExitCode}}' intervio-docs-exit)" = 2
docker logs intervio-docs-exit
docker inspect --format 'status={{.State.Status}} exit={{.State.ExitCode}} oom={{.State.OOMKilled}}' intervio-docs-exit
docker rm intervio-docs-exit`, 'bash'),
    ],
  },
  {
    id: 'docker-doc-signals', title: 'The main process and graceful shutdown',
    body: [
      `<p>Docker stops a container by signaling its main process and waiting up to a timeout before forcing it to exit. An exec-form application command can receive that signal directly. Use <code>--init</code> when you want a small init process to forward signals and reap orphaned children. The application still needs its own shutdown behavior.</p>`,
      CODE(`docker run -d --init --name intervio-docs-stop alpine:3.23 sleep 60
docker stop --timeout 5 intervio-docs-stop
docker inspect --format '{{.State.Status}}' intervio-docs-stop
docker rm intervio-docs-stop`, 'bash'),
    ],
  },
]);

addDocs('docker', 'Dockerfiles and builds', [
  {
    id: 'docker-doc-dockerfile', title: 'Writing and building a Dockerfile',
    body: [
      `<p>A Dockerfile describes how to assemble an image. Put this file in a scratch build directory with a readable <code>message.txt</code>. Run <code>docker build -t intervio-message:1 .</code> there, then run <code>docker run --rm intervio-message:1</code>. <code>WORKDIR</code> sets the following instructions' working directory. <code>USER</code> selects a non-root runtime user here.</p>`,
      CODE(`FROM alpine:3.23
WORKDIR /app
COPY message.txt ./
USER 65534:65534
CMD ["cat", "/app/message.txt"]`, 'dockerfile'),
    ],
  },
  {
    id: 'docker-doc-context', title: 'Build context and .dockerignore',
    body: [
      `<p>The build context is the set of files the builder can use. In <code>docker build .</code>, the dot selects the current directory. Put these example patterns in <code>.dockerignore</code> at the context root to exclude files the build does not need. A smaller, deliberate context also helps protect local configuration and avoid unnecessary cache misses.</p>`,
      CODE(`.git
node_modules
coverage
*.log
.env
.env.*`, 'text'),
      `<p><a href="https://docs.docker.com/build/concepts/context/#dockerignore-files">Docker guide to build contexts and ignore files</a></p>`,
    ],
  },
  {
    id: 'docker-doc-cache', title: 'Build caching and dependency layers',
    body: [
      `<p>BuildKit can reuse a step when its inputs still match. Copy dependency manifests and install dependencies before copying application source, so changing a source file does not usually rerun the install. This example assumes an application with <code>package.json</code>, a lockfile, and <code>server.js</code>. Exclude local <code>node_modules</code> from the context.</p>`,
      CODE(`FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --chown=node:node . .
USER node
CMD ["node", "server.js"]`, 'dockerfile'),
      `<p><a href="https://docs.docker.com/build/cache/optimize/">Docker build cache guide</a></p>`,
    ],
  },
  {
    id: 'docker-doc-multistage', title: 'Multi-stage builds',
    body: [
      `<p>A new <code>FROM</code> starts a stage. A build stage can contain compilers and other inputs. The final stage uses <code>COPY --from</code> to bring in just the required output. This small example generates a file in one stage and prints it from another.</p>`,
      CODE(`FROM alpine:3.23 AS build
RUN mkdir /out && echo "Artifact from the build stage" > /out/message.txt

FROM alpine:3.23
COPY --from=build /out/message.txt /app/message.txt
USER 65534:65534
CMD ["cat", "/app/message.txt"]`, 'dockerfile'),
      `<p><a href="https://docs.docker.com/build/building/multi-stage/">Docker multi-stage build documentation</a></p>`,
    ],
  },
  {
    id: 'docker-doc-build-secrets', title: 'Build secrets with BuildKit',
    body: [
      `<p>Use BuildKit secret mounts for sensitive inputs needed by a build step. The mount is temporary. Avoid copying secret contents into build outputs or printing them in logs. For this exercise, point <code>docker build --secret id=sample,src=./sample-secret.txt .</code> at a dummy file and exclude that file from the build context with <code>.dockerignore</code>.</p>`,
      CODE(`# syntax=docker/dockerfile:1
FROM alpine:3.23
RUN --mount=type=secret,id=sample,required=true test -s /run/secrets/sample
CMD ["echo", "Build input was available"]`, 'dockerfile'),
      `<p><a href="https://docs.docker.com/build/building/secrets/">Docker build secrets documentation</a></p>`,
    ],
  },
  {
    id: 'docker-doc-platforms', title: 'Platforms and multi-architecture images',
    body: [
      `<p>A registry image index can reference separate images for several operating system and architecture combinations. Docker normally selects the platform for the engine. Use <code>--platform</code> when you need an explicit target, and test built images on the platforms you support. This read-only command lists registry metadata for the base image.</p>`,
      CODE(`docker buildx imagetools inspect alpine:3.23`, 'bash'),
      `<p><a href="https://docs.docker.com/build/building/multi-platform/">Docker multi-platform build guide</a></p>`,
    ],
  },
]);
