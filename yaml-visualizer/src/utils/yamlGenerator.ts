/**
 * Random YAML Data Generator (feature parity with basecode)
 */

const randomUtils = {
  int: (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min,
  float: (min: number, max: number) => (Math.random() * (max - min) + min).toFixed(2),
  bool: () => Math.random() > 0.5,
  // Generics safeguard for TSX
  pick: <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)],
  date: () => new Date(Date.now() - Math.floor(Math.random() * 31536000000)).toISOString().split('T')[0],
  uuid: () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : ((r & 0x3) | 0x8);
    return v.toString(16);
  }),
  ip: () => `${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`,
  hex: () => Math.floor(Math.random()*16777215).toString(16).padStart(6, '0')
};

const generators = {
  serverConfig: () => {
    const port = randomUtils.int(3000, 9000);
    const workerCount = randomUtils.int(1, 16);
    const keepAlive = randomUtils.bool();
    const env = randomUtils.pick(['development', 'staging', 'production']);
    const dbType = randomUtils.pick(['postgres', 'mysql', 'mongodb', 'redis']);
    return `# Web Server Configuration (Generated)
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
    timeout: ${randomUtils.int(1000, 10000)} # ms
    credentials:
      username: "admin"
      # 環境変数から読み込む想定
      password: "${'${DB_PASSWORD}'}"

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
    return `# User Directory with Anchors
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
      write: true # Override
    
  - id: ${idBase + 1}
    name: "Bob Jones"
    role: "viewer"
    active: false # Override default
    <<: *user_defaults
    
  - id: ${idBase + 2}
    name: "Charlie Brown"
    <<: *user_defaults
    bio: |
      Charlie is a long-time employee.
      He loves coffee and YAML.
      
      Current status: ${randomUtils.pick(['Remote', 'In Office', 'Vacation'])}
`;
  },

  k8sManifest: () => {
    const appName = randomUtils.pick(['frontend', 'backend', 'worker', 'auth-service']);
    const replicas = randomUtils.int(1, 5);
    const imageTag = `v${randomUtils.int(1,5)}.${randomUtils.int(0,9)}.${randomUtils.int(0,9)}`;
    const cpuReq = randomUtils.int(100, 500);
    const memReq = randomUtils.int(64, 512);
    return `# Kubernetes Deployment Manifest (Generated)
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${appName}-deployment
  labels:
    app: ${appName}
    tier: ${randomUtils.pick(['web', 'api', 'background'])}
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
        image: my-registry/${appName}:${imageTag}
        ports:
        - containerPort: ${randomUtils.int(80, 8080)}
        resources:
          requests:
            memory: "${memReq}Mi"
            cpu: "${cpuReq}m"
          limits:
            memory: "${memReq * 2}Mi"
            cpu: "${cpuReq * 2}m"
        env:
        - name: NODE_ENV
          value: "production"
        - name: API_KEY
          valueFrom:
            secretKeyRef:
              name: app-secrets
              key: api-key
        livenessProbe:
          httpGet:
            path: /health
            port: 8080
          initialDelaySeconds: ${randomUtils.int(3, 10)}
          periodSeconds: 3`;
  },
  
  ciPipeline: () => {
    const nodeVer = randomUtils.int(16, 20);
    const branch = randomUtils.pick(['main', 'master', 'trunk']);
    return `# CI/CD Pipeline Definition
name: Build and Deploy

on:
  push:
    branches: [ "${branch}", "develop" ]
  pull_request:
    types: [ opened, synchronize ]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '${nodeVer}'
          
      - name: Install Dependencies
        run: npm ci
        
      - name: Run Tests
        run: |
          echo "Running unit tests..."
          npm run test:unit
          echo "Running e2e tests..."
          npm run test:e2e
          
  deploy:
    needs: build
    if: github.ref == 'refs/heads/${branch}'
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Production
        # Folded block scalar for long command
        run: >
          ./deploy.sh
          --env=production
          --key=${randomUtils.uuid()}
          --verbose
          --force`;
  },
  
  edgeCases: () => {
    return `# Edge Cases and Special Types
# Various ways to write strings
strings:
  simple: Just a string
  quoted_single: 'Contains special chars: : [] {}'
  quoted_double: "With escapes: \\n+ \\t \\u263A"
  folded_block: >
    This is a long line
    folded into one.
  literal_block: |
    Line 1
    Line 2
    
# Numbers and Booleans
values:
  integer: ${randomUtils.int(0, 1000)}
  float: ${randomUtils.float(0, 100)}
  exponential: 1.2e+4
  infinity: .inf
  not_a_number: .nan
  boolean_true: [true, True, TRUE]
  boolean_false: [false, False, FALSE]
  nothing: null
  
# Flow style collections
flow_mapping: { x: ${randomUtils.int(1, 9)}, y: ${randomUtils.int(1, 9)}, z: ${randomUtils.int(1, 9)} }
flow_sequence: [ "a", "b", "c", ${randomUtils.int(1,9)} ]

# Explicit Types
explicit:
  str_num: !!str ${randomUtils.int(100, 999)}
  binary: !!binary |
    R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7
`;
  },
  
  gameStats: () => {
    const charClass = randomUtils.pick(['Warrior', 'Mage', 'Rogue', 'Paladin']);
    const level = randomUtils.int(1, 99);
    return `# Game Character Data
character:
  name: "Hero_${randomUtils.hex()}"
  class: ${charClass}
  level: ${level}
  
  attributes:
    strength: ${randomUtils.int(10, 255)}
    dexterity: ${randomUtils.int(10, 255)}
    intelligence: ${randomUtils.int(10, 255)}
    vitality: ${randomUtils.int(10, 255)}
    
  inventory:
    - item: "Potion"
      qty: ${randomUtils.int(1, 10)}
    - item: "Sword"
      durability: ${randomUtils.float(0.1, 1.0)}
    - item: "Map"
      key_item: true
      
  # Quest Log using Block Scalar
  quest_log: |
    - Tutorial completed
    - Defeated the slime king
    - Found the lost city
    
  save_point:
    location: "Town of Beginnings"
    timestamp: ${randomUtils.date()}T12:00:00Z`;
  }
};

export const generateRandomYaml = (): string => {
  const keys = Object.keys(generators) as (keyof typeof generators)[];
  const randomKey = randomUtils.pick(keys);
  return generators[randomKey]();
};
