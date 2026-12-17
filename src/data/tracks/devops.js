// Cloud & DevOps technologies
addTrack({
  id: 'git', name: 'Git', category: 'devops', icon: 'Git', color: '#f05032',
  blurb: 'Version control every team uses: commits, branches, merging and pull requests.',
  lessons: [
    {
      id: 'git-basics', title: 'Commits & the three areas',
      body: `<p>Git tracks snapshots of your project. Files move through three areas: the <b>working directory</b> (your edits), the <b>staging area</b> (what goes into the next commit, via <code>git add</code>) and the <b>repository</b> (history, via <code>git commit</code>).</p>
<ul><li><code>git status</code> shows what changed; <code>git diff</code> shows how; <code>git log --oneline</code> shows history.</li>
<li>Write clear commit messages: a short imperative summary ("Add login rate limit").</li>
<li><code>.gitignore</code> keeps matching untracked paths out of normal staging. Keep secrets out of commits and rotate any credentials that were exposed.</li></ul>`,
      codeLang: 'bash',
      code: `git init
git add src/app.js            # stage a file
git commit -m "Add login form validation"
git log --oneline
git remote add origin https://github.com/me/app.git
git push -u origin main`,
      quiz: [
        Q('What does git add do?', ['Creates a commit', 'Stages changes for the next commit', 'Pushes to GitHub', 'Creates a branch'], 1, 'Commit then records what is staged.'),
        Q('Where should secrets like .env files go?', ['Committed for convenience', 'Listed in .gitignore and kept out of the repo', 'In the README', 'In a commit message'], 1, 'Anything pushed may be public forever.'),
        Q('Which command shows unstaged changes line by line?', ['git log', 'git diff', 'git show-branch', 'git stash'], 1, 'git diff --staged shows staged changes.'),
      ],
    },
    {
      id: 'git-branching', title: 'Branches, merge & rebase',
      body: `<p>A <b>branch</b> is a movable pointer to a commit. Create feature branches (<code>git switch -c feature/login</code>) so <code>main</code> stays stable.</p>
<ul><li><b>Merge</b> combines histories and keeps them as they happened (may create a merge commit).</li>
<li><b>Rebase</b> replays your commits on top of another branch for a linear history — never rebase commits others already pulled.</li>
<li><b>Conflicts</b> happen when both sides changed the same lines: edit the file, <code>git add</code>, then continue.</li></ul>`,
      codeLang: 'bash',
      code: `git switch -c feature/search
# ...commit work...
git fetch origin
git rebase origin/main        # replay my commits on latest main
# fix conflicts → git add <file> → git rebase --continue
git push --force-with-lease   # only for an agreed rewrite of your feature branch`,
      quiz: [
        Q('Main difference between merge and rebase?', ['None', 'Merge preserves history with a merge commit; rebase rewrites commits onto a new base for a linear history', 'Rebase deletes branches', 'Merge only works locally'], 1, 'Both integrate changes; they differ in the resulting history.'),
        Q('When should you avoid rebasing?', ['On your own local branch', 'On shared commits others have pulled', 'Before opening a PR', 'Never'], 1, 'Rewriting shared history breaks collaborators.'),
        Q('What does --force-with-lease check before overwriting a remote branch?', ['The hook runtime', 'Whether the branch still points to an expected commit', 'The commit message length', 'Whether Git can merge automatically'], 1, 'Use an explicit expected commit when a background fetch could change your remote-tracking reference.'),
      ],
    },
    {
      id: 'git-workflow', title: 'Team workflows & pull requests',
      body: `<p>Common workflows: <b>GitHub Flow</b> / <b>trunk-based development</b> (short-lived branches merged into main via pull requests, deployed often) and <b>Git Flow</b> (develop/release/hotfix branches, for scheduled releases).</p>
<p>A good <b>pull request</b> is small, has a clear description, passes CI and gets a code review. Useful commands: <code>git stash</code>, <code>git cherry-pick</code>, <code>git revert</code> (safe undo on shared history), <code>git reset</code> (moves your branch — local use), <code>git bisect</code> (find the commit that introduced a bug).</p>`,
      codeLang: 'bash',
      code: `git stash                 # park unfinished work
git switch main && git pull
git revert a1b2c3d        # new commit that undoes a bad commit
git bisect start; git bisect bad; git bisect good v1.4.0`,
      quiz: [
        Q('How do you undo a commit that is already on the shared main branch?', ['git reset --hard and force push', 'git revert <commit>', 'Delete the repo', 'git stash'], 1, 'revert adds a new commit and keeps history intact.'),
        Q('What does git bisect help with?', ['Splitting files', 'Binary-searching history to find the commit that introduced a bug', 'Merging branches', 'Signing commits'], 1, 'Mark good/bad commits until it finds the culprit.'),
        Q('What is trunk-based development?', ['Never using branches', 'Integrating small changes into main frequently, behind CI and often feature flags', 'Long-lived release branches', 'Using SVN'], 1, 'It reduces painful merges.'),
      ],
    },
  ],
  interview: {
    topics: 'Git fundamentals (working tree, staging, commits), branching strategies, merge vs rebase, resolving conflicts, undoing changes (revert, reset, restore), stash, cherry-pick, bisect, pull request and code review practices, and Git internals at a high level',
    questions: [
      IQ('What is the difference between git merge and git rebase?', 'merge commit|merge;rebase|replay|linear;history;shared|public', 'Merge joins branches and preserves history (possibly with a merge commit). Rebase replays commits onto another base for a linear history but rewrites commits, so don’t rebase shared branches.'),
      IQ('How do you undo changes in Git in different situations?', 'restore|checkout;reset;revert;staged|unstage|soft|hard', 'Discard working changes with git restore; unstage with git restore --staged; move a local branch back with git reset (--soft keeps changes, --hard discards); undo a pushed commit safely with git revert.'),
      IQ('How do you resolve a merge conflict?', 'conflict marker|<<<|markers;edit|choose|resolve;add;continue|commit|test', 'Open the conflicted files, decide on the right content between the conflict markers, remove the markers, run tests, git add the files and complete the merge or rebase (commit / rebase --continue).'),
      IQ('Describe a branching strategy you would use in a team.', 'feature branch|branch;pull request|review;main|trunk;ci|release|feature flag', 'Trunk-based / GitHub Flow: short-lived feature branches, pull requests with review and CI checks, merge into main which is always deployable, and feature flags for unfinished work. Git Flow suits scheduled releases.'),
      IQ('What is git stash and when would you use it?', 'temporar|save|park;uncommitted|work in progress;switch|branch;pop|apply', 'stash saves uncommitted changes temporarily and cleans the working tree so you can switch branches or pull; restore them later with git stash pop or apply.'),
      IQ('What makes a good pull request?', 'small|focused;description|context;test|ci;review', 'Small and focused, with a clear title and description (what and why), linked issue, tests and passing CI, screenshots if UI changed, and responsive handling of review comments.'),
    ],
  },
});

