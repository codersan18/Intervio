// Kubernetes configuration, availability, and operations.
addDocs('kubernetes', 'Configuration and workload health', [
  {
    id: 'k8s-doc-configmap', title: 'ConfigMaps and application configuration',
    body: [
      `<p>ConfigMaps store configuration that can be passed to a workload as environment variables or files. Values injected into environment variables are read when the container starts. Mounted ConfigMap files can update eventually, except for mounts made with <code>subPath</code>. Whether a running application uses updated file values depends on what it reloads.</p>`,
      CODE(`apiVersion: v1
kind: ConfigMap
metadata:
  name: lab-config
  namespace: intervio-k8s-lab
data:
  APP_MODE: practice
---
apiVersion: v1
kind: Pod
metadata:
  name: config-check
  namespace: intervio-k8s-lab
spec:
  restartPolicy: Never
  containers:
    - name: check
      image: alpine:3.23
      command: ["printenv", "APP_MODE"]
      envFrom:
        - configMapRef:
            name: lab-config`, 'yaml'),
    ],
  },
  {
    id: 'k8s-doc-secret', title: 'Secret references and access control',
    body: [
      `<p>Reference secrets by name and key so a Pod template can name what it needs without carrying the value directly. Base64 encoding in the <code>data</code> field is reversible. Check encryption at rest and restrict RBAC permissions. This scratch example uses a non-sensitive placeholder and checks that the value exists without printing it.</p>`,
      CODE(`apiVersion: v1
kind: Secret
metadata:
  name: lab-secret
  namespace: intervio-k8s-lab
type: Opaque
stringData:
  token: demo-value
---
apiVersion: v1
kind: Pod
metadata:
  name: secret-check
  namespace: intervio-k8s-lab
spec:
  restartPolicy: Never
  containers:
    - name: check
      image: alpine:3.23
      command: ["sh", "-c"]
      args: ['test -n "$API_TOKEN"']
      env:
        - name: API_TOKEN
          valueFrom:
            secretKeyRef:
              name: lab-secret
              key: token`, 'yaml'),
      `<p><a href="https://kubernetes.io/docs/concepts/security/secrets-good-practices/">Kubernetes Secret good practices</a></p>`,
    ],
  },
  {
    id: 'k8s-doc-probes', title: 'Startup, readiness and liveness probes',
    body: [
      `<p>Startup protects a slow initialization by delaying the other probes until it succeeds. Readiness determines eligibility for normal Service routing. Repeated liveness failures cause the kubelet to restart the container according to its restart policy. This practice Pod uses one HTTP path for all three probes. In production, choose checks that serve each probe's purpose.</p>`,
      CODE(`apiVersion: v1
kind: Pod
metadata:
  name: probed-web
  namespace: intervio-k8s-lab
spec:
  containers:
    - name: web
      image: ghcr.io/nginx/nginx-unprivileged:stable-alpine
      startupProbe:
        httpGet: { path: /, port: 8080 }
        periodSeconds: 2
        failureThreshold: 15
      readinessProbe:
        httpGet: { path: /, port: 8080 }
        periodSeconds: 5
      livenessProbe:
        httpGet: { path: /, port: 8080 }
        periodSeconds: 10`, 'yaml'),
      `<p><a href="https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/">Kubernetes probe documentation</a></p>`,
    ],
  },
  {
    id: 'k8s-doc-resources', title: 'CPU and memory requests and limits',
    body: [
      `<p>The scheduler accounts for resource requests when placing workloads. A CPU limit can cause throttling. A memory limit can lead to an out-of-memory kill under memory pressure. Set requests and limits from observed demand and check whether failures come from node capacity, runtime limits or another constraint.</p>`,
      CODE(`apiVersion: v1
kind: Pod
metadata:
  name: bounded-task
  namespace: intervio-k8s-lab
spec:
  restartPolicy: Never
  containers:
    - name: task
      image: alpine:3.23
      command: ["sleep", "30"]
      resources:
        requests:
          cpu: 100m
          memory: 32Mi
        limits:
          cpu: 500m
          memory: 96Mi`, 'yaml'),
      `<p><a href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/">Kubernetes resource management documentation</a></p>`,
    ],
  },
  {
    id: 'k8s-doc-storage', title: 'Volumes, claims and StorageClasses',
    body: [
      `<p>Pod-scoped storage such as <code>emptyDir</code> lasts for the life of that Pod. A PersistentVolumeClaim asks for persistent storage independent of an individual Pod. The claim below needs a suitable volume or a default StorageClass with a working provisioner. Check access mode and the volume reclaim policy when planning migrations or cleanup.</p>`,
      CODE(`apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: lab-data
  namespace: intervio-k8s-lab
spec:
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: v1
kind: Pod
metadata:
  name: storage-check
  namespace: intervio-k8s-lab
spec:
  restartPolicy: Never
  containers:
    - name: check
      image: alpine:3.23
      command: ["ls", "-ld", "/data"]
      volumeMounts:
        - name: data
          mountPath: /data
  volumes:
    - name: data
      persistentVolumeClaim:
        claimName: lab-data`, 'yaml'),
      `<p><a href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/">Kubernetes persistent volume documentation</a></p>`,
    ],
  },
  {
    id: 'k8s-doc-hpa', title: 'Horizontal Pod Autoscaling',
    body: [
      `<p>An HPA adjusts the replica count of a scalable workload using metric observations. CPU utilization targets are relative to resource requests, so requests must be available for the relevant containers. The cluster also needs a metrics provider. Scaling Pods and adding node capacity are separate actions.</p>`,
      CODE(`apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: web
  namespace: intervio-k8s-lab
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web
  minReplicas: 2
  maxReplicas: 5
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70`, 'yaml'),
      `<p><a href="https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/">Kubernetes HPA documentation</a></p>`,
    ],
  },
]);

