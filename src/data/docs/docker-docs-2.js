// Docker mounts, local networking, Compose, and operations.
addDocs('docker', 'Storage and networking', [
  {
    id: 'docker-doc-volumes', title: 'Named volumes and persistent data',
    body: [
      `<p>A named volume is storage managed by Docker. Mount the same volume into a replacement container to access the data it contains. The commands below use a demo-only volume. Removing the volume at the end removes its stored data.</p>`,
      CODE(`docker volume create intervio-docs-data
docker run --rm --mount type=volume,source=intervio-docs-data,target=/data alpine:3.23 \\
  sh -c 'echo "Saved across containers" > /data/message.txt'
docker run --rm --mount type=volume,source=intervio-docs-data,target=/data,readonly alpine:3.23 \\
  cat /data/message.txt
docker volume rm intervio-docs-data`, 'bash'),
      `<p><a href="https://docs.docker.com/engine/storage/volumes/">Docker volume documentation</a></p>`,
    ],
  },
  {
    id: 'docker-doc-bind', title: 'Bind mounts and host paths',
    body: [
      `<p>A bind mount maps a path on the engine's host into a container. This is useful for development files and local configuration. A mount covers any content already at the target. Use a read-only mount when the container needs only to read a file. This example assumes the engine can see the current scratch directory.</p>`,
      CODE(`echo "Read-only demo configuration" > settings.txt
docker run --rm \\
  --mount "type=bind,source=$(pwd)/settings.txt,target=/settings.txt,readonly" \\
  alpine:3.23 cat /settings.txt`, 'bash'),
      `<p><a href="https://docs.docker.com/engine/storage/bind-mounts/">Docker bind mount documentation</a></p>`,
    ],
  },
  {
    id: 'docker-doc-publish', title: 'Publishing a container port',
    body: [
      `<p>Publishing maps a host address and port to a container port. In this example, the local engine maps loopback port 8080 to port 80 in the container. Choose a free host port for your practice run. <code>EXPOSE</code> in a Dockerfile is image metadata. Use a port mapping when clients outside the container network need access.</p>`,
      CODE(`docker run --rm -d --name intervio-docs-http \\
  -p 127.0.0.1:8080:80 nginx:stable-alpine
curl --fail --silent --show-error --retry 5 --retry-connrefused http://127.0.0.1:8080/
docker stop intervio-docs-http`, 'bash'),
      `<p><a href="https://docs.docker.com/engine/network/port-publishing/">Docker port publishing documentation</a></p>`,
    ],
  },
  {
    id: 'docker-doc-networks', title: 'Bridge networks and container DNS',
    body: [
      `<p>Containers on a user-defined bridge network can resolve each other by name. They can use container ports directly, without a host-port mapping. The service in this example is reachable from another container on the same practice network.</p>`,
      CODE(`docker network create intervio-docs-net
docker run --rm -d --name intervio-docs-web --network intervio-docs-net nginx:stable-alpine
docker run --rm --network intervio-docs-net alpine:3.23 sh -c '
  for attempt in 1 2 3 4 5; do
    wget -qO- http://intervio-docs-web/ && exit 0
    sleep 1
  done
  exit 1
'
docker stop intervio-docs-web
docker network rm intervio-docs-net`, 'bash'),
      `<p><a href="https://docs.docker.com/engine/network/drivers/bridge/">Docker bridge network documentation</a></p>`,
    ],
  },
  {
    id: 'docker-doc-env', title: 'Runtime configuration and environment files',
    body: [
      `<p>Set container configuration at runtime with options such as <code>--env</code> and <code>--env-file</code>. Docker passes the values to the process. Environment variables are visible to tools with sufficient access to the container, so use the deployment's secret mechanism for credentials.</p>`,
      CODE(`echo 'APP_MODE=practice' > app.env
docker run --rm --env-file app.env alpine:3.23 sh -c 'echo "$APP_MODE"'`, 'bash'),
    ],
  },
  {
    id: 'docker-doc-readonly', title: 'Read-only filesystems and temporary writes',
    body: [
      `<p>Use a read-only container root filesystem when an application needs no persistent writes there. Provide explicit writable mounts for needed paths. On Linux a tmpfs mount is temporary, with its contents removed when the container stops. This example runs as a non-root user and writes only inside the temporary mount.</p>`,
      CODE(`docker run --rm --read-only --user 65534:65534 \\
  --tmpfs /tmp:rw,noexec,nosuid,size=16m,mode=1777 \\
  alpine:3.23 sh -c 'echo "Temporary data" > /tmp/probe.txt; cat /tmp/probe.txt'`, 'bash'),
      `<p><a href="https://docs.docker.com/engine/storage/tmpfs/">Docker tmpfs documentation</a></p>`,
    ],
  },
]);

