// Docker interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('docker', 'Images and container behavior', [
  QA(B, 'What is the difference between a Docker image and a container?',
    `<p>An image packages filesystem layers and default configuration. A container is an instance with runtime settings and a writable layer. Several containers can use the same image.</p>`),
  QA(B, 'When does a container stop?',
    `<p>A container normally stops when its main process exits. A program that backgrounds itself and lets that main process return can cause the container to stop even though the program was intended to keep running.</p>`),
  QA(B, 'How do docker run and docker start differ?',
    `<p><code>run</code> creates a new container from an image and starts it. <code>start</code> starts an existing stopped container with the configuration it already has.</p>`),
  QA(B, 'What does docker run --rm remove?',
    `<p>It removes the container after it exits. The image and named volumes remain available. Anonymous volumes associated with the container are also removed.</p>`),
  QA(I, 'How do exec-form ENTRYPOINT and CMD work together?',
    `<p>The entrypoint supplies the executable and CMD can supply default arguments. Arguments after the image name replace CMD. Use <code>--entrypoint</code> when you intentionally need to override the executable.</p>`),
  QA(I, 'What do you inspect when a container exits repeatedly?',
    `<p>Read its startup logs, then inspect its exit code, error, restart policy and <code>OOMKilled</code> flag. Check that required configuration, mounts and permissions are available. <code>docker exec</code> only works while the container is running.</p>`),
  QA(A, 'What should an application do for graceful container shutdown?',
    `<p>Make sure the application receives the termination signal, stops taking new work, and finishes or cancels in-flight requests within the configured timeout. Use exec form and an appropriate init process where signal forwarding or child reaping is needed.</p>`),
]);

addQA('docker', 'Dockerfiles, caching and image supply chain', [
  QA(B, 'What does the dot mean in docker build .?',
    `<p>It identifies the current directory as the build context. The context contains files the builder can access for instructions such as COPY, subject to ignore rules.</p>`),
  QA(B, 'What is the benefit of a multi-stage build?',
    `<p>Use one stage for building and testing, then copy the required artifacts into a separate runtime stage. This can reduce image size and exclude build tools and source files from the runtime image.</p>`),
  QA(I, 'Why copy dependency manifests before the application source?',
    `<p>The dependency installation step can reuse its cached result when the manifests and earlier inputs are unchanged. Later source edits can then rebuild the application without reinstalling dependencies.</p>`),
  QA(I, 'How do a registry tag and digest differ?',
    `<p>A tag is a reference that may be moved to another image. A digest identifies manifest content. Record a digest for the exact registry object you tested, and manage updates to include fixes.</p>`),
  QA(I, 'How do you supply a secret to a build step?',
    `<p>Pass it to BuildKit with <code>--secret</code> and consume it through a temporary secret mount in the instruction that needs it. Build arguments and environment variables are poor secret storage because values can be exposed through image metadata or build records.</p>`),
  QA(I, 'Why use a .dockerignore file?',
    `<p>It excludes matching context files from the build. This reduces context transfer, prevents irrelevant changes from affecting COPY inputs, and lets you keep local files such as build outputs and credentials out of the context.</p>`),
  QA(A, 'Why might an image run on one developer machine but return exec format error on another?',
    `<p>The selected image or an executable inside it can target a different CPU architecture or OS. Inspect the image's platforms and the actual binary. Build and test suitable variants or use supported emulation when appropriate.</p>`),
]);

addQA('docker', 'Storage, configuration and networking', [
  QA(B, 'How do named volumes and bind mounts differ?',
    `<p>A named volume is managed by Docker. A bind mount maps a specific path from the engine's host. Bind mounts are convenient for local development, while volumes are useful when data should survive replacing a container.</p>`),
  QA(B, 'What does -p 127.0.0.1:8080:80 mean?',
    `<p>It publishes container port 80 on the engine host's loopback address at port 8080. A browser on that host can connect to the local published port.</p>`),
  QA(I, 'Does EXPOSE publish a port?',
    `<p>EXPOSE documents an intended container port in image metadata. Use <code>-p</code> or a Compose <code>ports</code> entry to give a port a host mapping. Peers on the same network can use the container port directly.</p>`),
  QA(I, 'Why does localhost usually fail when connecting to another Compose service?',
    `<p>Loopback refers to the container making the request. Use the destination service's name and container port on the shared Compose network, such as <code>db:5432</code>.</p>`),
  QA(I, 'Why can a bind-mounted directory make image files seem to disappear?',
    `<p>The mount overlays the destination while the container is running. The directory supplied by the mount is visible at that path. The original image content is still in the image and can be seen by running it without the mount.</p>`),
  QA(I, 'When is a tmpfs mount appropriate?',
    `<p>Use it for temporary writes in Linux containers, such as scratch files that should go away when the container stops. Budget its size and use a volume or bind mount for data that should persist.</p>`),
  QA(A, 'Why can writing to a bind mount give a permission error even in a running container?',
    `<p>The bind mount may be read-only, or the process's numeric user and group may lack permission on the engine host's path. Check the mount mode, file ownership and relevant host policies. Grant only the access needed for the workload.</p>`),
]);

addQA('docker', 'Compose, limits and troubleshooting', [
  QA(B, 'What does Docker Compose describe?',
    `<p>A Compose file describes an application made of services and their configuration, such as images, environment values, network connections and storage. Compose groups the resources under a project name.</p>`),
  QA(B, 'How do docker compose up and down differ?',
    `<p><code>up</code> creates or reconciles the project's services and starts them. <code>down</code> stops and removes the project's containers and managed networks. Named volumes remain by default.</p>`),
  QA(I, 'What is the difference between a started service and a healthy one?',
    `<p>A started service has a running container process. A healthy service passes its configured health check. Compose can wait for a dependency to become healthy at startup when <code>depends_on</code> uses <code>service_healthy</code>.</p>`),
  QA(I, 'How do you check whether a container was killed because of memory pressure?',
    `<p>Inspect its recorded <code>OOMKilled</code> state and compare memory usage with the limit. An exit status of 137 means the process received SIGKILL. An OOM kill is one possible cause, so confirm using state and host evidence.</p>`),
  QA(I, 'How would you troubleshoot an app that works inside the container but fails from the host?',
    `<p>Confirm which port and address it binds inside the container. Check the published mapping and host bind address, then test from the engine host. A process listening only on the container's loopback interface may be unreachable through the published port.</p>`),
  QA(A, 'How would you enforce least privilege for a Linux container?',
    `<p>Run as a non-root user, grant only required capabilities and mounts, and use a read-only root filesystem when the workload supports it. Keep credentials in a dedicated secret mechanism and avoid granting access to the Docker socket for ordinary app workloads.</p>`),
  QA(A, 'How can Compose configuration differ between machines even when the YAML is shared?',
    `<p>Environment interpolation, override files, project names, paths and mutable image tags can change the effective configuration. Inspect it with <code>docker compose config</code>, choose explicit inputs, and use the same tested image digest for deployment.</p>`),
]);
})();