addDocs('kubernetes', 'Troubleshooting and cluster operations', [
  {
    id: 'k8s-doc-events', title: 'Troubleshooting Pending and image pull failures',
    body: [
      `<p>Start with the namespace, resource status and recent events. Pending includes several stages, including scheduling and setup. Scheduling events can reveal a resource shortage or placement constraint. Pull events can reveal a bad image reference, registry access issue or network problem.</p>`,
      CODE(`kubectl -n intervio-k8s-lab get pods -l app=web -o wide
kubectl -n intervio-k8s-lab describe pods -l app=web
kubectl -n intervio-k8s-lab get events --sort-by=.metadata.creationTimestamp`, 'bash'),
    ],
  },
  {
    id: 'k8s-doc-logs', title: 'Logs, restarts and CrashLoopBackOff',
    body: [
      `<p>CrashLoopBackOff means Kubernetes is applying a restart delay after repeated container failures. It describes the retry state. Read the container's previous logs, inspect its last state and events, and check configuration, probes and memory use. In the example, select a web Pod that is experiencing restarts.</p>`,
      CODE(`kubectl -n intervio-k8s-lab get pods -l app=web
pod=web-replace-with-pod-name
kubectl -n intervio-k8s-lab describe pod "$pod"
kubectl -n intervio-k8s-lab logs "$pod" -c web --previous`, 'bash'),
    ],
  },
  {
    id: 'k8s-doc-rbac', title: 'ServiceAccounts and namespaced RBAC',
    body: [
      `<p>A ServiceAccount supplies an identity for a workload. A Role describes permitted operations in its namespace, and a RoleBinding assigns those permissions to subjects. This sample grants only <code>get</code> and <code>list</code> on Pods in the practice namespace. A Pod must select the ServiceAccount to use that identity.</p>`,
      CODE(`apiVersion: v1
kind: ServiceAccount
metadata:
  name: lab-reader
  namespace: intervio-k8s-lab
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: lab-pod-reader
  namespace: intervio-k8s-lab
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: lab-pod-readers
  namespace: intervio-k8s-lab
subjects:
  - kind: ServiceAccount
    name: lab-reader
    namespace: intervio-k8s-lab
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: lab-pod-reader`, 'yaml'),
      `<p><a href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/">Kubernetes RBAC documentation</a></p>`,
    ],
  },
  {
    id: 'k8s-doc-security-context', title: 'Reducing container privileges',
    body: [
      `<p>Use a security context to set a non-root UID, prevent privilege escalation and drop unnecessary capabilities. A read-only root filesystem works for applications that write only to purpose-built mounts or need no writes. Disable automatic token mounting for workloads that do not need Kubernetes API credentials.</p>`,
      CODE(`apiVersion: v1
kind: Pod
metadata:
  name: restricted-task
  namespace: intervio-k8s-lab
spec:
  automountServiceAccountToken: false
  restartPolicy: Never
  securityContext:
    runAsNonRoot: true
    runAsUser: 65534
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: task
      image: alpine:3.23
      command: ["id"]
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]`, 'yaml'),
      `<p><a href="https://kubernetes.io/docs/concepts/security/pod-security-standards/">Kubernetes Pod Security Standards</a></p>`,
    ],
  },
  {
    id: 'k8s-doc-disruptions', title: 'PodDisruptionBudgets and maintenance',
    body: [
      `<p>A PodDisruptionBudget limits voluntary evictions made through the Eviction API, such as during a normal node drain. Choose a budget that leaves enough capacity to serve traffic and still permits maintenance. A PDB cannot prevent an involuntary failure. Configure Deployment rollout availability separately.</p>`,
      CODE(`apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: web
  namespace: intervio-k8s-lab
spec:
  minAvailable: 1
  selector:
    matchLabels:
      app: web`, 'yaml'),
      `<p><a href="https://kubernetes.io/docs/concepts/workloads/pods/disruptions/">Kubernetes Pod disruption documentation</a></p>`,
    ],
  },
  {
    id: 'k8s-doc-gitops', title: 'Validating manifests and understanding GitOps',
    body: [
      `<p>Review manifest changes before applying them. A server-side dry run checks a change against the target API and admission policies without persisting it. <code>kubectl diff</code> uses status 1 when it finds differences. In a GitOps-managed environment, make changes in the approved source so the controller can reconcile them consistently.</p>`,
      CODE(`kubectl -n intervio-k8s-lab apply --dry-run=server -f web-deployment.yaml
kubectl -n intervio-k8s-lab diff -f web-deployment.yaml`, 'bash'),
    ],
  },
]);
