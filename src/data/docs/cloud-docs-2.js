// AWS and Azure reliability, operations and architecture.
addDocs('cloud', "Scaling, messaging and reliability", [
  {
    id: 'cloud-doc-delivery', title: "Load balancers and edge delivery",
    body: [
      `<p>AWS Application Load Balancer and Azure Application Gateway route HTTP requests to application backends. CloudFront and Azure Front Door can place routing or cached content closer to users. Choose caching rules that respect authentication and cache keys. Route health checks and user traffic according to the workload’s topology.</p>`,
      CODE(`Viewer → CloudFront / Azure Front Door
Cacheable asset → edge response when fresh
Origin request → regional HTTP load balancer → healthy application backend`, 'text'),
    ],
  },
  {
    id: 'cloud-doc-autoscaling', title: "Autoscaling capacity and choosing signals",
    body: [
      `<p>AWS EC2 Auto Scaling and Azure VM Scale Sets with Azure Monitor autoscale can adjust instance counts. Select a metric that reflects demand, such as queue backlog per worker or request load. Set bounds and allow for startup time. Check whether the database or another dependency is the bottleneck before adding capacity.</p>`,
      CODE(`Minimum: capacity to meet the service objective during quiet periods.
Scale out: sustained queue backlog per active worker.
Scale in: sustained low backlog after a stabilization period.
Check: downstream throughput and time for new workers to become ready.`, 'text'),
    ],
  },
  {
    id: 'cloud-doc-queues', title: "Queues, retries and duplicate processing",
    body: [
      `<p>Amazon SQS and Azure Service Bus queues decouple producers and workers. Under common delivery modes a message can be delivered again after an interruption. Acknowledge it after durable processing, use business-level idempotency for side effects, and establish a recovery path for failed messages.</p>`,
      CODE(`Message: { "orderId": "ord-42", "operation": "send-receipt" }
Deduplication key: ord-42/send-receipt
On success: store completion and acknowledge.
On repeated failure: route to the configured dead-letter workflow.`, 'text'),
      `<p><a href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html">Amazon SQS at-least-once delivery</a></p>`,
    ],
  },
  {
    id: 'cloud-doc-events', title: "Event routing and fan-out",
    body: [
      `<p>Amazon EventBridge and Azure Event Grid route events to interested destinations. Use filters to select events and define which component owns retries. Distinguish a notification that something happened from a command that should be handled by a worker. Choose a broker and subscription model that meets your ordering, delivery and replay requirements.</p>`,
      CODE(`Order service → OrderPlaced
Event router → fulfillment queue
Event router → reporting subscriber
Each consumer checks its schema version and handles duplicates.`, 'text'),
    ],
  },
  {
    id: 'cloud-doc-failover', title: "Multi-zone availability and regional failover",
    body: [
      `<p>Distributing a workload across zones can reduce exposure to a zonal failure. Regional failover requires a separate design for routing, capacity, data and dependencies. Replication can lag, and failover behavior varies by database deployment type. Test with realistic traffic and choose a clear failback procedure.</p>`,
      CODE(`Zone failure test → can the healthy zones handle demand?
Region failure test → which system promotes data and switches traffic?
Before failback → reconcile writes and confirm recovery targets.`, 'text'),
    ],
  },
  {
    id: 'cloud-doc-backups', title: "Backups, restore testing, RPO and RTO",
    body: [
      `<p>The recovery point objective sets a tolerable data-loss window. The recovery time objective sets a tolerable recovery interval. Match backup frequency or replication behavior to those goals. Test restoring into an isolated environment and validate the data and application, including dependencies and access.</p>`,
      CODE(`Example targets: 15 minutes of tolerable data loss and one hour to recover.
Test: restore the database and run a read-only consistency check.
Measure: age of recovered data and elapsed time until the app is usable.`, 'text'),
    ],
  },
]);

