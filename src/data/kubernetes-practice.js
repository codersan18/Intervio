// Check the requirements of each manifest exercise with a local YAML parser.
(() => {
  const yaml = window.jsyaml;
  const documents = items => items.map(item => yaml.dump(item, { noRefs: true, lineWidth: -1 })).join('---\n');
  const mapping = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const list = value => Array.isArray(value) ? value : [];
  const one = (items, predicate) => {
    const matches = list(items).filter(predicate);
    return matches.length === 1 ? matches[0] : undefined;
  };
  const namespace = object => object?.metadata?.namespace ?? 'default';
  const named = (items, name) => one(items, item => item?.name === name);
  const hasLabel = (labels, value) =>
    mapping(labels) && Object.keys(labels).length === 1 && labels.app === value;
  const port = (container, name) => named(container?.ports, name);
  const tcpPort = (entry, number) =>
    entry?.containerPort === number && (entry.protocol ?? 'TCP') === 'TCP';

  const resource = (apiVersion, kind, name) => ({ apiVersion, kind, metadata: { name } });
  const matches = (manifest, expected) =>
    manifest?.kind === expected.kind && manifest.apiVersion === expected.apiVersion &&
    manifest.metadata?.name === expected.metadata.name && namespace(manifest) === namespace(expected);
  const image = name => 'registry.example.com/intervio/' + name + ':1.4.2';
  const container = (name, fields = {}) => ({
    name, image: image(name), ...fields,
  });
  const pod = (name, fields = {}) => ({
    ...resource('v1', 'Pod', name),
    metadata: { name, labels: { app: name } },
    spec: { containers: [container(name, fields)] },
  });
  const apiPort = { name: 'http', containerPort: 8080 };
  const deployment = {
    ...resource('apps/v1', 'Deployment', 'api'),
    spec: {
      replicas: 3,
      selector: { matchLabels: { app: 'api' } },
      template: {
        metadata: { labels: { app: 'api' } },
        spec: { containers: [container('api', { ports: [apiPort] })] },
      },
    },
  };

  function grade(code, problem) {
    if (code.length > 16000) return { ok: false, error: 'Use up to 16,000 characters for these short manifests.' };
    let manifests;
    try {
      manifests = yaml.loadAll(code, { maxDepth: 40, maxAliases: 0 });
    } catch (error) {
      return { ok: false, error: error.message };
    }
    if (!manifests.length || !manifests.every(mapping)) {
      return { ok: false, error: 'Enter Kubernetes YAML with one resource mapping per document.' };
    }
    return {
      ok: true,
      results: problem.checks.map(([label, check]) => ({ label, pass: Boolean(check(manifests)) })),
    };
  }

  function exercise(id, title, difficulty, tags, description, hint, fixture, starter, solution, checks) {
    const scopedChecks = checks.map(([label, check]) => [label, manifests => {
      const targets = solution.map(expected => one(manifests, manifest => matches(manifest, expected)));
      return targets.every(Boolean) && check(...targets);
    }]);
    return {
      id: 'kubernetes-' + id, title, difficulty, tags, description, hint, fixture,
      checks: [
        ['Keeps the expected resource names, kinds, API versions, and namespace', manifests =>
          manifests.length === solution.length &&
          solution.every(expected => one(manifests, manifest => matches(manifest, expected)))],
        ...scopedChecks,
      ],
      starter: { kubernetes: documents(starter) },
      solution: { kubernetes: documents(solution) },
    };
  }

  const service = {
    ...resource('v1', 'Service', 'api'),
    spec: { type: 'ClusterIP', selector: { app: 'api' }, ports: [{ port: 80, targetPort: 'http' }] },
  };
  const configMap = {
    ...resource('v1', 'ConfigMap', 'worker-config'),
    data: { LOG_LEVEL: 'info' },
  };
  const configRef = { name: 'worker-config', key: 'LOG_LEVEL' };
  const cpuRequests = { cpu: '250m', memory: '128Mi' };
  const resourceLimits = { cpu: '500m', memory: '256Mi' };
  const autoscaler = {
    ...resource('autoscaling/v2', 'HorizontalPodAutoscaler', 'api'),
    spec: {
      scaleTargetRef: { apiVersion: 'apps/v1', kind: 'Deployment', name: 'api' },
      minReplicas: 2,
      maxReplicas: 6,
      metrics: [{ type: 'Resource', resource: { name: 'cpu', target: { type: 'Utilization', averageUtilization: 70 } } }],
    },
  };

  const usesProbe = (probe, path) =>
    probe?.httpGet?.path === path && ['http', 8080].includes(probe.httpGet.port) &&
    (probe.httpGet.scheme ?? 'HTTP') === 'HTTP' && !probe.httpGet.host && !probe.exec && !probe.tcpSocket && !probe.grpc;

  // Cover common equivalent CPU and memory units used with these small quantities.
  function quantity(value, multipliers) {
    if (typeof value !== 'number' && typeof value !== 'string') return NaN;
    const match = /^(\d+(?:\.\d+)?|\.\d+)([a-zA-Z]*)$/.exec(String(value));
    return match && Object.hasOwn(multipliers, match[2]) ? Number(match[1]) * multipliers[match[2]] : NaN;
  }
  const cpu = value => quantity(value, { '': 1000, m: 1 });
  const memory = value => quantity(value, { '': 1, Ki: 1024, Mi: 1048576, Gi: 1073741824, k: 1000, M: 1000000, G: 1000000000 });

  const problems = [
    exercise('deployment', 'Deploy three API replicas', 'Easy', ['Deployment', 'Selectors'],
      '<p>Set the <code>api</code> Deployment to three replicas. Use <code>app: api</code> in both its <code>matchLabels</code> selector and its Pod template labels. Keep the supplied <code>api</code> container image and named HTTP port.</p>',
      'The Deployment selector must match the labels under spec.template.metadata, where the Pods get their labels.',
      'API container\nImage: ' + image('api') + '\nTCP port: 8080 (name: http)',
      [{ ...deployment, spec: { ...deployment.spec, replicas: 1, selector: { matchLabels: { app: 'old-api' } } } }],
      [deployment], [
        ['Sets three replicas', manifest => manifest.spec?.replicas === 3],
        ['Selects Pods labeled app: api', manifest =>
          hasLabel(manifest.spec?.selector?.matchLabels, 'api') &&
          (manifest.spec.selector.matchExpressions === undefined ||
            (Array.isArray(manifest.spec.selector.matchExpressions) && manifest.spec.selector.matchExpressions.length === 0)) &&
          manifest.spec?.template?.metadata?.labels?.app === 'api'],
        ['Keeps the API image and HTTP port', manifest => {
          const api = named(manifest.spec?.template?.spec?.containers, 'api');
          return api?.image === image('api') && tcpPort(port(api, 'http'), 8080);
        }],
      ]),
    exercise('service', 'Route traffic to a named port', 'Easy', ['Service', 'Networking'],
      '<p>Make <code>api</code> an internal Service that selects Pods labeled <code>app: api</code>. Expose TCP port <code>80</code> and target the Pod port named <code>http</code>.</p>',
      'Set targetPort to the name from the Pod definition so the Service follows the named port.',
      documents([pod('api', { ports: [apiPort] })]),
      [{ ...service, spec: { ...service.spec, type: 'NodePort', selector: { app: 'web' }, ports: [{ port: 80, targetPort: 8080 }] } }],
      [service], [
        ['Uses an internal ClusterIP Service', manifest =>
          (manifest.spec?.type ?? 'ClusterIP') === 'ClusterIP' && manifest.spec?.clusterIP !== 'None'],
        ['Selects exactly the supplied Pod labels', manifest => hasLabel(manifest.spec?.selector, 'api')],
        ['Maps TCP port 80 to the named http port', manifest => {
          const ports = list(manifest.spec?.ports);
          return ports.length === 1 && ports[0]?.port === 80 && ports[0].targetPort === 'http' &&
            (ports[0].protocol ?? 'TCP') === 'TCP';
        }],
      ]),
    exercise('http-probes', 'Check readiness and liveness', 'Medium', ['Probes', 'HTTP'],
      '<p>Add HTTP probes to the <code>web</code> container. Readiness should call <code>/ready</code> every 5 seconds. Liveness should call <code>/healthz</code> every 10 seconds. Use port <code>8080</code> or its name <code>http</code>.</p>',
      'Use independent readinessProbe and livenessProbe objects, each with httpGet and periodSeconds.',
      'HTTP endpoints on port 8080 (name: http)\n/ready returns success when the server can accept traffic.\n/healthz returns success when the process is healthy.',
      [pod('web', { ports: [apiPort], readinessProbe: { httpGet: { path: '/healthz', port: 'http' }, periodSeconds: 10 } })],
      [pod('web', {
        ports: [apiPort],
        readinessProbe: { httpGet: { path: '/ready', port: 'http' }, periodSeconds: 5 },
        livenessProbe: { httpGet: { path: '/healthz', port: 'http' }, periodSeconds: 10 },
      })], [
        ['Keeps the web container and its named HTTP port', manifest => {
          const app = named(manifest.spec?.containers, 'web');
          return app?.image === image('web') && tcpPort(port(app, 'http'), 8080);
        }],
        ['Probes /ready every 5 seconds for readiness', manifest => {
          const probe = named(manifest.spec?.containers, 'web')?.readinessProbe;
          return usesProbe(probe, '/ready') && probe.periodSeconds === 5;
        }],
        ['Probes /healthz every 10 seconds for liveness', manifest => {
          const probe = named(manifest.spec?.containers, 'web')?.livenessProbe;
          return usesProbe(probe, '/healthz') && (probe.periodSeconds ?? 10) === 10;
        }],
      ]),
    exercise('configmap-env', 'Read an environment variable from a ConfigMap', 'Medium', ['ConfigMap', 'Environment'],
      '<p>In this two-document manifest, set <code>LOG_LEVEL</code> to <code>info</code> in <code>worker-config</code>. In the <code>worker</code> Pod, read that key into the container’s <code>LOG_LEVEL</code> environment variable using <code>valueFrom.configMapKeyRef</code>.</p>',
      'Keep the two documents separated by ---. Under the env entry, reference both the ConfigMap name and its key.',
      'Resources in the default namespace\nConfigMap: worker-config\nPod and container: worker',
      [{ ...configMap, data: { LOG_LEVEL: 'debug' } }, pod('worker', { env: [{ name: 'LOG_LEVEL', value: 'info' }] })],
      [configMap, pod('worker', { env: [{ name: 'LOG_LEVEL', valueFrom: { configMapKeyRef: configRef } }] })], [
        ['Stores LOG_LEVEL as the string info', map => map.data?.LOG_LEVEL === 'info'],
        ['Reads LOG_LEVEL from the right ConfigMap and key', (_, manifest) => {
          const app = named(manifest.spec?.containers, 'worker');
          const env = named(app?.env, 'LOG_LEVEL');
          const ref = env?.valueFrom?.configMapKeyRef;
          return app?.image === image('worker') && env && !Object.hasOwn(env, 'value') &&
            ref?.name === configRef.name && ref.key === configRef.key && (ref.optional ?? false) === false;
        }],
      ]),
    exercise('resource-budget', 'Set resource requests and limits', 'Easy', ['CPU', 'Memory', 'Resources'],
      '<p>Give the <code>worker</code> container requests of <code>250m</code> CPU and <code>128Mi</code> memory. Set limits of <code>500m</code> CPU and <code>256Mi</code> memory.</p>',
      'Set both requests and limits under the container’s resources. Kubernetes CPU uses cores or millicores, and Mi represents mebibytes.',
      'Container: worker\nRequests: 250m CPU, 128Mi memory\nLimits: 500m CPU, 256Mi memory',
      [pod('worker', { resources: { requests: { cpu: '100m', memory: '64Mi' } } })],
      [pod('worker', { resources: { requests: cpuRequests, limits: resourceLimits } })], [
        ['Sets both request quantities on the worker container', manifest => {
          const app = named(manifest.spec?.containers, 'worker');
          return app?.image === image('worker') && cpu(app.resources?.requests?.cpu) === 250 &&
            memory(app.resources?.requests?.memory) === 128 * 1048576;
        }],
        ['Sets both limits on the same container', manifest => {
          const limits = named(manifest.spec?.containers, 'worker')?.resources?.limits;
          return cpu(limits?.cpu) === 500 && memory(limits?.memory) === 256 * 1048576;
        }],
      ]),
    exercise('cpu-autoscaler', 'Scale the API on CPU utilization', 'Medium', ['HPA', 'Autoscaling'],
      '<p>Set the <code>autoscaling/v2</code> HPA to target the supplied <code>api</code> Deployment with a minimum of 2 and a maximum of 6 replicas. Use a single CPU resource metric with average utilization of 70% of requested CPU.</p>',
      'Set scaleTargetRef to the Deployment. For CPU as a percentage of requests, the resource metric uses type Utilization and averageUtilization.',
      'Deployment: apps/v1, name api, default namespace\nThe API container requests 250m CPU. Assume the cluster provides resource metrics.',
      [{ ...autoscaler, spec: { scaleTargetRef: { ...autoscaler.spec.scaleTargetRef, name: 'web' }, minReplicas: 1, maxReplicas: 3 } }],
      [autoscaler], [
        ['Targets the api Deployment in apps/v1', manifest => {
          const ref = manifest.spec?.scaleTargetRef;
          return ref?.apiVersion === 'apps/v1' && ref.kind === 'Deployment' && ref.name === 'api';
        }],
        ['Scales between two and six replicas', manifest =>
          manifest.spec?.minReplicas === 2 && manifest.spec.maxReplicas === 6],
        ['Uses a single CPU resource metric at 70% utilization', manifest => {
          const metrics = list(manifest.spec?.metrics);
          const metric = metrics[0];
          return metrics.length === 1 && metric?.type === 'Resource' && metric.resource?.name === 'cpu' &&
            metric.resource.target?.type === 'Utilization' && metric.resource.target.averageUtilization === 70;
        }],
      ]),
  ];

  window.KubernetesPractice = { problems, grade };
})();