addTrack({
  id: 'linux', name: 'Linux & Bash', category: 'devops', icon: 'Sh', color: '#fcc624',
  blurb: 'Navigate servers, manage processes and automate tasks from the command line.',
  lessons: [
    {
      id: 'linux-files', title: 'Files, permissions & navigation',
      body: `<p>Everything in Linux is a file in one tree starting at <code>/</code>. Key commands: <code>pwd</code>, <code>ls -la</code>, <code>cd</code>, <code>cp</code>, <code>mv</code>, <code>rm</code>, <code>mkdir -p</code>, <code>cat</code>, <code>less</code>, <code>find</code>.</p>
<p>Permissions are shown as <code>-rwxr-x---</code>: read/write/execute for <b>owner</b>, <b>group</b> and <b>others</b>. <code>chmod 750 file</code> sets them numerically (r=4, w=2, x=1); <code>chown</code> changes the owner. Use <code>sudo</code> for admin commands — sparingly.</p>`,
      codeLang: 'bash',
      code: `ls -la /var/log
chmod 640 app.conf        # owner rw, group r, others none
chown deploy:www app.conf
find . -type f -name "*.log" -mtime +7 -print   # preview matching older logs`,
      quiz: [
        Q('What permissions does chmod 755 give?', ['Everyone full access', 'Owner rwx, group r-x, others r-x', 'Owner rw only', 'Nobody can execute'], 1, '7 = 4+2+1, 5 = 4+1.'),
        Q('Which command shows hidden files with details?', ['ls', 'ls -la', 'dir', 'cat -a'], 1, '-a includes dotfiles, -l the long format.'),
        Q('What does the x permission mean on a directory?', ['Execute it like a program', 'Allows entering (cd) and accessing files inside', 'Delete it', 'Nothing'], 1, 'Directories need x to be traversed.'),
      ],
    },
    {
      id: 'linux-processes', title: 'Processes, logs & networking',
      body: `<ul><li>Processes: <code>ps aux</code>, <code>top</code>/<code>htop</code>, <code>kill PID</code> (SIGTERM, graceful) vs <code>kill -9</code> (SIGKILL, forced).</li>
<li>Services: <code>systemctl status|start|restart nginx</code>; logs with <code>journalctl -u nginx -f</code> or <code>tail -f /var/log/...</code>.</li>
<li>Resources: <code>df -h</code> (disk), <code>free -h</code> (memory), <code>du -sh *</code>.</li>
<li>Networking: <code>curl -v</code>, <code>ss -tulpn</code> (listening ports), <code>ping</code>, <code>dig</code>, <code>ssh user@host</code>.</li></ul>`,
      codeLang: 'bash',
      code: `ss -tulpn | grep 8080             # who is listening on 8080?
journalctl -u myapp --since "10 min ago"
df -h /                            # disk full?
curl -s -o /dev/null -w "%{http_code}\\n" http://localhost:8080/health`,
      quiz: [
        Q('Difference between kill and kill -9?', ['None', 'kill sends SIGTERM (graceful); -9 sends SIGKILL which cannot be caught', 'kill -9 is gentler', 'kill restarts the process'], 1, 'Try SIGTERM first so the app can clean up.'),
        Q('How do you check free disk space?', ['free -h', 'df -h', 'top', 'ls -s'], 1, 'free shows memory, df shows file systems.'),
        Q('Which command lists listening ports?', ['ss -tulpn (or netstat)', 'ls ports', 'ping', 'chmod'], 0, 'Shows protocol, port and owning process.'),
      ],
    },
    {
      id: 'linux-bash', title: 'Pipes & shell scripting',
      body: `<p>Unix tools do one thing well and combine with <b>pipes</b> (<code>|</code>). Redirect output with <code>&gt;</code> (overwrite), <code>&gt;&gt;</code> (append), <code>2&gt;</code> (errors).</p>
<p>Text power tools: <code>grep</code>, <code>sort</code>, <code>uniq -c</code>, <code>wc -l</code>, <code>cut</code>, <code>awk</code>, <code>sed</code>, <code>xargs</code>.</p>
<p>Use <code>#!/usr/bin/env bash</code> for an executable Bash script. <code>set -euo pipefail</code> changes how Bash handles failed commands, unset variables and pipelines. Error handling still depends on context. Quote variables such as <code>"$file"</code> when an expansion should be one argument.</p>`,
      codeLang: 'bash',
      code: `#!/usr/bin/env bash
set -euo pipefail

# Top 5 IPs hitting the server
awk '{print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -rn | head -5

for file in ./backups/*.sql; do
  gzip "$file"
done`,
      quiz: [
        Q('What does set -e generally do in a Bash script?', ['Enables echo', 'Exits on unhandled command failures, subject to exceptions', 'Sets env vars', 'Runs in the background'], 1, 'Bash has exceptions for contexts such as if tests. Check important or expected failures explicitly.'),
        Q('How do you count unique lines with their frequency?', ['uniq', 'sort | uniq -c', 'wc -l', 'grep -c'], 1, 'uniq only collapses adjacent duplicates, so sort first.'),
        Q('Why quote "$file"?', ['Style only', 'So names with spaces or special characters are handled as one argument', 'Required for numbers', 'To make it read-only'], 1, 'Unquoted variables are split on spaces.'),
      ],
    },
  ],
  interview: {
    topics: 'Linux file system and permissions, processes and signals, systemd services and logs, disk/memory/CPU troubleshooting, networking commands, SSH, pipes and text processing, shell scripting, and debugging a production server',
    questions: [
      IQ('A server is slow. How do you troubleshoot it?', 'top|htop|cpu;memory|free;disk|df|iostat;log|journalctl;network|ss|connection', 'Check load and CPU (top/htop), memory and swap (free), disk space and I/O (df, iostat), recent logs (journalctl, app logs), network connections (ss), and correlate with recent deploys or traffic changes.'),
      IQ('Explain Linux file permissions.', 'owner|user;group;others;read|write|execute|rwx;chmod', 'Each file has read, write and execute bits for owner, group and others, set with chmod (symbolic or octal like 755) and chown for ownership. Directories need x to be entered.'),
      IQ('What is the difference between a process and a thread?', 'memory|address space;share;process|isolat;thread|lightweight', 'A process has its own memory space and resources; threads run inside a process and share its memory, making them lighter but requiring synchronisation.'),
      IQ('What happens when you run kill on a process?', 'signal;sigterm|15;sigkill|9;graceful|clean', 'kill sends a signal, by default SIGTERM, which the process can handle to shut down gracefully. SIGKILL (-9) is forced and cannot be caught, so no cleanup happens.'),
      IQ('How would you find which process is using port 8080?', 'ss|netstat|lsof;port;pid|process', 'Run ss -tulpn | grep 8080 or lsof -i :8080 to see the PID and program, then inspect it with ps.'),
      IQ('How do you find the most frequent error in a large log file?', 'grep;sort;uniq;head|count', 'Filter error lines with grep, extract the relevant part with awk/cut, then sort | uniq -c | sort -rn | head to rank them.'),
    ],
  },
});

