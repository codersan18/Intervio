// Parse infrastructure templates locally and check the requirements of each exercise.
(() => {
  const yaml = window.jsyaml;
  const cfnVersion = '2010-09-09';
  const armSchema = 'https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#';
  const location = '[resourceGroup().location]';
  const loadOptions = { maxDepth: 40, maxAliases: 0 };
  const mapping = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const awsTemplate = Resources => ({ AWSTemplateFormatVersion: cfnVersion, Resources });
  const armTemplate = (resource, parameters) => ({
    $schema: armSchema, contentVersion: '1.0.0.0', ...(parameters ? { parameters } : {}), resources: [resource],
  });
  const awsResource = (Type, Properties) => ({ Type, Properties });

  function grade(code, problem) {
    if (code.length > 16000) return { ok: false, error: 'Use up to 16,000 characters for these short templates.' };
    let template;
    try {
      // JSON.parse enforces ARM JSON syntax. The YAML loader also rejects duplicate keys.
      if (problem.provider === 'Azure') JSON.parse(code);
      template = yaml.load(code, loadOptions);
    } catch (error) {
      return { ok: false, error: error.message };
    }
    if (!mapping(template)) return { ok: false, error: 'Enter a template with one top-level object.' };
    return {
      ok: true,
      results: problem.checks.map(([label, check]) => ({ label, pass: Boolean(check(template)) })),
    };
  }

  function exercise(id, title, difficulty, provider, tag, description, hint, fixture, starter, solution, checks) {
    const format = provider === 'AWS'
      ? template => yaml.dump(template, { noRefs: true, lineWidth: -1 })
      : template => JSON.stringify(template, null, 2) + '\n';
    return {
      id: 'cloud-' + id, title, difficulty, tags: [provider, tag], provider, description, hint, fixture, checks,
      starter: { cloud: format(starter) }, solution: { cloud: format(solution) },
    };
  }

  function cloudFormation(id, title, difficulty, tag, description, hint, fixture, starter, solution, checks) {
    const required = Object.entries(solution);
    const pick = (template, name, expected) => {
      const resource = template.Resources?.[name];
      return resource?.Type === expected.Type && resource.Condition === undefined ? resource : undefined;
    };
    return exercise(id, title, difficulty, 'AWS', tag, description, hint, fixture, awsTemplate(starter), awsTemplate(solution), [
      ['Keeps the supplied CloudFormation resource IDs and types', template =>
        (template.AWSTemplateFormatVersion ?? cfnVersion) === cfnVersion &&
        mapping(template.Resources) && Object.keys(template.Resources).length === required.length &&
        required.every(([name, expected]) => pick(template, name, expected))],
      ...checks.map(([label, check]) => [label, template =>
        check(...required.map(([name, expected]) => pick(template, name, expected)?.Properties))]),
    ]);
  }

  function arm(id, title, difficulty, tag, description, hint, fixture, starter, solution, checks, parameters) {
    const pick = template => {
      if (!Array.isArray(template.resources) || template.resources.length !== 1) return undefined;
      const resource = template.resources[0];
      return resource?.type === solution.type && resource.name === solution.name &&
        resource.apiVersion === solution.apiVersion && resource.condition === undefined ? resource : undefined;
    };
    return exercise(id, title, difficulty, 'Azure', tag, description, hint, fixture,
      armTemplate(starter, parameters), armTemplate(solution, parameters), [
        ['Keeps the supplied ARM resource, template version, and resource-group location', template =>
          template.$schema === armSchema && /^\d+\.\d+\.\d+\.\d+$/.test(template.contentVersion) &&
          pick(template)?.location === location],
        ...checks.map(([label, check]) => [label, template => check(pick(template), template)]),
      ]);
  }

  const publicAccessFlags = ['BlockPublicAcls', 'BlockPublicPolicy', 'IgnorePublicAcls', 'RestrictPublicBuckets'];
  const makeBucket = properties => ({ UploadsBucket: awsResource('AWS::S3::Bucket', properties) });
  const makeQueues = (work, deadLetter) => ({
    WorkQueue: awsResource('AWS::SQS::Queue', work),
    DeadLetterQueue: awsResource('AWS::SQS::Queue', deadLetter),
  });
  const logName = '/intervio/orders';
  const makeLogs = (days, tags) => ({
    OrdersLogs: awsResource('AWS::Logs::LogGroup', { LogGroupName: logName, RetentionInDays: days, Tags: tags }),
  });
  const tagEquals = (tags, key, value) => {
    const matches = Array.isArray(tags) ? tags.filter(tag => tag?.Key === key) : [];
    return matches.length === 1 && matches[0].Value === value;
  };

  const storage = {
    type: 'Microsoft.Storage/storageAccounts',
    apiVersion: '2025-08-01',
    name: "[parameters('storageAccountName')]",
    location,
    kind: 'StorageV2',
    sku: { name: 'Standard_LRS' },
  };
  const storageParameters = { storageAccountName: { type: 'string', minLength: 3, maxLength: 24 } };
  const appNsg = { type: 'Microsoft.Network/networkSecurityGroups', apiVersion: '2025-07-01', name: 'app-nsg', location };
  const workspace = { type: 'Microsoft.OperationalInsights/workspaces', apiVersion: '2023-09-01', name: 'app-logs', location };
  function rule(name, priority, access, protocol, sourceAddressPrefix, destinationPortRange) {
    return { name, properties: {
      priority, access, protocol, direction: 'Inbound', sourceAddressPrefix, destinationPortRange,
      sourcePortRange: '*', destinationAddressPrefix: '*',
    } };
  }
  function sameRule(resource, expected) {
    const rules = resource?.properties?.securityRules;
    if (!Array.isArray(rules)) return false;
    const named = rules.filter(item => item?.name === expected.name);
    return named.length === 1 && Object.entries(expected.properties).every(([key, value]) => {
      const properties = named[0].properties;
      if (!properties) return false;
      if (!key.endsWith('Range') && !key.endsWith('Prefix')) return properties[key] === value;
      const many = properties[key + (key.endsWith('Prefix') ? 'es' : 's')];
      return many === undefined ? properties[key] === value :
        properties[key] === undefined && Array.isArray(many) && many.length === 1 && many[0] === value;
    }) && ['sourceApplicationSecurityGroups', 'destinationApplicationSecurityGroups']
      .every(key => named[0].properties[key] === undefined);
  }
  const frontendCidr = '10.20.1.0/24';
  const allowHttps = rule('AllowFrontendHttps', 100, 'Allow', 'Tcp', frontendCidr, '443');
  const denyInbound = rule('DenyOtherInbound', 200, 'Deny', '*', '*', '*');

  const problems = [
    cloudFormation('s3-uploads', 'Protect an S3 uploads bucket', 'Easy', 'S3',
      '<p>Edit the CloudFormation YAML for <code>UploadsBucket</code>. Turn on all four S3 Block Public Access settings and enable object versioning.</p>',
      'Set all four values in PublicAccessBlockConfiguration to the boolean true. VersioningConfiguration takes Status: Enabled.',
      'AWS CloudFormation YAML\nUploadsBucket stores private uploads. Enable versioning so previous versions can be recovered.',
      makeBucket({ PublicAccessBlockConfiguration: { BlockPublicAcls: true }, VersioningConfiguration: { Status: 'Suspended' } }),
      makeBucket({
        PublicAccessBlockConfiguration: Object.fromEntries(publicAccessFlags.map(key => [key, true])),
        VersioningConfiguration: { Status: 'Enabled' },
      }), [
        ['Enables all four Block Public Access settings', props =>
          publicAccessFlags.every(key => props?.PublicAccessBlockConfiguration?.[key] === true)],
        ['Enables object versioning', props => props?.VersioningConfiguration?.Status === 'Enabled'],
      ]),
    cloudFormation('sqs-redrive', 'Route failed SQS messages to a dead-letter queue', 'Medium', 'SQS',
      '<p>Configure <code>WorkQueue</code> with a <code>RedrivePolicy</code> that targets <code>DeadLetterQueue</code> after five receives. Use the long-form <code>Fn::GetAtt</code> to reference its ARN. Keep both queues standard and retain dead-letter messages for 14 days.</p>',
      'Use Fn::GetAtt: [DeadLetterQueue, Arn] for deadLetterTargetArn. Fourteen days is 1209600 seconds.',
      'AWS CloudFormation YAML\nWorkQueue and DeadLetterQueue are in the same account and region.',
      makeQueues({ FifoQueue: false }, { FifoQueue: false, MessageRetentionPeriod: 345600 }),
      makeQueues({
        FifoQueue: false,
        RedrivePolicy: { deadLetterTargetArn: { 'Fn::GetAtt': ['DeadLetterQueue', 'Arn'] }, maxReceiveCount: 5 },
      }, { FifoQueue: false, MessageRetentionPeriod: 1209600 }), [
        ['Keeps two standard queues', (work, deadLetter) =>
          (work?.FifoQueue ?? false) === false && (deadLetter?.FifoQueue ?? false) === false &&
          ![work, deadLetter].some(queue => typeof queue?.QueueName === 'string' && queue.QueueName.endsWith('.fifo'))],
        ['Uses the dead-letter queue ARN and a receive limit of five', work => {
          const redrive = work?.RedrivePolicy;
          const ref = redrive?.deadLetterTargetArn;
          const getAtt = ref?.['Fn::GetAtt'];
          return mapping(ref) && Object.keys(ref).length === 1 && Array.isArray(getAtt) &&
            getAtt.length === 2 && getAtt[0] === 'DeadLetterQueue' && getAtt[1] === 'Arn' &&
            redrive.maxReceiveCount === 5;
        }],
        ['Retains dead-letter messages for 14 days', (_, deadLetter) => deadLetter?.MessageRetentionPeriod === 1209600],
      ]),
    cloudFormation('cloudwatch-retention', 'Set CloudWatch log retention and tags', 'Easy', 'CloudWatch',
      '<p>Keep the <code>/intervio/orders</code> log group, set retention to 30 days, and tag it with <code>Environment=production</code> and <code>Service=orders</code>.</p>',
      'Use RetentionInDays as a number. Each item in Tags uses separate Key and Value fields.',
      'AWS CloudFormation YAML\nLog group: /intervio/orders\nEnvironment: production\nService: orders',
      makeLogs(7, [{ Key: 'Environment', Value: 'development' }]),
      makeLogs(30, [{ Key: 'Environment', Value: 'production' }, { Key: 'Service', Value: 'orders' }]), [
        ['Keeps the named log group and retains logs for 30 days', props =>
          props?.LogGroupName === logName && props.RetentionInDays === 30],
        ['Adds both required tags', props => tagEquals(props?.Tags, 'Environment', 'production') &&
          tagEquals(props.Tags, 'Service', 'orders')],
      ]),
    arm('azure-storage', 'Restrict access to Azure Blob Storage', 'Easy', 'Storage',
      '<p>Edit the ARM JSON for the supplied storage account. Disable anonymous blob access, require HTTPS, and set the minimum TLS version to 1.2. Keep the supplied account name parameter and storage SKU.</p>',
      'Set allowBlobPublicAccess, supportsHttpsTrafficOnly, and minimumTlsVersion in the account’s properties.',
      'Azure ARM JSON\nResource type: Microsoft.Storage/storageAccounts\nKind: StorageV2\nSKU: Standard_LRS',
      { ...storage, properties: { allowBlobPublicAccess: true, supportsHttpsTrafficOnly: false } },
      { ...storage, properties: { allowBlobPublicAccess: false, supportsHttpsTrafficOnly: true, minimumTlsVersion: 'TLS1_2' } }, [
        ['Keeps the supplied StorageV2 SKU and account-name parameter', (resource, template) =>
          resource?.kind === 'StorageV2' && resource.sku?.name === 'Standard_LRS' &&
          template.parameters?.storageAccountName?.type === 'string'],
        ['Disables anonymous blob access', resource => resource?.properties?.allowBlobPublicAccess === false],
        ['Requires HTTPS and sets minimum TLS to 1.2', resource =>
          resource?.properties?.supportsHttpsTrafficOnly === true && resource.properties.minimumTlsVersion === 'TLS1_2'],
      ], storageParameters),
    arm('azure-nsg', 'Allow HTTPS from one Azure subnet', 'Medium', 'Networking',
      '<p>Configure exactly two custom rules on <code>app-nsg</code>. Set <code>AllowFrontendHttps</code> at priority 100 to allow inbound TCP port 443 from <code>10.20.1.0/24</code>. Set <code>DenyOtherInbound</code> at priority 200 to deny all other inbound traffic. Use any source port and any destination address for both rules.</p>',
      'Lower priority numbers are evaluated first. Use the frontend CIDR in sourceAddressPrefix and the string "443" in destinationPortRange.',
      'Azure ARM JSON\nFrontend subnet: 10.20.1.0/24\nApplication port: TCP 443\nThe fallback deny takes precedence over the default virtual-network allow rule.',
      { ...appNsg, properties: { securityRules: [rule('AllowFrontendHttps', 100, 'Allow', 'Tcp', '*', '443')] } },
      { ...appNsg, properties: { securityRules: [allowHttps, denyInbound] } }, [
        ['Allows only frontend TCP 443 before the deny rule', resource => sameRule(resource, allowHttps)],
        ['Sets one fallback deny for all other inbound traffic', resource =>
          resource?.properties?.securityRules?.length === 2 && sameRule(resource, denyInbound)],
      ]),
    arm('azure-workspace', 'Set Log Analytics retention and a daily cap', 'Medium', 'Azure Monitor',
      '<p>Use the <code>PerGB2018</code> SKU for the <code>app-logs</code> workspace. Set default retention to 60 days and configure a 1 GB daily ingestion cap.</p>',
      'In properties, set retentionInDays and use workspaceCapping.dailyQuotaGb for the ingestion cap.',
      'Azure ARM JSON\nWorkspace: app-logs\nDefault retention: 60 days\nDaily ingestion cap: 1 GB',
      { ...workspace, properties: { sku: { name: 'PerGB2018' }, retentionInDays: 30, workspaceCapping: { dailyQuotaGb: -1 } } },
      { ...workspace, properties: { sku: { name: 'PerGB2018' }, retentionInDays: 60, workspaceCapping: { dailyQuotaGb: 1 } } }, [
        ['Keeps the pay-as-you-go workspace SKU', resource => resource?.properties?.sku?.name === 'PerGB2018'],
        ['Sets default retention to 60 days', resource => resource?.properties?.retentionInDays === 60],
        ['Sets the daily ingestion cap to 1 GB', resource => resource?.properties?.workspaceCapping?.dailyQuotaGb === 1],
      ]),
  ];

  window.CloudPractice = { problems, grade };
})();
