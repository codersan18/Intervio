// AWS and Azure foundations and access controls.
addDocs('cloud', "Cloud foundations and service choices", [
  {
    id: 'cloud-doc-scope', title: "Accounts, subscriptions and resource groups",
    body: [
      `<p>AWS Organizations groups accounts into organizational units and applies governance across them. In Azure, management groups organize subscriptions, and resource groups organize resources inside a subscription. Choose boundaries for access, billing and deployment ownership. Before using the examples, verify the identity and scope for your practice environment.</p>`,
      CODE(`aws sts get-caller-identity --profile sandbox
az account show --query '{subscription:name,id:id,tenant:tenantId}' -o table`, 'bash'),
      `<p><a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/">Azure for AWS professionals</a></p>`,
    ],
  },
  {
    id: 'cloud-doc-regions', title: "Regions and availability zones",
    body: [
      `<p>A region is a geographic deployment area. Availability zones provide separate failure domains within supported regions. Service and SKU zone support can vary. Design for the failure scope you need and check whether the service handles zone redundancy or requires you to configure it.</p>`,
      CODE(`aws ec2 describe-availability-zones --region us-east-1 --profile sandbox
az account list-locations --query "[?name=='eastus'].{Name:name,Label:displayName}" -o table`, 'bash'),
      `<p><a href="https://learn.microsoft.com/en-us/azure/reliability/availability-zones-overview">Azure availability zone overview</a></p>`,
    ],
  },
  {
    id: 'cloud-doc-responsibility', title: "Shared responsibility",
    body: [
      `<p>The provider operates physical infrastructure and the managed platform components defined by the service. Workload owners retain responsibility for data, access and configuration. On a virtual machine, the workload operator typically patches the guest OS. A managed database shifts more maintenance to the provider while the workload operator still owns schema, access and data recovery choices.</p>`,
      CODE(`VM workload              Review guest patching, inbound rules and credentials.
Managed database         Review identities, encryption settings and restore tests.
Managed object storage   Review policy, public access and retention.`, 'text'),
    ],
  },
  {
    id: 'cloud-doc-compute', title: "Choosing VMs, containers and functions",
    body: [
      `<p>EC2 and Azure Virtual Machines give control of the guest OS. ECS or Azure Container Apps can run containerized applications with less orchestration work. EKS and AKS provide managed Kubernetes control planes. Lambda and Azure Functions suit event-driven code when the runtime, duration, scaling and latency constraints fit.</p>`,
      CODE(`Custom kernel or agent requirements  → EC2 / Azure Virtual Machines
Long-lived HTTP container             → Amazon ECS / Azure Container Apps
Kubernetes API and ecosystem          → Amazon EKS / Azure AKS
Process an event or scheduled task    → AWS Lambda / Azure Functions`, 'text'),
    ],
  },
  {
    id: 'cloud-doc-storage', title: "Object, block and file storage",
    body: [
      `<p>S3 and Azure Blob Storage address objects by key or blob name. EBS and Azure Managed Disks provide block storage for machines. EFS and Azure Files provide shared file access, with supported protocols and deployment requirements that vary. Compare access patterns and recovery needs before choosing.</p>`,
      CODE(`aws s3api list-objects-v2 --bucket example-reports --prefix demo/ --max-keys 5 --profile sandbox
az storage blob list --account-name examplestorage --container-name reports --prefix demo/ --auth-mode login --num-results 5`, 'bash'),
      `<p><a href="https://learn.microsoft.com/en-us/azure/storage/blobs/authorize-data-operations-cli">Azure CLI authorization for Blob Storage</a></p>`,
    ],
  },
  {
    id: 'cloud-doc-databases', title: "Managed relational and NoSQL databases",
    body: [
      `<p>Amazon RDS and Azure database services can manage relational database infrastructure. Match the engine and recovery features to the application. DynamoDB and Azure Cosmos DB are managed NoSQL options. Evaluate the partition key, transaction boundaries, consistency choices and scaling model for the specific API or engine.</p>`,
      CODE(`Relational order system: Amazon RDS for PostgreSQL / Azure Database for PostgreSQL.
Key-based session lookups: compare DynamoDB and Cosmos DB for your access pattern.
For either choice, define peak throughput, retention, recovery targets and key distribution.`, 'text'),
    ],
  },
]);

addDocs('cloud', "Identity, networking and data protection", [
  {
    id: 'cloud-doc-aws-iam', title: "AWS IAM roles and scoped permissions",
    body: [
      `<p>Prefer short-lived role credentials for applications, such as an ECS task role or an EC2 instance role. A role's trust policy determines who can assume it. Permissions determine what the caller can do. This example policy allows reading objects under one sample prefix when attached to the intended role.</p>`,
      CODE(`{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::example-reports/demo/*"
  }]
}`, 'json'),
      `<p><a href="https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html">AWS IAM security best practices</a></p>`,
    ],
  },
  {
    id: 'cloud-doc-azure-identity', title: "Azure managed identities and Azure RBAC",
    body: [
      `<p>A managed identity gives a supported Azure workload a Microsoft Entra identity without application-managed credentials. An Azure role assignment combines a principal, role and scope. Azure management-plane access and data-plane access can require different roles. Grant the workload access at the smallest sufficient scope.</p>`,
      CODE(`Principal: managed identity for the report API.
Role: Storage Blob Data Reader.
Scope: the reports container in the intended storage account.
Result: app reads reports through an Entra token if network and other access checks allow it.`, 'text'),
      `<p><a href="https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview">Microsoft Entra managed identities</a></p>`,
    ],
  },
  {
    id: 'cloud-doc-networks', title: "VPCs, VNets, subnets and routes",
    body: [
      `<p>A VPC or VNet provides a logical network. Subnets subdivide its address space. Route tables decide where packets are sent. An AWS public subnet has a route to an internet gateway, and an instance still needs appropriate addressing and access rules for direct internet reachability. In Azure, inspect public IPs, effective routes and security rules.</p>`,
      CODE(`Public clients → public load balancer
Load balancer → application subnets
Application subnets → database private addresses
Administrative access → approved private access path`, 'text'),
    ],
  },
  {
    id: 'cloud-doc-firewalls', title: "Security groups and Azure network security groups",
    body: [
      `<p>AWS security groups use stateful allow rules. Azure network security groups use stateful allow and deny rules evaluated by priority. Restrict application ingress to the required source and port, and confirm other network controls allow the path.</p>`,
      CODE(`Application tier: allow the application port from the ingress tier.
Database tier: allow the database port from approved application sources.
Inspect effective policy before broadening access.`, 'text'),
    ],
  },
  {
    id: 'cloud-doc-private-endpoints', title: "Private endpoints and DNS",
    body: [
      `<p>AWS PrivateLink interface endpoints and Azure Private Endpoints can provide private network access to supported services. DNS must resolve the service to the intended private address from the workload network. Review endpoint and service access policies as separate controls.</p>`,
      CODE(`App → normal service hostname
Private DNS → endpoint private IP
Endpoint → supported managed service
App identity → authorization for the requested operation`, 'text'),
    ],
  },
  {
    id: 'cloud-doc-keys', title: "Encryption keys, secrets and transport",
    body: [
      `<p>Use TLS in transit. AWS KMS and Azure Key Vault can manage encryption keys for supported services. AWS Secrets Manager and Azure Key Vault can store application secrets. Verify permissions for the key and for the secret separately, and plan for rotation and recovery.</p>`,
      CODE(`Encryption key: used by the storage service under an approved policy.
Application secret: retrieved by workload identity when required.
Rotation: verify the application and recovery procedures handle the new version.`, 'text'),
    ],
  },
]);