addTrack({
  id: 'docker', name: 'Docker', category: 'devops', icon: 'Dk', color: '#2496ed',
  blurb: 'Package apps into containers that run the same everywhere.',
  lessons: [
    {
      id: 'docker-basics', title: 'Images & containers',
      body: `<p>An <b>image</b> is a read-only template (your app + runtime + dependencies) built in <b>layers</b>. A <b>container</b> is a running instance of an image with its own isolated process, file system and network.</p>
<p>Containers share the host kernel, so they start in seconds and are much lighter than virtual machines.</p>
<ul><li><code>docker run -d -p 8080:80 nginx</code> runs a container mapping host port 8080 to container port 80.</li>
<li><code>docker ps</code>, <code>docker logs -f</code>, <code>docker exec -it ID sh</code>, <code>docker stop</code>.</li>
<li>Data inside a container is lost when it is removed — use <b>volumes</b> for persistence.</li></ul>`,
      codeLang: 'bash',
      code: `docker pull postgres:17
docker run -d --name db -e POSTGRES_PASSWORD=dev -p 127.0.0.1:5432:5432 -v pgdata:/var/lib/postgresql/data postgres:17
docker ps
docker logs -f db
docker exec -it db psql -U postgres`,
      quiz: [
        Q('Image vs container?', ['Same thing', 'An image is a template; a container is a running instance of it', 'A container builds images', 'Images run, containers store'], 1, 'Many containers can run from one image.'),
        Q('Why are containers lighter than VMs?', ['They have no OS at all', 'They share the host kernel instead of running a full guest OS', 'They use less disk only', 'They are written in Go'], 1, 'VMs virtualise hardware; containers isolate processes.'),
        Q('How do you keep database data when the container is removed?', ['You can’t', 'Use a volume', 'Commit the container', 'Use -p'], 1, 'Volumes live outside the container lifecycle.'),
      ],
    },
    {
      id: 'docker-dockerfile', title: 'Writing a good Dockerfile',
      body: `<p>A <b>Dockerfile</b> describes how to build an image. Best practices:</p>
<ul><li>Choose a small base image with an explicit version tag, such as <code>node:22-alpine</code>. Pin a tested digest when exact reproducibility matters.</li>
<li>Order instructions for <b>layer caching</b>: copy dependency files and install first, then copy source code.</li>
<li><b>Multi-stage builds</b>: build in one stage, copy only the output into a small runtime image.</li>
<li>Run as a non-root <code>USER</code>, add a <code>.dockerignore</code>, never bake secrets into images.</li></ul>`,
      codeLang: 'dockerfile',
      code: `# build stage
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# runtime stage
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]`,
      quiz: [
        Q('Why copy package.json and run npm ci before copying the source?', ['Required by Docker', 'So the dependency layer is cached and reused when only code changes', 'To make the image bigger', 'To run tests'], 1, 'Layers rebuild from the first changed instruction.'),
        Q('What is the benefit of a multi-stage build?', ['Faster networking', 'Smaller, safer runtime images without build tools', 'More containers', 'Automatic scaling'], 1, 'Only the artefacts are copied to the final stage.'),
        Q('Why add USER node (non-root)?', ['Performance', 'Limits damage if the container is compromised', 'Required for EXPOSE', 'It enables logs'], 1, 'Least privilege.'),
      ],
    },
    {
      id: 'docker-compose', title: 'Docker Compose & networking',
      body: `<p><b>Docker Compose</b> defines multi-container apps in <code>compose.yaml</code>: services, networks, volumes and environment. <code>docker compose up -d</code> starts everything.</p>
<p>Services on the same Compose network reach each other by <b>service name</b> (<code>db:5432</code>). Use <code>depends_on</code> with healthchecks for startup order, and <code>.env</code> files for configuration in development.</p>`,
      codeLang: 'yaml',
      code: `services:
  api:
    build: .
    ports: ["3000:3000"]
    environment:
      DATABASE_URL: postgres://postgres:dev@db:5432/app
    depends_on:
      db: { condition: service_healthy }
  db:
    image: postgres:17
    environment: { POSTGRES_PASSWORD: dev, POSTGRES_DB: app }
    volumes: [pgdata:/var/lib/postgresql/data]
    healthcheck: { test: ["CMD", "pg_isready"], interval: 5s }
volumes:
  pgdata:`,
      quiz: [
        Q('How does the api container reach the database in this Compose file?', ['localhost:5432', 'db:5432 (the service name)', 'The host IP only', 'It can’t'], 1, 'Compose provides DNS by service name.'),
        Q('What does docker compose up -d do?', ['Deletes containers', 'Builds/starts all services in the background', 'Pushes images', 'Runs tests'], 1, '-d means detached.'),
        Q('Is Compose usually used to run large production clusters?', ['Yes, always', 'Mostly for local development and simple deployments; orchestrators like Kubernetes handle clusters', 'Only on Windows', 'It cannot run in production'], 1, 'Kubernetes or ECS handle scaling and self-healing across machines.'),
      ],
    },
  ],
  interview: {
    topics: 'containers vs virtual machines, images and layers, Dockerfile best practices, multi-stage builds, volumes and networking, Docker Compose, image security and size, registries, and debugging containers',
    questions: [
      IQ('What is the difference between a container and a virtual machine?', 'kernel;guest os|operating system;lightweight|fast|start;isolat|hypervisor', 'VMs virtualise hardware with a hypervisor and each runs a full guest OS; containers share the host kernel and isolate processes with namespaces and cgroups, so they are lighter and start faster but with weaker isolation.'),
      IQ('How do you make Docker images smaller and more secure?', 'multi-stage;alpine|slim|distroless;non-root|user;dockerignore|layer;scan|vulnerab', 'Multi-stage builds, slim/distroless base images, fewer layers and a .dockerignore, install only production dependencies, run as non-root, pin versions, keep secrets out and scan images for vulnerabilities.'),
      IQ('Explain Docker layer caching.', 'layer;cache;instruction|order;change|invalidat', 'Each Dockerfile instruction creates a cached layer. When an instruction or its inputs change, that layer and all after it rebuild, so put rarely-changing steps (dependency install) before frequently-changing ones (source copy).'),
      IQ('How do you persist data in Docker?', 'volume;bind mount;container.*remov|ephemeral|lost|lifecycle', 'Container file systems are ephemeral. Use named volumes (managed by Docker) or bind mounts (host directories) to keep data beyond the container’s lifecycle.'),
      IQ('What is the difference between CMD and ENTRYPOINT?', 'cmd|default|override;entrypoint|executable|fixed;argument', 'ENTRYPOINT sets the executable that always runs; CMD provides default arguments (or the default command) that can be overridden at docker run. Together, CMD supplies default arguments to ENTRYPOINT.'),
      IQ('How would you debug a container that keeps crashing?', 'logs;exec|shell;inspect|exit code;restart|health|oom', 'Check docker logs and docker inspect (exit code, OOMKilled), run it interactively or override the entrypoint to get a shell, verify config/env vars and ports, and check healthchecks and resource limits.'),
    ],
  },
});