addDocs('cloud', "Operations, infrastructure and cost", [
  {
    id: 'cloud-doc-observability', title: "Metrics, logs and traces",
    body: [
      `<p>Amazon CloudWatch and Azure Monitor collect operational data. Use metrics for trends and alerts, logs for individual events and traces to follow a request across components. Alert on customer-visible symptoms and annotate dashboards with deployments. Limit sensitive fields in telemetry.</p>`,
      CODE(`Dashboard: request rate, errors and latency.
Trace: identify the slow hop.
Logs: inspect the relevant request or event.
Alert: alert on a sustained service-level breach and link its runbook.`, 'text'),
    ],
  },
  {
    id: 'cloud-doc-audit', title: "Auditing control-plane changes",
    body: [
      `<p>AWS CloudTrail records many AWS API and account events. Azure Activity Log records Azure subscription-level control-plane events. Data-plane auditing has separate service-specific coverage and configuration. Verify retention, export and access controls for the event types your investigation requires.</p>`,
      CODE(`aws cloudtrail lookup-events --max-results 5 --region us-east-1 --profile sandbox
az monitor activity-log list --max-events 5 --query '[].{Time:eventTimestamp,Operation:operationName.value}' -o table`, 'bash'),
    ],
  },
  {
    id: 'cloud-doc-iac', title: "Infrastructure as code and change previews",
    body: [
      `<p>CloudFormation, Bicep and Terraform describe infrastructure in reviewable code. Inspect a change set, what-if output or plan before applying, especially for replacements. Actual results can still depend on permission, provider behavior and concurrent changes. Azure what-if requires appropriate permissions for the target deployment scope.</p>`,
      CODE(`# Existing CloudFormation change set:
aws cloudformation describe-change-set --stack-name sandbox-stack --change-set-name sandbox-review --profile sandbox

# Azure resource-group deployment preview:
az deployment group what-if --resource-group example-sandbox --template-file main.bicep`, 'bash'),
      `<p><a href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/templates/deploy-what-if">Azure deployment what-if documentation</a></p>`,
    ],
  },
  {
    id: 'cloud-doc-cost', title: "Cost allocation, utilization and unit metrics",
    body: [
      `<p>Use cost allocation tags or provider billing dimensions to attribute supported spend to teams and workloads. Track cost per useful unit alongside total cost. Inspect idle capacity, data transfer, storage growth and logging retention. Model commitments against predictable demand and keep room for demand changes.</p>`,
      CODE(`Example monthly review
  Total cost: compare against workload and environment.
  Unit cost: cost per completed order, with shared costs allocated consistently.
  Drivers: database capacity, app idle time, data transfer and log retention.`, 'text'),
    ],
  },
  {
    id: 'cloud-doc-budgets', title: "Budgets, alerts and follow-up",
    body: [
      `<p>AWS Budgets and Azure budgets can notify owners based on configured thresholds and available billing data. Notification timing depends on billing updates and evaluation. Treat budgets as visibility and response tools. Use explicit actions, quotas or policies where you need a separately designed control.</p>`,
      CODE(`Owner: application team.
Threshold: notify at agreed actual and forecast levels where available.
Response: identify the change, check unexpected usage and record an action.
Controls: review any automation independently of notification delivery.`, 'text'),
      `<p><a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets">Azure budgets documentation</a></p>`,
    ],
  },
  {
    id: 'cloud-doc-architecture', title: "Reviewing an architecture on AWS or Azure",
    body: [
      `<p>Start with user needs, traffic, data rules and failure targets. Draw the request path and responsibility boundaries, then review risks against the provider’s Well-Architected guidance. Record assumptions and check the decisions with a measurable test. The same requirements can lead to different implementations on each platform.</p>`,
      CODE(`Example: report dashboard
  Edge and routing: CloudFront with an origin / Azure Front Door with an origin.
  App: ECS service / Azure Container Apps with workload identity.
  Data: managed PostgreSQL and an object store.
  Validate: least privilege, failover, restore time and cost per report.`, 'text'),
      `<p><a href="https://docs.aws.amazon.com/wellarchitected/latest/framework/framework.html">AWS Well-Architected Framework</a></p>`,
    ],
  },
]);
