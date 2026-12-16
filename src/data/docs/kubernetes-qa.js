// Kubernetes interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('kubernetes', 'Architecture and workloads', [
  QA(B, 'What are the roles of the API server, scheduler and kubelet?',
    `<p>The API server exposes the cluster API. The scheduler selects a node for an unscheduled Pod. The kubelet on that node works with the runtime to start and manage the Pod's containers.</p>`),
  QA(B, 'Why can two containers in the same Pod communicate on localhost?',
    `<p>They share the Pod's network namespace, including its loopback interface, IP address and port space. They can also mount shared Pod volumes.</p>`),
  QA(B, 'How do a Deployment and ReplicaSet work together?',
    `<p>A Deployment manages ReplicaSets for revisions of a Pod template. Each ReplicaSet maintains its assigned replica count. During a rolling update the Deployment shifts replicas from the old set to the new one.</p>`),
  QA(I, 'When would you use a StatefulSet instead of a Deployment?',
    `<p>Use a StatefulSet when replicas need stable identities, predictable ordering or their own persistent volume claims. A Deployment fits workloads with interchangeable replicas.</p>`),
  QA(I, 'How do Jobs, CronJobs and DaemonSets differ?',
    `<p>A Job runs work to completion. A CronJob creates Jobs on a schedule. A DaemonSet maintains a Pod on each eligible node, for example to collect logs.</p>`),
  QA(I, 'How do labels, selectors and annotations differ?',
    `<p>Labels let you identify and group resources. Selectors match those labels for resources such as Services and controllers. Annotations hold extra metadata for tools or humans.</p>`),
  QA(A, 'What does a Deployment rollback restore?',
    `<p>It restores the previous revision's Pod template if that revision remains in history. External configuration values, database migrations and persistent data need their own restoration plan.</p>`),
]);

addQA('kubernetes', 'Services and networking', [
  QA(B, 'Why use a Service instead of connecting directly to Pod IPs?',
    `<p>A Service offers a stable DNS name and address even as Pods are replaced. Its backends change as matching Pods and their readiness change.</p>`),
  QA(B, 'What is the difference between port and targetPort in a Service?',
    `<p><code>port</code> is the Service port a client connects to. <code>targetPort</code> selects the backend Pod's port, either by number or by the name declared on the Pod.</p>`),
  QA(I, 'How do ClusterIP, NodePort and LoadBalancer differ?',
    `<p>ClusterIP creates an internal Service address. NodePort also exposes a port on eligible node addresses. LoadBalancer requests a load balancer from the environment's provider when one is available.</p>`),
  QA(I, 'What would you check if Service DNS resolves but requests fail?',
    `<p>Check EndpointSlices and the Service selector, then verify Pod readiness, named or numeric target ports, and the application's listen address. If those match, check the network path and relevant policies.</p>`),
  QA(I, 'What does Ingress require before it can route requests?',
    `<p>It needs an ingress controller that serves its IngressClass. The traffic must reach the controller, and the configured host, path and backend Service port must match the request and workload.</p>`),
  QA(A, 'If a Pod is selected by two ingress NetworkPolicies, how are allowed sources combined?',
    `<p>The allowed traffic is the union of all applicable ingress rules. If the sending Pod is also isolated by egress policy, the source's egress rules must independently permit the connection. A compatible network plugin must enforce the policies.</p>`),
  QA(A, 'Why can a curl through kubectl port-forward succeed while normal Service traffic fails?',
    `<p>Port-forward uses a tunnel to a selected Pod rather than exercising the normal Service routing path. Verify EndpointSlices, network policy, DNS resolution and the application port from a real client in the cluster separately.</p>`),
]);

addQA('kubernetes', 'Configuration, health and scaling', [
  QA(B, 'When should you use a ConfigMap or a Secret?',
    `<p>Use a ConfigMap for ordinary settings. Use a Secret reference for credentials or other sensitive inputs, and restrict access and configure encryption at rest. Base64 encoding alone is reversible.</p>`),
  QA(B, 'What is the difference between readiness and liveness?',
    `<p>Readiness controls whether a Pod is considered ready for normal traffic. Repeated liveness failures cause the kubelet to restart the container according to its policy.</p>`),
  QA(I, 'Why add a startup probe to a slow application?',
    `<p>It gives the application time to initialize. Kubernetes waits for startup to succeed before running the normal liveness and readiness checks. Give the startup probe a budget that reflects measured initialization time.</p>`),
  QA(I, 'What happens when a container hits a CPU limit or a memory limit?',
    `<p>A CPU limit causes throttling when the container tries to use more CPU. Exceeding a memory limit can trigger an out-of-memory kill. Check the container state and metrics, because termination can have other causes.</p>`),
  QA(I, 'What is the difference between a PersistentVolume and a PersistentVolumeClaim?',
    `<p>A PersistentVolume represents storage available to the cluster. A claim requests storage with a requested size and access mode. A suitable existing volume can bind, or a StorageClass can enable dynamic provisioning.</p>`),
  QA(A, 'Why can an HPA show unknown CPU utilization?',
    `<p>Check whether the metrics API is available, the Pods are producing current metrics, and the containers in the target Pods have CPU requests. Utilization is measured relative to requests.</p>`),
  QA(A, 'Why might a ConfigMap edit leave the application using old settings?',
    `<p>Environment values are set at container startup. Mounted volumes refresh eventually under normal projection, but a subPath mount stays tied to the original file and the app may not reload changed contents. Choose a restart or reload strategy for the consumption method.</p>`),
]);

addQA('kubernetes', 'Troubleshooting and operations', [
  QA(B, 'What should you check first when a Pod is Pending?',
    `<p>Describe the Pod and inspect recent events. Determine whether scheduling has happened. Look for resource shortages, taints or affinity requirements, and then check volume or image setup where relevant.</p>`),
  QA(B, 'What does CrashLoopBackOff tell you?',
    `<p>It means the container keeps failing and Kubernetes is delaying further restarts. Retrieve the previous logs and inspect its termination state to find the cause.</p>`),
  QA(I, 'How do you diagnose ImagePullBackOff?',
    `<p>Read the Pod events for the pull failure. Check the image reference and tag, node connectivity, registry permissions and applicable image pull credentials. Fix the underlying issue and let the kubelet retry.</p>`),
  QA(I, 'How do Role, RoleBinding and ServiceAccount fit together?',
    `<p>A ServiceAccount provides a workload identity. A Role declares namespaced permissions. A RoleBinding assigns those permissions to subjects, such as a ServiceAccount, in its namespace.</p>`),
  QA(I, 'What does a server-side dry run validate?',
    `<p>It sends the request to the target API server, checks supported API fields and applicable admission behavior, and returns the response without persisting the object. It does not prove an image will pull or its containers will be healthy.</p>`),
  QA(A, 'What protection does a PodDisruptionBudget provide during maintenance?',
    `<p>It limits voluntary evictions through the Eviction API according to the budget. Node failures and other involuntary disruptions can still reduce availability. Configure Deployment rollout behavior separately.</p>`),
  QA(A, 'Why might a manual fix disappear on a GitOps-managed cluster?',
    `<p>The reconciler compares the live resources to the approved desired state and can undo manual drift. Update the source of truth and review the resulting change, or use the agreed incident workflow for a temporary exception.</p>`),
]);
})();
