/**
 * Random YAML Data Generator
 */

const randomUtils = {
  int: (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min,
  float: (min: number, max: number) => parseFloat((Math.random() * (max - min) + min).toFixed(2)),
  bool: () => Math.random() > 0.5,
  pick: <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)],
  date: () => new Date(Date.now() - Math.floor(Math.random() * 31536000000)).toISOString().split('T')[0],
  uuid: () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : ((r & 0x3) | 0x8);
    return v.toString(16);
  }),
  ip: () => `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
  hex: () => Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')
};

const generators = {
  serverConfig: () => {
    const port = randomUtils.int(3000, 9000);
    const workerCount = randomUtils.int(1, 16);
    const keepAlive = randomUtils.bool();
    const env = randomUtils.pick(['development', 'staging', 'production']);
    const dbType = randomUtils.pick(['postgres', 'mysql', 'mongodb', 'redis']);

    return `# Web Server Configuration
server:
  host: "${randomUtils.ip()}"
  port: ${port}
  environment: ${env}
  workers: ${workerCount}
  features:
    http2: ${randomUtils.bool()}
    compression: ${randomUtils.bool()}
    keep_alive: ${keepAlive}

database:
  type: ${dbType}
  connection:
    host: "db.${env}.local"
    port: 5432
    pool_size: ${randomUtils.int(5, 50)}
    timeout: ${randomUtils.int(1000, 10000)}

logging:
  level: ${randomUtils.pick(['debug', 'info', 'warn', 'error'])}
  file: "/var/log/app/${env}.log"
  rotation:
    max_size: "100MB"
    max_files: ${randomUtils.int(3, 10)}`;
  },

  userDirectory: () => {
    const groupName = randomUtils.pick(['admin', 'editor', 'viewer', 'guest']);
    const idBase = randomUtils.int(1000, 5000);

    return `# User Directory
_defaults: &user_defaults
  active: true
  organization: "Acme Corp"
  created_at: ${randomUtils.date()}
  permissions:
    read: true
    write: false

users:
  - id: ${idBase}
    name: "Alice Smith"
    role: ${groupName}
    <<: *user_defaults
    permissions:
      read: true
      write: true

  - id: ${idBase + 1}
    name: "Bob Jones"
    role: "viewer"
    active: false
    <<: *user_defaults

  - id: ${idBase + 2}
    name: "Charlie Brown"
    <<: *user_defaults
    bio: |
      Charlie is a developer.
      Status: ${randomUtils.pick(['Remote', 'In Office', 'Vacation'])}`;
  },

  k8sManifest: () => {
    const appName = randomUtils.pick(['frontend', 'backend', 'worker']);
    const replicas = randomUtils.int(1, 5);
    const imageTag = `v${randomUtils.int(1, 5)}.${randomUtils.int(0, 9)}.${randomUtils.int(0, 9)}`;
    const cpuReq = randomUtils.int(100, 500);
    const memReq = randomUtils.int(64, 512);

    return `# Kubernetes Deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${appName}-deployment
  labels:
    app: ${appName}
spec:
  replicas: ${replicas}
  selector:
    matchLabels:
      app: ${appName}
  template:
    metadata:
      labels:
        app: ${appName}
    spec:
      containers:
      - name: ${appName}
        image: registry/${appName}:${imageTag}
        ports:
        - containerPort: ${randomUtils.int(80, 8080)}
        resources:
          requests:
            memory: "${memReq}Mi"
            cpu: "${cpuReq}m"
          limits:
            memory: "${memReq * 2}Mi"
            cpu: "${cpuReq * 2}m"`;
  },

  edgeCases: () => {
    return `# Edge Cases and Types
strings:
  simple: Just a string
  quoted: 'Contains: : [] {}'
  literal_block: |
    Line 1
    Line 2

values:
  integer: ${randomUtils.int(0, 1000)}
  float: ${randomUtils.float(0, 100)}
  boolean_true: true
  boolean_false: false
  nothing: null

flow_mapping: { x: ${randomUtils.int(1, 9)}, y: ${randomUtils.int(1, 9)} }
flow_sequence: [ "a", "b", "c" ]`;
  }
};

export const generateRandomYaml = (): string => {
  const scenario = randomUtils.pick(Object.keys(generators) as (keyof typeof generators)[]);
  return generators[scenario]();
};