addDocs('docker', 'Compose and operations', [
  {
    id: 'docker-doc-compose', title: 'Your first Compose service',
    body: [
      `<p>Compose defines application services, networks and storage in a file. Save this example as <code>compose.yaml</code> in its own practice directory. Run <code>docker compose -p intervio-docs up -d</code>. The project name scopes Compose-created resources. The published port is reachable from the engine's loopback interface.</p>`,
      CODE(`services:
  web:
    image: nginx:stable-alpine
    ports:
      - "127.0.0.1:8080:80"`, 'yaml'),
    ],
  },
  {
    id: 'docker-doc-health', title: 'Health checks and service readiness',
    body: [
      `<p>A started container can take time to accept requests. Compose can wait for a dependency's health check before starting another service. Applications still need to handle dependencies that become temporarily unavailable later. This separate Compose example uses an internal HTTP probe and does not publish a host port.</p>`,
      CODE(`services:
  web:
    image: python:3.13-alpine
    command: ["python", "-m", "http.server", "8000"]
    healthcheck:
      test:
        - CMD
        - python
        - -c
        - "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/', timeout=2).close()"
      interval: 3s
      timeout: 3s
      retries: 5
  probe:
    image: python:3.13-alpine
    command:
      - python
      - -c
      - "import urllib.request; print(urllib.request.urlopen('http://web:8000/', timeout=3).status)"
    depends_on:
      web:
        condition: service_healthy`, 'yaml'),
      `<p><a href="https://docs.docker.com/compose/how-tos/startup-order/">Docker Compose startup order documentation</a></p>`,
    ],
  },
  {
    id: 'docker-doc-compose-cli', title: 'Validating and operating a Compose project',
    body: [
      `<p>Use <code>docker compose config --quiet</code> to validate a resolved Compose file. Use <code>ps</code> to see containers and <code>logs</code> for output. <code>down</code> removes the project's containers and its default network. It preserves named volumes by default. Run these commands from the directory with the first Compose example.</p>`,
      CODE(`docker compose -p intervio-docs config --quiet
docker compose -p intervio-docs up -d
docker compose -p intervio-docs ps -a
docker compose -p intervio-docs logs --tail 20 web
docker compose -p intervio-docs down`, 'bash'),
    ],
  },
  {
    id: 'docker-doc-resources', title: 'CPU and memory limits',
    body: [
      `<p>Container resource controls help bound the workload's impact on the host. <code>--memory</code> sets a memory limit. <code>--cpus</code> constrains CPU time relative to available CPUs. Size them using measurements. Use <code>docker stats</code> while running and inspect OOM state when a container exits unexpectedly.</p>`,
      CODE(`docker run -d --name intervio-docs-bounded --memory 128m --cpus 0.5 alpine:3.23 sleep 60
docker stats --no-stream intervio-docs-bounded
docker stop intervio-docs-bounded
docker rm intervio-docs-bounded`, 'bash'),
    ],
  },
  {
    id: 'docker-doc-debug', title: 'Inspecting a running container',
    body: [
      `<p>Start with logs and <code>inspect</code> to check state and configuration. <code>docker exec</code> starts an additional command inside a running container. Choose a command the image actually includes. Minimal images may omit a shell and common diagnostics.</p>`,
      CODE(`docker run --rm -d --name intervio-docs-inspect alpine:3.23 sleep 60
docker inspect --format '{{.State.Status}} uid={{.Config.User}}' intervio-docs-inspect
docker exec intervio-docs-inspect cat /etc/os-release
docker exec intervio-docs-inspect id
docker stop intervio-docs-inspect`, 'bash'),
    ],
  },
  {
    id: 'docker-doc-digests', title: 'Tags, digests and image updates',
    body: [
      `<p>A tag is a name that can point to a different manifest over time. A digest identifies a particular registry manifest or image index by content. Record the qualified digest you tested when you need a reproducible deployment. Update it deliberately so that pinning does not leave base images unpatched.</p>`,
      CODE(`docker pull alpine:3.23
docker image inspect alpine:3.23 --format '{{range .RepoDigests}}{{println .}}{{end}}'
docker image history alpine:3.23`, 'bash'),
    ],
  },
]);
