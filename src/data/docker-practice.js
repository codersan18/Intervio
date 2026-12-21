// Read the Dockerfile instructions used by these exercises without building an image.
(() => {
  const supported = new Set(['FROM', 'WORKDIR', 'COPY', 'RUN', 'USER', 'EXPOSE', 'CMD', 'ENTRYPOINT', 'HEALTHCHECK']);
  const words = value => value.trim().split(/\s+/);
  const equal = (left, right) => JSON.stringify(left) === JSON.stringify(right);

  function operands(value) {
    if (!value.startsWith('[')) return words(value);
    const args = JSON.parse(value);
    if (!Array.isArray(args) || !args.length || args.some(arg => typeof arg !== 'string')) {
      throw new Error('Use a JSON array of strings for exec-form commands or JSON-form COPY.');
    }
    return args;
  }

  function parse(code) {
    const stages = [];
    let pending = '';
    for (const raw of code.split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      pending += line;
      if (line.endsWith('\\')) {
        pending = pending.slice(0, -1);
        continue;
      }
      const match = /^([a-z]+)\s+(.+)$/i.exec(pending);
      pending = '';
      if (!match) throw new Error('Enter an instruction followed by its arguments.');
      const op = match[1].toUpperCase();
      const value = match[2].trim();
      if (!supported.has(op)) throw new Error(op + ' is outside the instructions covered by these exercises.');
      if (op === 'FROM') {
        const from = /^(\S+)(?:\s+AS\s+([a-z0-9_.-]+))?$/i.exec(value);
        if (!from) throw new Error('Use FROM image or FROM image AS stage.');
        stages.push({ image: from[1], alias: from[2], instructions: [] });
        continue;
      }
      if (!stages.length) throw new Error('Start the Dockerfile with FROM.');
      if (['COPY', 'CMD', 'ENTRYPOINT'].includes(op)) {
        const flags = {};
        let args = value;
        if (op === 'COPY') {
          while (args.startsWith('--')) {
            const flag = /^--(from|chown)=([^\s]+)\s+/i.exec(args);
            if (!flag || Object.hasOwn(flags, flag[1])) throw new Error('Use COPY flags in --name=value form.');
            flags[flag[1]] = flag[2];
            args = args.slice(flag[0].length);
          }
        }
        const argsList = operands(args);
        if (op === 'COPY' && argsList.length < 2) throw new Error('COPY needs a source and destination.');
        stages.at(-1).instructions.push({ op, value, flags, args: argsList });
      } else {
        stages.at(-1).instructions.push({ op, value });
      }
    }
    if (pending) throw new Error('Finish the instruction after the line continuation.');
    if (!stages.length) throw new Error('Add a FROM instruction.');
    return stages;
  }

  const instructions = (stage, op) => stage?.instructions.filter(instruction => instruction.op === op) ?? [];
  const last = (stage, op) => instructions(stage, op).at(-1);
  const exec = (stage, op, args) => {
    const command = last(stage, op);
    return command?.value.startsWith('[') && equal(command.args, args);
  };
  const copy = (stage, sources, destinations, from) =>
    instructions(stage, 'COPY').find(instruction =>
      instruction.flags.from === from &&
      equal(instruction.args.slice(0, -1).sort(), [...sources].sort()) &&
      destinations.includes(instruction.args.at(-1)));
  const inOrder = (stage, ...steps) => steps.every((step, i) =>
    step && (i === 0 || stage.instructions.indexOf(steps[i - 1]) < stage.instructions.indexOf(step)));
  const findRun = (stage, args) => instructions(stage, 'RUN').find(step => equal(words(step.value), args));

  function grade(code, problem) {
    try {
      const stages = parse(code);
      return {
        ok: true,
        results: problem.checks.map(([label, check]) => ({ label, pass: Boolean(check(stages.at(-1), stages)) })),
      };
    } catch (error) {
      return { ok: false, error: error instanceof SyntaxError ? 'Use valid JSON with double-quoted strings.' : error.message };
    }
  }

  function exercise(id, title, difficulty, tags, description, hint, fixture, starter, solution, checks) {
    return {
      id: 'docker-' + id, title, difficulty, tags, description, hint, fixture, checks,
      starter: { docker: starter }, solution: { docker: solution },
    };
  }

  const node = 'node:22-alpine';
  const nginx = 'nginx:1.28-alpine';
  const nodeFrom = 'FROM ' + node;
  const nginxFrom = 'FROM ' + nginx;
  const appDir = 'WORKDIR /app';
  const nodeCmd = 'CMD ["node", "server.js"]';
  const nodeStarter = [nodeFrom, appDir];
  const dockerfile = (...steps) => steps.join('\n') + '\n';
  const stageBase = (image, count = 1) => (stage, stages) => stages.length === count && stage.image === image;

  const problems = [
    exercise('start-node-service', 'Containerize a Node.js service', 'Easy', ['FROM', 'COPY', 'CMD'],
      '<p>Use <code>node:22-alpine</code> as the only base image. Set <code>/app</code> as the working directory, copy <code>server.js</code> there, declare TCP port <code>8080</code>, and start the service with an exec-form <code>CMD</code>.</p>',
      'Use WORKDIR before COPY server.js ./ and put the executable and script in a JSON array.',
      'server.js\nrequire("node:http").createServer((req, res) => res.end("OK")).listen(8080, "0.0.0.0");',
      dockerfile(nodeFrom, 'WORKDIR /srv', 'CMD node server.js'),
      dockerfile(...nodeStarter, 'COPY server.js ./', 'EXPOSE 8080', nodeCmd), [
        ['Uses node:22-alpine in a single stage', stageBase(node)],
        ['Copies server.js into /app before starting it', stage =>
          last(stage, 'WORKDIR')?.value === '/app' &&
          inOrder(stage, last(stage, 'WORKDIR'), copy(stage, ['server.js'], ['.', './', '/app/', '/app/server.js']), last(stage, 'CMD'))],
        ['Declares TCP port 8080', stage => instructions(stage, 'EXPOSE').some(step =>
          words(step.value).some(port => /^8080(?:\/tcp)?$/.test(port)))],
        ['Starts node server.js in exec form', stage => !last(stage, 'ENTRYPOINT') && exec(stage, 'CMD', ['node', 'server.js'])],
      ]),
    exercise('cache-dependencies', 'Cache dependency installation', 'Medium', ['COPY', 'RUN', 'Build cache'],
      '<p>In the supplied Node.js stage, copy <code>package.json</code> and <code>package-lock.json</code> together into <code>/app</code>. Run <code>npm ci</code>, then copy <code>src/</code> into <code>/app/src/</code>. Source edits should leave the install layer reusable.</p>',
      'Put both package files in the first COPY and move the source COPY below RUN npm ci.',
      'package.json\npackage-lock.json\nsrc/server.js',
      dockerfile(...nodeStarter, 'COPY src/ ./src/', 'COPY package.json package-lock.json ./', 'RUN npm ci'),
      dockerfile(...nodeStarter, 'COPY package.json package-lock.json ./', 'RUN npm ci', 'COPY src/ ./src/'), [
        ['Uses one Node.js stage with /app as its working directory', (stage, stages) =>
          stageBase(node)(stage, stages) && last(stage, 'WORKDIR')?.value === '/app'],
        ['Copies both manifests before running npm ci', stage =>
          inOrder(stage, last(stage, 'WORKDIR'), copy(stage, ['package.json', 'package-lock.json'], ['.', './', '/app/']),
            findRun(stage, ['npm', 'ci']))],
        ['Copies source after installation, in a separate layer', stage => {
          const copies = instructions(stage, 'COPY');
          return copies.length === 2 && inOrder(stage, findRun(stage, ['npm', 'ci']),
            copy(stage, ['src/'], ['src/', './src/', '/app/src/']));
        }],
      ]),
    exercise('non-root-runtime', 'Set a non-root runtime user', 'Easy', ['USER', 'COPY', 'Ownership'],
      '<p>In the supplied Node.js stage, copy <code>server.js</code> into <code>/app</code> with UID and GID <code>10001</code> as its owner and group. Run the service as <code>10001:10001</code>.</p>',
      'Set ownership at copy time with COPY --chown=10001:10001 and select that identity with USER.',
      'server.js\nrequire("node:http").createServer((req, res) => res.end("OK")).listen(8080, "0.0.0.0");',
      dockerfile(...nodeStarter, 'COPY server.js ./', 'USER root', nodeCmd),
      dockerfile(...nodeStarter, 'COPY --chown=10001:10001 server.js ./', 'USER 10001:10001', nodeCmd), [
        ['Keeps one Node.js stage with /app as its working directory', (stage, stages) =>
          stageBase(node)(stage, stages) && last(stage, 'WORKDIR')?.value === '/app'],
        ['Copies server.js with ownership 10001:10001', stage => {
          const file = copy(stage, ['server.js'], ['.', './', '/app/', '/app/server.js']);
          return instructions(stage, 'COPY').length === 1 && inOrder(stage, last(stage, 'WORKDIR'), file) &&
            file.flags.chown === '10001:10001';
        }],
        ['Runs the service as UID and GID 10001', stage => last(stage, 'USER')?.value === '10001:10001' &&
          !last(stage, 'ENTRYPOINT') && exec(stage, 'CMD', ['node', 'server.js'])],
      ]),
    exercise('entrypoint-defaults', 'Provide overridable CLI defaults', 'Easy', ['ENTRYPOINT', 'CMD'],
      '<p>Make the supplied image always invoke <code>node cli.js</code> and default to <code>--format json</code>. Use exec forms so a user can replace the default arguments by supplying their own at container startup.</p>',
      'Put node and cli.js in ENTRYPOINT. Put only the default arguments in CMD.',
      'cli.js\nconsole.log(process.argv.slice(2).join(" "));',
      dockerfile(...nodeStarter, 'COPY cli.js ./', 'CMD node cli.js --format json'),
      dockerfile(...nodeStarter, 'COPY cli.js ./', 'ENTRYPOINT ["node", "cli.js"]', 'CMD ["--format", "json"]'), [
        ['Copies cli.js into the working directory of the Node.js stage', (stage, stages) =>
          stageBase(node)(stage, stages) && last(stage, 'WORKDIR')?.value === '/app' &&
          inOrder(stage, last(stage, 'WORKDIR'), copy(stage, ['cli.js'], ['.', './', '/app/', '/app/cli.js']))],
        ['Sets node cli.js as the exec-form entrypoint', stage => exec(stage, 'ENTRYPOINT', ['node', 'cli.js'])],
        ['Sets separate defaults of --format json', stage => exec(stage, 'CMD', ['--format', 'json'])],
      ]),
    exercise('health-probe', 'Add an HTTP health check', 'Medium', ['HEALTHCHECK', 'HTTP'],
      '<p>Keep the supplied NGINX image and add one health check that uses <code>wget -q -O - http://127.0.0.1/</code>. Check every <code>30s</code> with a <code>3s</code> timeout. A failed HTTP request should make the probe fail.</p>',
      'Put the interval and timeout options before CMD. Wget reports a failed request through its exit status.',
      'nginx:1.28-alpine\nNGINX listens on container port 80. The image provides wget.',
      dockerfile(nginxFrom, 'HEALTHCHECK NONE'),
      dockerfile(nginxFrom, 'HEALTHCHECK --interval=30s --timeout=3s CMD ["wget", "-q", "-O", "-", "http://127.0.0.1/"]'), [
        ['Uses the supplied NGINX image in a single stage', stageBase(nginx)],
        ['Configures one health check with a 30s interval and 3s timeout', stage => {
          const probes = instructions(stage, 'HEALTHCHECK');
          const options = probes[0]?.value.split(/\s+CMD\s+/i)[0];
          return probes.length === 1 && equal(words(options).sort(), ['--interval=30s', '--timeout=3s']);
        }],
        ['Uses wget against the local HTTP endpoint and keeps its exit status', stage => {
          const command = last(stage, 'HEALTHCHECK')?.value.match(/\s+CMD\s+(.+)$/i)?.[1];
          return command && equal(operands(command), ['wget', '-q', '-O', '-', 'http://127.0.0.1/']);
        }],
      ]),
    exercise('multi-stage-static-site', 'Ship only the built static site', 'Medium', ['Multi-stage', 'COPY --from'],
      '<p>Keep the supplied Node build stage, which writes the site to <code>/src/dist/</code>. Add a final stage based on <code>nginx:1.28-alpine</code> and copy only those built files into <code>/usr/share/nginx/html/</code>.</p>',
      'Start a second FROM and use COPY --from=build with the absolute output path from the build stage.',
      'build.mjs\nimport { mkdirSync, writeFileSync } from "node:fs";\nmkdirSync("dist", { recursive: true });\nwriteFileSync("dist/index.html", "<h1>Ready</h1>");',
      dockerfile(nodeFrom + ' AS build', 'WORKDIR /src', 'COPY build.mjs ./', 'RUN node build.mjs'),
      dockerfile(nodeFrom + ' AS build', 'WORKDIR /src', 'COPY build.mjs ./', 'RUN node build.mjs',
        nginxFrom, 'COPY --from=build /src/dist/ /usr/share/nginx/html/'), [
        ['Builds the site in a named Node.js stage', (_, [build]) => build.image === node && build.alias &&
          last(build, 'WORKDIR')?.value === '/src' &&
          inOrder(build, last(build, 'WORKDIR'), copy(build, ['build.mjs'], ['.', './', '/src/', '/src/build.mjs']),
            findRun(build, ['node', 'build.mjs']))],
        ['Uses NGINX for the second and final stage', stageBase(nginx, 2)],
        ['Copies only the build output into the NGINX document root', (stage, stages) =>
          stages.length === 2 && instructions(stage, 'COPY').length === 1 && !last(stage, 'RUN') &&
          copy(stage, ['/src/dist/'], ['/usr/share/nginx/html/', '/usr/share/nginx/html'], stages[0].alias)],
      ]),
  ];

  window.DockerPractice = { problems, grade };
})();
