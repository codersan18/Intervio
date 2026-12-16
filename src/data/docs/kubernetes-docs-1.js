// Kubernetes examples target a disposable namespace on a practice cluster.
addDocs('kubernetes', 'Clusters and workloads', [
  {
    id: 'k8s-doc-start', title: 'Control plane, nodes and a practice namespace',
    body: [
      `<p>The API server exposes the Kubernetes API. The control plane stores cluster state, schedules Pods and runs controllers that reconcile resources. The kubelet manages Pods on its node with a container runtime. Check the selected kubectl context and use a practice cluster for these examples. Create the dedicated namespace before applying the namespaced manifests.</p>`,
      CODE(`kubectl config current-context
kubectl cluster-info
kubectl create namespace intervio-k8s-lab
kubectl -n intervio-k8s-lab get pods`, 'bash'),
    ],
  },
  {
    id: 'k8s-doc-pod', title: 'Pods and their shared network',
    body: [
      `<p>A Pod is the smallest Kubernetes scheduling unit. Its containers share a network namespace, so they can reach one another on loopback. They can share Pod volumes when mounted. A Pod itself is disposable. This standalone example prints a message and exits.</p>`,
      CODE(`apiVersion: v1
kind: Pod
metadata:
  name: hello
  namespace: intervio-k8s-lab
spec:
  restartPolicy: Never
  containers:
    - name: hello
      image: alpine:3.23
      command: ["echo", "Hello from a Pod"]`, 'yaml'),
    ],
  },
  {
    id: 'k8s-doc-deployment', title: 'Deployments, ReplicaSets and desired state',
    body: [
      `<p>A Deployment manages ReplicaSets to maintain the desired number of interchangeable Pods and to roll out changes to its Pod template. The Deployment selector must match the template labels. Save this example as <code>web-deployment.yaml</code> and apply it in the practice namespace. Later pages use this <code>web</code> workload.</p>`,
      CODE(`apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: intervio-k8s-lab
  labels:
    app: web
spec:
  replicas: 2
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: ghcr.io/nginx/nginx-unprivileged:stable-alpine
          ports:
            - name: http
              containerPort: 8080
          resources:
            requests:
              cpu: 100m
              memory: 32Mi
            limits:
              memory: 128Mi`, 'yaml'),
      `<p><a href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/">Kubernetes Deployment documentation</a></p>`,
    ],
  },
  {
    id: 'k8s-doc-controllers', title: 'Jobs, CronJobs, StatefulSets and DaemonSets',
    body: [
      `<p>Pick a controller based on how the workload runs. A Job runs to completion. A CronJob creates Jobs on a schedule. A StatefulSet provides stable Pod identities and can attach per-Pod volumes. A DaemonSet normally places one Pod on each eligible node. This Job uses a finite retry budget.</p>`,
      CODE(`apiVersion: batch/v1
kind: Job
metadata:
  name: print-once
  namespace: intervio-k8s-lab
spec:
  backoffLimit: 2
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: task
          image: alpine:3.23
          command: ["echo", "Batch task complete"]`, 'yaml'),
    ],
  },
  {
    id: 'k8s-doc-labels', title: 'Labels, selectors and annotations',
    body: [
      `<p>Labels describe attributes that selectors can match, such as <code>app=web</code>. Controllers and Services rely on selector and label agreement. Annotations hold additional metadata for humans or tooling. Use label selectors in your commands to inspect a precise subset of resources.</p>`,
      CODE(`kubectl -n intervio-k8s-lab get pods -l app=web --show-labels
kubectl -n intervio-k8s-lab get deployments -L app`, 'bash'),
    ],
  },
  {
    id: 'k8s-doc-rollouts', title: 'Rolling updates and rollout history',
    body: [
      `<p>A Deployment rolls out a new ReplicaSet when its Pod template changes. <code>maxSurge</code> and <code>maxUnavailable</code> control the replacement pace. Check status and history before selecting a rollback revision. Rolling back a Deployment restores a saved Pod template. Changes to external configuration or database schemas require their own rollback plan.</p>`,
      CODE(`kubectl -n intervio-k8s-lab rollout status deployment/web --timeout=90s
kubectl -n intervio-k8s-lab rollout history deployment/web
# In the practice namespace, undo only after a previous revision exists.
# kubectl -n intervio-k8s-lab rollout undo deployment/web`, 'bash'),
    ],
  },
]);