addTrack({
  id: 'kubernetes', name: 'Kubernetes', category: 'devops', icon: 'K8s', color: '#326ce5',
  blurb: 'Run containers at scale: pods, deployments, services and self-healing.',
  lessons: [
    {
      id: 'k8s-core', title: 'Pods, Deployments & Services',
      body: `<p>Kubernetes (K8s) runs containers across a <b>cluster</b> of nodes. You declare the desired state in YAML and controllers keep reality matching it.</p>
<ul><li><b>Pod</b>: smallest unit — one or more containers sharing network and storage. Pods are disposable.</li>
<li><b>Deployment</b>: keeps N replicas of a pod running, does rolling updates and rollbacks.</li>
<li><b>Service</b>: a stable virtual IP/DNS name load-balancing to matching pods (ClusterIP, NodePort, LoadBalancer).</li>
<li><b>Ingress</b>: HTTP routing from outside the cluster to services.</li></ul>`,
      codeLang: 'yaml',
      code: `apiVersion: apps/v1
kind: Deployment
metadata: { name: api }
spec:
  replicas: 3
  selector: { matchLabels: { app: api } }
  template:
    metadata: { labels: { app: api } }
    spec:
      containers:
        - name: api
          image: ghcr.io/acme/api:1.4.2
          ports: [{ containerPort: 3000 }]
---
apiVersion: v1
kind: Service
metadata: { name: api }
spec:
  selector: { app: api }
  ports: [{ port: 80, targetPort: 3000 }]`,
      quiz: [
        Q('What keeps 3 replicas of your app running if one crashes?', ['The Service', 'The Deployment (via its ReplicaSet)', 'The Ingress', 'kubectl'], 1, 'Controllers reconcile actual state to desired state.'),
        Q('Why use a Service instead of pod IPs?', ['Pods are faster', 'Pods are replaced and change IPs; a Service gives a stable name and load-balances', 'Services store data', 'Required for logs'], 1, 'Selectors match pods by label.'),
        Q('What is the smallest deployable unit in Kubernetes?', ['Container', 'Pod', 'Node', 'Namespace'], 1, 'A pod wraps one or more containers.'),
      ],
    },
    {
      id: 'k8s-config', title: 'Config, secrets, probes & resources',
      body: `<ul><li><b>ConfigMap</b> and <b>Secret</b> inject configuration as env vars or files (Secrets are only base64 by default — enable encryption at rest / use an external secrets manager).</li>
<li><b>Probes</b>: <i>liveness</i> restarts a stuck container; <i>readiness</i> removes a pod from Service traffic until it is ready; <i>startup</i> for slow starters.</li>
<li>The scheduler accounts for CPU and memory <b>requests</b>. CPU <b>limits</b> can throttle a container. Memory limits can lead to an <code>OOMKilled</code> termination under memory pressure.</li>
<li><b>HorizontalPodAutoscaler</b> scales replicas on CPU or custom metrics.</li></ul>`,
      codeLang: 'yaml',
      code: `containers:
  - name: api
    image: ghcr.io/acme/api:1.4.2
    envFrom: [{ configMapRef: { name: api-config } }, { secretRef: { name: api-secrets } }]
    resources:
      requests: { cpu: 250m, memory: 256Mi }
      limits: { memory: 512Mi }
    readinessProbe: { httpGet: { path: /ready, port: 3000 } }
    livenessProbe:  { httpGet: { path: /health, port: 3000 }, initialDelaySeconds: 10 }`,
      quiz: [
        Q('What does a failing readiness probe do?', ['Restarts the container', 'Stops sending Service traffic to that pod', 'Deletes the Deployment', 'Nothing'], 1, 'Liveness failures restart; readiness failures remove from load balancing.'),
        Q('What can happen when a container exceeds its memory limit?', ['It always slows down', 'The kernel can OOM-kill it', 'The limit automatically increases', 'The node always reboots'], 1, 'An OOM kill can terminate the container. Its restart policy determines whether Kubernetes restarts it.'),
        Q('Are Kubernetes Secrets encrypted by default?', ['Yes, strongly', 'No — only base64-encoded unless encryption at rest is configured', 'Only in Minikube', 'They are hashed'], 1, 'Restrict access with RBAC and enable encryption.'),
      ],
    },
    {
      id: 'k8s-operations', title: 'kubectl, rollouts & troubleshooting',
      body: `<p>Everyday <code>kubectl</code>: <code>get</code>, <code>describe</code>, <code>logs</code>, <code>exec</code>, <code>apply -f</code>, <code>rollout status|undo</code>, <code>port-forward</code>.</p>
<p>Troubleshooting pod states: <b>Pending</b> (no node has resources / unbound volume), <b>ImagePullBackOff</b> (wrong image or registry auth), <b>CrashLoopBackOff</b> (app keeps exiting — check logs <code>--previous</code>), <b>OOMKilled</b>. Teams package manifests with <b>Helm</b> or Kustomize and deploy with GitOps tools (Argo CD, Flux).</p>`,
      codeLang: 'bash',
      code: `kubectl get pods -n shop
kubectl describe pod api-7d9c-x2 -n shop      # events: why is it failing?
kubectl logs api-7d9c-x2 -n shop --previous   # logs from the crashed run
kubectl rollout undo deployment/api -n shop   # roll back a bad release
kubectl port-forward svc/api 8080:80 -n shop`,
      quiz: [
        Q('A pod shows CrashLoopBackOff. First step?', ['Delete the cluster', 'Check logs (with --previous) and describe the pod', 'Increase replicas', 'Restart the node'], 1, 'The app is crashing on start; logs and events tell you why.'),
        Q('What does ImagePullBackOff usually mean?', ['Out of memory', 'Wrong image name/tag or missing registry credentials', 'Bad readiness probe', 'Too many replicas'], 1, 'Check the image reference and imagePullSecrets.'),
        Q('How do you roll back a bad Deployment?', ['kubectl delete', 'kubectl rollout undo deployment/<name>', 'Edit the pod', 'Scale to zero'], 1, 'Deployments keep revision history.'),
      ],
    },
  ],
  interview: {
    topics: 'Kubernetes architecture (control plane, etcd, scheduler, kubelet), pods, Deployments, ReplicaSets, StatefulSets, DaemonSets, Services and Ingress, ConfigMaps and Secrets, probes, resource requests and limits, autoscaling, rolling updates, troubleshooting pod failures, Helm and GitOps',
    questions: [
      IQ('Explain the Kubernetes architecture.', 'control plane|master;api server;etcd;scheduler;kubelet|node|worker', 'The control plane has the API server (front door), etcd (cluster state), the scheduler (places pods) and controller managers (reconcile state). Worker nodes run the kubelet, a container runtime and kube-proxy.'),
      IQ('What is the difference between a Deployment and a StatefulSet?', 'stateless;stateful|database;stable|identity|name;volume|storage', 'Deployments manage interchangeable stateless pods. StatefulSets give pods stable names, ordered startup and their own persistent volumes — for databases and clustered stateful apps.'),
      IQ('What are liveness and readiness probes?', 'liveness|restart;readiness|traffic;health|endpoint;startup', 'Liveness probes detect a stuck container and restart it; readiness probes decide whether a pod receives Service traffic; startup probes protect slow-starting apps from early liveness failures.'),
      IQ('A pod is stuck in CrashLoopBackOff. How do you debug it?', 'logs|previous;describe|events;config|env|secret;oom|exit code|probe', 'Use kubectl logs --previous and kubectl describe for events and exit codes, check config/env/secrets, image and command, probe settings and resource limits (OOMKilled), and reproduce locally if needed.'),
      IQ('Explain resource requests and limits.', 'request|schedul;limit|cap;cpu|throttl;memory|oom', 'The scheduler accounts for requests when placing a Pod. A CPU limit can cause throttling, and a memory limit can cause an out-of-memory kill under pressure.'),
      IQ('How do Services and Ingress expose applications?', 'clusterip;nodeport|loadbalancer;ingress|http|host|path;selector|label', 'Services select pods by label and give a stable endpoint: ClusterIP (internal), NodePort, or LoadBalancer (cloud LB). Ingress (with an ingress controller) routes external HTTP(S) by host and path to Services, with TLS.'),
    ],
  },
});