addDocs('kubernetes', 'Services and networking', [
  {
    id: 'k8s-doc-service', title: 'ClusterIP Services and target ports',
    body: [
      `<p>A Service provides a stable name and virtual IP for a changing group of backends. A selector-based Service finds matching Pods. Clients use the Service's <code>port</code>. The <code>targetPort</code> points to the backend's port. This Service uses the <code>http</code> port name declared by the web Deployment.</p>`,
      CODE(`apiVersion: v1
kind: Service
metadata:
  name: web
  namespace: intervio-k8s-lab
spec:
  type: ClusterIP
  selector:
    app: web
  ports:
    - name: http
      port: 80
      targetPort: http`, 'yaml'),
      `<p><a href="https://kubernetes.io/docs/concepts/services-networking/service/">Kubernetes Service documentation</a></p>`,
    ],
  },
  {
    id: 'k8s-doc-dns', title: 'Service discovery and EndpointSlices',
    body: [
      `<p>A Pod can usually resolve a Service in its own namespace by short name. Across namespaces, specify the namespace, such as <code>web.intervio-k8s-lab</code>. The full cluster DNS suffix is configurable. EndpointSlices describe the backends for a Service. Inspect them when DNS resolves and traffic still fails.</p>`,
      CODE(`kubectl -n intervio-k8s-lab get service web -o wide
kubectl -n intervio-k8s-lab get endpointslices \\
  -l kubernetes.io/service-name=web -o wide
kubectl -n intervio-k8s-lab get pods -l app=web -o wide`, 'bash'),
    ],
  },
  {
    id: 'k8s-doc-exposure', title: 'ClusterIP, NodePort and LoadBalancer',
    body: [
      `<p>ClusterIP gives an internal virtual address. NodePort adds a port on eligible node addresses. LoadBalancer requests integration with a supported load balancer provider. Check the Service type and events to distinguish intended exposure from what the cluster can provision.</p>`,
      CODE(`kubectl -n intervio-k8s-lab get service web
kubectl -n intervio-k8s-lab describe service web`, 'bash'),
    ],
  },
  {
    id: 'k8s-doc-port-forward', title: 'Testing a Service with a local port-forward',
    body: [
      `<p>Use port-forward for short local debugging sessions. A forward to a Service selects one backing Pod. Keep the bind address on loopback for a local check. Run the forward in one terminal and curl in another, then stop the forward with Ctrl+C.</p>`,
      CODE(`# Terminal 1
kubectl -n intervio-k8s-lab port-forward --address 127.0.0.1 service/web 8080:80

# Terminal 2
curl --fail --show-error --silent http://127.0.0.1:8080/`, 'bash'),
    ],
  },
  {
    id: 'k8s-doc-ingress', title: 'Ingress and Gateway API routing',
    body: [
      `<p>An Ingress describes HTTP routing to Services. It requires a controller and a matching IngressClass. Replace <code>practice</code> with a class available in your cluster and configure a reachable host before testing. Ingress is stable and frozen. Gateway API offers a newer routing model with its own resource definitions and controller requirements.</p>`,
      CODE(`apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web
  namespace: intervio-k8s-lab
spec:
  ingressClassName: practice
  rules:
    - host: web.example.test
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web
                port:
                  number: 80`, 'yaml'),
      `<p><a href="https://kubernetes.io/docs/concepts/services-networking/ingress/">Kubernetes Ingress documentation</a></p>`,
    ],
  },
  {
    id: 'k8s-doc-network-policy', title: 'Restricting Pod traffic with NetworkPolicy',
    body: [
      `<p>A supported network plugin can enforce NetworkPolicy rules. This policy selects web Pods and allows ingress on their container port from Pods with the matching label in the same namespace. Policies are additive. If a connection is governed by both source egress and destination ingress policies, both directions must allow it.</p>`,
      CODE(`apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: web-from-clients
  namespace: intervio-k8s-lab
spec:
  podSelector:
    matchLabels:
      app: web
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - podSelector:
            matchLabels:
              access: web-client
      ports:
        - protocol: TCP
          port: 8080`, 'yaml'),
      `<p><a href="https://kubernetes.io/docs/concepts/services-networking/network-policies/">Kubernetes NetworkPolicy documentation</a></p>`,
    ],
  },
]);