addTrack({
  id: 'cloud', name: 'AWS & Azure', category: 'devops', icon: 'AWS', color: '#ff9900',
  blurb: 'Core cloud services, architecture and security on AWS and Microsoft Azure.',
  lessons: [
    {
      id: 'cloud-core', title: 'Core services: compute, storage, databases',
      body: `<p>The same building blocks exist on every cloud:</p>
<table class="mini"><tr><th>Need</th><th>AWS</th><th>Azure</th></tr>
<tr><td>Virtual machines</td><td>EC2</td><td>Virtual Machines</td></tr>
<tr><td>Serverless functions</td><td>Lambda</td><td>Functions</td></tr>
<tr><td>Containers</td><td>ECS / EKS / Fargate</td><td>Container Apps / AKS</td></tr>
<tr><td>Object storage</td><td>S3</td><td>Blob Storage</td></tr>
<tr><td>Managed SQL</td><td>RDS / Aurora</td><td>Azure SQL / PostgreSQL</td></tr>
<tr><td>NoSQL</td><td>DynamoDB</td><td>Cosmos DB</td></tr>
<tr><td>Queues / events</td><td>SQS / SNS / EventBridge</td><td>Service Bus / Event Grid</td></tr></table>
<p><b>Regions</b> are geographic areas. Supported regions offer multiple <b>availability zones</b> as separate failure domains. Check service and SKU support before designing a multi-zone workload.</p>`,
      codeLang: 'bash',
      code: `aws s3 cp report.pdf s3://acme-reports/2026/ --sse AES256
aws ec2 describe-instances --filters "Name=tag:env,Values=prod"
az storage blob upload --account-name acmestore -c reports -f report.pdf -n 2026/report.pdf`,
      quiz: [
        Q('Which AWS service stores files/objects?', ['EC2', 'S3', 'RDS', 'Lambda'], 1, 'S3 is object storage; Azure’s equivalent is Blob Storage.'),
        Q('What is an availability zone?', ['A pricing tier', 'An isolated data centre (group) within a region', 'A country', 'A VPC subnet type'], 1, 'Multi-AZ deployments survive a data centre failure.'),
        Q('Azure’s equivalent of AWS Lambda is…', ['Azure VMs', 'Azure Functions', 'Cosmos DB', 'AKS'], 1, 'Both run code without managing servers.'),
      ],
    },
    {
      id: 'cloud-security', title: 'IAM, networking & security',
      body: `<ul><li><b>IAM</b> controls who can do what. Follow <b>least privilege</b>; use roles (temporary credentials) for apps instead of long-lived access keys; enforce MFA. Azure uses Entra ID + RBAC.</li>
<li><b>VPC / VNet</b>: your private network. Put databases in <b>private subnets</b>; expose only load balancers publicly. Security groups / NSGs are firewalls.</li>
<li>Encrypt data at rest (KMS / Key Vault) and in transit (TLS). Store secrets in Secrets Manager / Key Vault.</li>
<li><b>Shared responsibility</b>: the provider secures the cloud; you secure what you put in it.</li></ul>`,
      codeLang: 'json',
      code: `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:GetObject"],
    "Resource": "arn:aws:s3:::acme-reports/*"
  }]
}`,
      quiz: [
        Q('How should an app running on EC2 get AWS credentials?', ['Hard-coded access keys', 'An IAM role attached to the instance', 'The root account', 'Environment variables committed to Git'], 1, 'Roles give automatically rotated temporary credentials.'),
        Q('Where should a production database live?', ['Public subnet with open port', 'Private subnet reachable only from the app tier', 'On a laptop', 'In S3'], 1, 'Minimise exposure.'),
        Q('What is the shared responsibility model?', ['The provider handles everything', 'The provider secures the infrastructure; customers secure their data, config and access', 'Customers secure data centres', 'Security is optional'], 1, 'Misconfiguration is the customer’s responsibility.'),
      ],
    },
    {
      id: 'cloud-architecture', title: 'Architecture, scaling & cost',
      body: `<p>A typical scalable web architecture: DNS (Route 53 / Azure DNS) → CDN (CloudFront / Front Door) → load balancer → auto-scaling app tier (containers or VMs) → managed database with replicas + cache (ElastiCache / Azure Managed Redis) → object storage.</p>
<p><b>Infrastructure as Code</b> (Terraform, CloudFormation, Bicep) makes environments reproducible. Right-size capacity, use commitments for predictable usage, consider spot capacity for interruptible work, and set budgets and alerts. AWS and Azure Well-Architected guidance both cover operational excellence, security, reliability, performance efficiency and cost optimization. AWS also has a separate sustainability pillar.</p>`,
      codeLang: 'hcl',
      code: `resource "aws_s3_bucket" "reports" {
  bucket = "acme-reports"
}

resource "aws_autoscaling_group" "web" {
  min_size            = 2
  max_size            = 10
  vpc_zone_identifier = var.private_subnets   # spread across AZs
  launch_template { id = aws_launch_template.web.id }
}`,
      quiz: [
        Q('Why use Infrastructure as Code?', ['It is required by AWS', 'Reproducible, reviewable, version-controlled infrastructure', 'It is cheaper per hour', 'It replaces monitoring'], 1, 'Changes go through code review and can be recreated.'),
        Q('Spot instances are best for…', ['Production databases', 'Interruptible, fault-tolerant workloads like batch jobs', 'Domain controllers', 'Anything critical'], 1, 'They are cheap but can be reclaimed.'),
        Q('What does a CDN improve?', ['Database consistency', 'Latency and load for static/cacheable content by serving it near users', 'IAM security', 'Backup speed'], 1, 'Edge locations cache content.'),
      ],
    },
  ],
  interview: {
    topics: 'cloud fundamentals on AWS and Azure (regions and availability zones, compute options EC2/Lambda/containers, storage S3/Blob, managed databases, queues), IAM and least privilege, VPC networking and security groups, high availability and disaster recovery, autoscaling, Infrastructure as Code (Terraform), serverless trade-offs, cost optimisation and the Well-Architected Framework',
    questions: [
      IQ('How would you design a highly available web application on AWS or Azure?', 'multi|availability zone|az;load balancer;auto ?scal;database|replica|multi-az;cdn|backup', 'Deploy across multiple availability zones behind a load balancer with an auto-scaling app tier, a managed multi-AZ database with replicas and backups, caching, a CDN for static content, health checks and monitoring — and multi-region if needed for disaster recovery.'),
      IQ('What is IAM and what is least privilege?', 'identity|user|role;permission|policy;least privilege|minimum;mfa|temporary', 'IAM manages identities and their permissions via policies. Least privilege means granting only the permissions needed; use roles with temporary credentials for services, MFA for people and regular access reviews.'),
      IQ('When would you choose serverless (Lambda/Functions) over containers or VMs?', 'event|spiky|bursty;pay per|cost;cold start;duration|limit;no server|manage', 'Serverless suits event-driven, spiky or low-traffic workloads with short executions — no servers to manage and pay per use. Containers/VMs fit long-running, steady or latency-sensitive workloads and avoid cold starts and execution limits.'),
      IQ('How do you reduce cloud costs?', 'right-siz|rightsiz;auto ?scal;reserved|savings plan|spot;budget|alert|monitor;storage|lifecycle|idle', 'Right-size resources, autoscale and shut down idle ones, use reserved instances/savings plans for steady load and spot for flexible work, storage lifecycle policies, caching/CDN, and budgets with alerts and tagging for visibility.'),
      IQ('What is the shared responsibility model?', 'provider|aws|azure;customer|you;infrastructure|physical;data|configur|access', 'The cloud provider secures the underlying infrastructure (hardware, facilities, managed service internals); the customer secures what they deploy — data, identity and access, network configuration, OS patches on VMs and application code.'),
      IQ('What is Infrastructure as Code and why use it?', 'terraform|cloudformation|bicep|arm;version control|git;reproduc|consisten;review|drift', 'Defining infrastructure in code (Terraform, CloudFormation, Bicep) makes environments reproducible and consistent, reviewable through pull requests, versioned in Git, and easy to recreate; it prevents configuration drift.'),
    ],
  },
});

addTrack({
  id: 'cicd', name: 'CI/CD', category: 'devops', icon: 'CI', color: '#a855f7',
  blurb: 'Automate building, testing and deploying software safely and often.',
  lessons: [
    {
      id: 'cicd-pipelines', title: 'Continuous integration pipelines',
      body: `<p><b>Continuous Integration</b> (CI): every push runs an automated pipeline — install, lint, test, build — so problems are found within minutes. <b>Continuous Delivery</b> keeps every change releasable; <b>Continuous Deployment</b> ships it to production automatically.</p>
<p>Popular tools: GitHub Actions, GitLab CI, Jenkins, Azure DevOps, CircleCI. Pipelines run as <b>jobs</b> made of <b>steps</b>, triggered by events (push, pull request, schedule). Cache dependencies and run jobs in parallel to keep them fast.</p>`,
      codeLang: 'yaml',
      code: `# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm run lint
      - run: npm test`,
      quiz: [
        Q('Continuous Delivery vs Continuous Deployment?', ['Same thing', 'Delivery keeps changes releasable (manual approval); Deployment releases every passing change automatically', 'Deployment is only for mobile', 'Delivery skips tests'], 1, 'Both rely on solid automated tests.'),
        Q('Main goal of CI?', ['Fewer commits', 'Integrate often and detect breakages quickly with automated builds and tests', 'Replace code review', 'Deploy on Fridays'], 1, 'Small, frequent integration avoids painful merges.'),
        Q('How do you speed up a slow pipeline?', ['Remove tests', 'Cache dependencies, parallelise jobs and run only affected tests', 'Use bigger commits', 'Run nightly only'], 1, 'Fast feedback keeps developers productive.'),
      ],
    },
    {
      id: 'cicd-deploy', title: 'Deployment strategies',
      body: `<ul><li><b>Rolling</b>: replace instances gradually — simple, but old and new versions run together.</li>
<li><b>Blue-green</b>: run the new version (green) alongside the old (blue), switch traffic at once, switch back instantly if needed.</li>
<li><b>Canary</b>: send a small % of traffic to the new version, watch metrics, then increase.</li>
<li><b>Feature flags</b>: deploy code dark and enable features separately from deployments.</li></ul>
<p>Database changes must be backward compatible (expand → migrate → contract) so a rollback doesn’t break.</p>`,
      codeLang: 'text',
      code: `Canary rollout
  v2 → 5% traffic   watch error rate, latency (10 min)
  v2 → 25%          still healthy?
  v2 → 100%         done   (any alert → automatic rollback to v1)`,
      quiz: [
        Q('Which strategy allows an instant switch back to the old version?', ['Rolling', 'Blue-green', 'Recreate', 'Manual FTP'], 1, 'The old environment stays running until you are confident.'),
        Q('What is a canary release?', ['Testing on birds', 'Releasing to a small share of users first and monitoring before full rollout', 'A nightly build', 'A hotfix branch'], 1, 'Limits blast radius.'),
        Q('Why separate deploy from release with feature flags?', ['Faster builds', 'Ship code safely and turn features on/off without redeploying', 'Smaller images', 'Required by Kubernetes'], 1, 'Also enables gradual rollouts and A/B tests.'),
      ],
    },
    {
      id: 'cicd-observability', title: 'DevSecOps & observability',
      body: `<p>Build security into the pipeline (<b>DevSecOps</b>): dependency scanning (Dependabot, npm audit), static analysis (SAST), secret scanning, container image scanning, and signed artefacts. Secrets come from the CI secret store, never the repo.</p>
<p>After deploying, use metrics, logs and traces to understand how the release is behaving. Alert on user-facing symptoms tied to service-level objectives. DORA's current five metrics are change lead time, deployment frequency, failed deployment recovery time, change fail rate and deployment rework rate.</p>`,
      codeLang: 'yaml',
      code: `- name: Scan dependencies
  run: npm audit --audit-level=high
- name: Scan image
  uses: aquasecurity/trivy-action@0.28.0
  with: { image-ref: "ghcr.io/acme/api:\${{ github.sha }}", severity: "CRITICAL,HIGH" }
- name: Deploy
  env: { API_TOKEN: "\${{ secrets.DEPLOY_TOKEN }}" }
  run: ./deploy.sh`,
      quiz: [
        Q('What are the three pillars of observability?', ['CPU, RAM, disk', 'Metrics, logs and traces', 'Build, test, deploy', 'Dev, QA, prod'], 1, 'Together they explain what happened and why.'),
        Q('Where should deployment credentials live?', ['In the workflow YAML', 'In the CI system’s encrypted secrets store', 'In the README', 'In the Docker image'], 1, 'They are injected at runtime and masked in logs.'),
        Q('Which is a DORA metric?', ['Lines of code', 'Deployment frequency', 'Number of meetings', 'Test count'], 1, 'DORA also tracks change lead time, failed deployment recovery time, change fail rate and deployment rework rate.'),
      ],
    },
  ],
  interview: {
    topics: 'CI/CD concepts, pipeline design (build, test, scan, deploy stages), GitHub Actions/GitLab/Jenkins, artefacts and environments, deployment strategies (rolling, blue-green, canary), feature flags, rollbacks and database migrations, DevSecOps, secrets management, monitoring/observability, SLOs, incident response and DORA metrics',
    questions: [
      IQ('Describe a CI/CD pipeline you would set up for a web service.', 'lint|test;build;scan|security;artifact|image|registry;staging|environment;deploy|approval|rollback', 'On every push/PR: install, lint, unit and integration tests, security scans, build a versioned artefact or image and push it to a registry. Then deploy to staging, run smoke/e2e tests, and promote to production (with approval or automatically) using a safe strategy and automatic rollback.'),
      IQ('Compare rolling, blue-green and canary deployments.', 'rolling|gradual;blue-green|switch|two environments;canary|small|percent;rollback|risk', 'Rolling replaces instances gradually (cheap, mixed versions). Blue-green runs two environments and switches traffic at once (instant rollback, double resources). Canary sends a small percentage of traffic first and expands while monitoring (lowest risk).'),
      IQ('How do you handle database migrations in continuous deployment?', 'backward compatib|compatible;expand|contract;migration tool|flyway|liquibase;rollback|separate', 'Make migrations backward compatible using expand-and-contract: add new columns/tables first, deploy code that works with both, backfill, then remove old structures later. Version migrations with tools like Flyway/Liquibase and run them as a pipeline step.'),
      IQ('How do you manage secrets in CI/CD?', 'secret store|secrets manager|vault|key vault;never commit|repo;inject|environment;rotat|least privilege|oidc', 'Keep secrets out of the repo, store them in the CI secret store or a vault, inject them at runtime, mask them in logs, scope them per environment with least privilege, rotate them and prefer short-lived OIDC credentials to cloud providers.'),
      IQ('What would you monitor after a deployment?', 'error rate|errors;latency;throughput|traffic;saturation|cpu|memory;log|trace|alert|slo', 'The golden signals — latency, traffic, errors and saturation — plus business metrics, logs and traces, compared to the previous version, with SLO-based alerts that trigger rollback.'),
      IQ('What are DORA metrics?', 'deployment frequency;lead time;change fail;recover;rework', 'The five measures are change lead time, deployment frequency, failed deployment recovery time, change fail rate and deployment rework rate.'),
    ],
  },
});
