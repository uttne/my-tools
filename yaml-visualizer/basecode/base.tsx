import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  ChevronRight, 
  ChevronDown, 
  AlertCircle, 
  RefreshCw, 
  Code, 
  Type, 
  Hash, 
  List, 
  Box, 
  Terminal,
  Copy,
  Check,
  BookOpen,
  Layout,
  Link,
  Layers,
  SeparatorHorizontal
} from 'lucide-react';

// -----------------------------------------------------------------------------
// Type Definitions
// -----------------------------------------------------------------------------

declare global {
  interface Window {
    jsyaml: {
      load: (input: string) => any;
      loadAll: (input: string) => any[];
    };
    CodeMirror: any;
  }
}

type NodeType = 'string' | 'number' | 'boolean' | 'object' | 'array' | 'null' | 'undefined' | 'date';

interface NodeDetail {
  key: string;
  value: any;
  type: NodeType;
  path: string;
}

// -----------------------------------------------------------------------------
// Dynamic Random Data Generators
// -----------------------------------------------------------------------------

const randomUtils = {
  int: (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min,
  float: (min: number, max: number) => (Math.random() * (max - min) + min).toFixed(2),
  bool: () => Math.random() > 0.5,
  // TSXでのジェネリクス誤判定を防ぐため <T,> とカンマを追加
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

// Scenario Generators
const generators = {
  // Scenario 1: Web Server Configuration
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
      password: "\${DB_PASSWORD}"

logging:
  level: ${randomUtils.pick(['debug', 'info', 'warn', 'error'])}
  file: "/var/log/app/${env}.log"
  rotation:
    max_size: "100MB"
    max_files: ${randomUtils.int(3, 10)}`;
  },

  // Scenario 2: User Directory with Anchors/Aliases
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

  // Scenario 3: Kubernetes Deployment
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
  
  // Scenario 4: CI/CD Pipeline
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
  
  // Scenario 5: Edge Cases & Types
  edgeCases: () => {
    return `# Edge Cases and Special Types
# Various ways to write strings
strings:
  simple: Just a string
  quoted_single: 'Contains special chars: : [] {}'
  quoted_double: "With escapes: \\n \\t \\u263A"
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
  
  // Scenario 6: Game Character Stats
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

const generateRandomYaml = () => {
  const keys = Object.keys(generators) as (keyof typeof generators)[];
  const randomKey = randomUtils.pick(keys);
  return generators[randomKey]();
};

const getType = (value: any): NodeType => {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (value instanceof Date) return 'date';
  return typeof value as NodeType;
};

// -----------------------------------------------------------------------------
// CodeMirror Editor Component
// -----------------------------------------------------------------------------

const HighlightEditor = ({ value, onChange }: { value: string, onChange: (val: string) => void }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const cmInstance = useRef<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Resource Loader Helper
    const loadResource = (tag: 'script' | 'link', attrs: Record<string, string>) => {
      return new Promise((resolve, reject) => {
        if (tag === 'script') {
          if (document.querySelector(`script[src="${attrs.src}"]`)) {
            resolve(true);
            return;
          }
          const script = document.createElement('script');
          Object.entries(attrs).forEach(([k, v]) => script.setAttribute(k, v));
          script.onload = resolve;
          script.onerror = reject;
          document.body.appendChild(script);
        } else {
          if (document.querySelector(`link[href="${attrs.href}"]`)) {
            resolve(true);
            return;
          }
          const link = document.createElement('link');
          Object.entries(attrs).forEach(([k, v]) => link.setAttribute(k, v));
          link.onload = resolve;
          link.onerror = reject;
          document.head.appendChild(link);
        }
      });
    };

    const initCodeMirror = async () => {
      try {
        await loadResource('link', {
          rel: 'stylesheet',
          href: 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/codemirror.min.css'
        });
        await loadResource('script', {
          src: 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/codemirror.min.js'
        });
        await loadResource('script', {
          src: 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/mode/yaml/yaml.min.js'
        });

        setIsLoaded(true);

        if (!textareaRef.current || !window.CodeMirror) return;

        const cm = window.CodeMirror.fromTextArea(textareaRef.current, {
          mode: 'yaml',
          theme: 'default',
          lineNumbers: true,
          tabSize: 2,
          lineWrapping: true,
          viewportMargin: Infinity
        });

        cm.on('change', (instance: any) => {
          const val = instance.getValue();
          if (val !== value) {
            onChange(val);
          }
        });

        cm.setValue(value);
        cmInstance.current = cm;

      } catch (err) {
        console.error("Failed to load CodeMirror:", err);
      }
    };

    initCodeMirror();

    return () => {
      if (cmInstance.current) {
        cmInstance.current.toTextArea();
        cmInstance.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (cmInstance.current) {
      const currentVal = cmInstance.current.getValue();
      if (value !== currentVal) {
        cmInstance.current.setValue(value);
      }
    }
  }, [value]);

  return (
    <div className="relative w-full h-full text-sm border-0">
      <style>{`
        .CodeMirror {
          height: 100% !important;
          font-family: 'Menlo', 'Monaco', 'Consolas', 'Courier New', monospace;
          font-size: 13px;
          line-height: 1.5;
          background-color: #ffffff;
        }
        .CodeMirror-gutters {
          background-color: #f8fafc;
          border-right: 1px solid #e2e8f0;
        }
        .CodeMirror-linenumber {
          color: #94a3b8;
        }
      `}</style>
      
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-50 text-gray-400 z-10">
          <RefreshCw className="w-5 h-5 animate-spin mr-2" />
          Loading Editor...
        </div>
      )}
      
      <textarea 
        ref={textareaRef} 
        defaultValue={value}
        className="opacity-0" 
      />
    </div>
  );
};

// -----------------------------------------------------------------------------
// UI Components
// -----------------------------------------------------------------------------

const TypeIcon = ({ type }: { type: NodeType }) => {
  switch (type) {
    case 'string': return <Type className="w-3 h-3 text-green-600" />;
    case 'number': return <Hash className="w-3 h-3 text-blue-600" />;
    case 'boolean': return <Terminal className="w-3 h-3 text-purple-600" />;
    case 'array': return <List className="w-3 h-3 text-orange-600" />;
    case 'object': return <Box className="w-3 h-3 text-indigo-600" />;
    case 'null': return <span className="text-[10px] font-bold text-gray-400">NULL</span>;
    default: return <Code className="w-3 h-3 text-gray-500" />;
  }
};

const TreeNode = ({ 
  data, 
  name, 
  path, 
  onSelect, 
  selectedPath,
  depth = 0
}: { 
  data: any, 
  name: string, 
  path: string, 
  onSelect: (detail: NodeDetail) => void,
  selectedPath: string | null,
  depth?: number
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const type = getType(data);
  const isExpandable = type === 'object' || type === 'array';
  const isSelected = path === selectedPath;

  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect({ key: name, value: data, type, path });
  };

  const toggleOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
    onSelect({ key: name, value: data, type, path });
  };

  return (
    <div className="select-none">
      <div 
        className={`
          flex items-center py-1 px-2 cursor-pointer hover:bg-blue-50 transition-colors rounded-sm
          ${isSelected ? 'bg-blue-100 ring-1 ring-blue-300' : ''}
        `}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={isExpandable ? toggleOpen : handleSelect}
      >
        <span className="mr-1 text-gray-400 w-4 flex justify-center shrink-0">
          {isExpandable && (
            isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />
          )}
        </span>
        
        <span className="mr-2 opacity-70 shrink-0">
          <TypeIcon type={type} />
        </span>

        <span className="font-medium text-sm text-gray-700 mr-2 truncate">
          {name}
        </span>

        {!isExpandable && (
          <span className="text-xs text-gray-500 truncate max-w-[150px]">
             : {String(data)}
          </span>
        )}
      </div>

      {isExpandable && isOpen && (
        <div>
          {Object.entries(data).map(([key, value], index) => {
            const displayKey = type === 'array' ? `[${key}]` : key;
            const currentPath = path ? `${path}.${key}` : key;
            return (
              <TreeNode 
                key={key} 
                name={displayKey} 
                data={value} 
                path={currentPath}
                onSelect={onSelect}
                selectedPath={selectedPath}
                depth={depth + 1}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

// -----------------------------------------------------------------------------
// Manual Component
// -----------------------------------------------------------------------------

const ManualSection = ({ id, title, children, icon: Icon }: { id: string, title: string, children: React.ReactNode, icon?: any }) => (
  <div id={id} className="mb-12 scroll-mt-4 border-b border-gray-100 pb-8 last:border-0">
    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
      {Icon && <Icon className="w-5 h-5 mr-2 text-blue-500" />}
      {title}
    </h3>
    <div className="text-sm text-slate-600 space-y-4 leading-relaxed">
      {children}
    </div>
  </div>
);

const CodeBlock = ({ code, label }: { code: string, label?: string }) => (
  <div className="my-4">
    {label && <div className="text-xs font-semibold text-slate-500 mb-1">{label}</div>}
    <pre className="bg-slate-50 p-4 rounded-md font-mono text-xs text-slate-700 overflow-x-auto border border-slate-200 shadow-sm">
      {code}
    </pre>
  </div>
);

const YamlManual = ({ isActive }: { isActive: boolean }) => {
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const sections = [
    { id: 'basic', title: '基本構造とコメント', icon: FileText },
    { id: 'collections', title: 'コレクション (配列・ハッシュ)', icon: List },
    { id: 'scalars', title: 'スカラーとクォート', icon: Type },
    { id: 'multiline', title: '複数行テキスト詳細', icon: Layers },
    { id: 'anchor', title: 'アンカーとエイリアス', icon: Link },
    { id: 'types', title: 'データ型とキャスト', icon: Hash },
    { id: 'docs', title: 'ドキュメント区切り', icon: SeparatorHorizontal },
  ];

  return (
    <div className={`flex flex-1 h-full bg-white ${isActive ? 'flex' : 'hidden'}`}>
      {/* Sidebar Nav */}
      <div className="w-56 border-r bg-slate-50 flex flex-col shrink-0 overflow-hidden">
        <div className="p-4 border-b bg-slate-100 font-semibold text-xs text-slate-500 uppercase tracking-wider">
          目次
        </div>
        <div className="flex-1 overflow-y-auto py-2">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => scrollToSection(section.id)}
              className="w-full text-left px-4 py-2.5 text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors flex items-center group"
            >
              <section.icon className="w-4 h-4 mr-2 text-slate-400 group-hover:text-blue-500" />
              <span className="truncate">{section.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-8 bg-white">
        <div className="max-w-4xl mx-auto pb-20">
          <div className="mb-10 pb-4 border-b">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">YAML 記法マニュアル</h2>
            <p className="text-slate-500">
              YAML (YAML Ain't Markup Language) Version 1.2.2 仕様に基づくリファレンスです。
            </p>
          </div>

          {/* 1. 基本構造 */}
          <ManualSection id="basic" title="基本構造とコメント" icon={FileText}>
            <p>
              YAMLはインデント（字下げ）を使用してデータの階層構造を表現します。
              <strong>タブ文字（Tab）は使用できません。</strong> 必ず半角スペースを使用してください（通常は2スペース推奨）。
            </p>
            <CodeBlock 
              label="Key-Value 形式"
              code={`# コロンの後ろには必ず半角スペースが必要です
key: value
name: "Yamada Taro"

# 階層構造はスペースで表現
user:
  name: Hanako
  age: 25`} 
            />
            <p>
              コメントは <code>#</code> で始まります。行の途中からでも記述可能です。
            </p>
          </ManualSection>

          {/* 2. コレクション */}
          <ManualSection id="collections" title="コレクション (配列・ハッシュ)" icon={List}>
            <p>
              <strong>シーケンス（配列）</strong>は行頭にハイフン <code>-</code> を付けます。
              <strong>マッピング（ハッシュ/辞書）</strong>はキーと値のペアです。これらは「ブロックスタイル」と「フロースタイル」の2通りの書き方があります。
            </p>
            
            <h4 className="font-bold text-slate-700 mt-4">ブロックスタイル（一般的）</h4>
            <CodeBlock code={`# 配列
fruits:
  - Apple
  - Banana
  - Orange

# 配列の中にオブジェクト
users:
  - name: Taro
    age: 20
  - name: Jiro
    age: 18`} />

            <h4 className="font-bold text-slate-700 mt-4">フロースタイル（JSONライク）</h4>
            <p>
              短いデータ構造を記述する場合、<code>[]</code> や <code>{`{}`}</code> を使用して1行で書くことができます。
            </p>
            <CodeBlock code={`# 配列
numbers: [1, 2, 3, 4]

# オブジェクト
person: { name: "Mike", country: "USA" }

# 混在
list: [ { x: 1, y: 1 }, { x: 2, y: 4 } ]`} />
          </ManualSection>

          {/* 3. スカラー */}
          <ManualSection id="scalars" title="スカラーとクォート" icon={Type}>
            <p>
              文字列、数値、真偽値などをスカラーと呼びます。YAMLでは通常、文字列をクォート（引用符）で囲む必要はありませんが、特定の記号を含む場合は必須となります。
            </p>
            <ul className="list-disc list-inside space-y-1 ml-2 text-slate-700 bg-slate-50 p-4 rounded border">
              <li><code>:</code>, <code>{`{`}</code>, <code>{'}'}</code>, <code>[</code>, <code>]</code>, <code>,</code>, <code>&</code>, <code>*</code>, <code>#</code>, <code>?</code>, <code>|</code>, <code>-</code>, <code>&lt;</code>, <code>&gt;</code>, <code>=</code>, <code>!</code>, <code>%</code>, <code>@</code>, <code>`</code> などを先頭や特定の位置に含む場合</li>
              <li>「true」「false」「null」という単語を文字列として扱いたい場合</li>
              <li>先頭や末尾の空白を維持したい場合</li>
            </ul>

            <CodeBlock label="クォートの使い分け" code={`plain: 引用符なし # 通常はこれでOK
single: '特殊文字: \n もそのまま文字として扱われます'
double: "特殊文字: \\n は改行として\\t扱われます (エスケープ有効)"`} />
          </ManualSection>

          {/* 4. 複数行テキスト */}
          <ManualSection id="multiline" title="複数行テキスト詳細" icon={Layers}>
            <p>
              長い文章を記述するために、ブロックスカラーヘッダーを使用します。
              改行の扱いによって <code>|</code> (Literal) と <code>&gt;</code> (Folded) があります。
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              <div>
                <h4 className="font-bold text-blue-600 mb-2">| (リテラルスタイル)</h4>
                <p className="text-xs mb-2">改行をそのまま「改行」として維持します。</p>
                <CodeBlock code={`data: |
  一行目
  二行目
  
# 結果: "一行目\\n二行目\\n"`} />
              </div>
              <div>
                <h4 className="font-bold text-blue-600 mb-2">&gt; (フォールドスタイル)</h4>
                <p className="text-xs mb-2">改行を「スペース」に置換します（折り返し）。ただし空行は改行として維持されます。</p>
                <CodeBlock code={`data: >
  これは長い文章を
  適当な位置で改行して
  書いています。
  
# 結果: "これは長い文章を 適当な位置で改行して 書いています。\\n"`} />
              </div>
            </div>

            <h4 className="font-bold text-slate-700 mt-6">Chomping Indicator (末尾の改行制御)</h4>
            <p>
              ブロック記号の後に <code>-</code> または <code>+</code> を付けることで、末尾の改行の扱いを制御できます。
            </p>
            <CodeBlock code={`# Strip (-): 末尾の改行をすべて削除
strip: |-
  text
  
# Clip (指定なし): 末尾の改行を1つだけ残す (デフォルト)
clip: |
  text

# Keep (+): 末尾の改行をすべて維持
keep: |+
  text
  
  `} />
          </ManualSection>

          {/* 5. アンカーとエイリアス */}
          <ManualSection id="anchor" title="アンカーとエイリアス (DRY)" icon={Link}>
            <p>
              <code>&</code> でデータにアンカー（名前）を付け、<code>*</code> でそのデータを参照（エイリアス）することで、同じデータを再利用できます。
              設定ファイルの共通設定などで非常に強力です。
            </p>
            <CodeBlock label="データの再利用" code={`# 定義
common_settings: &defaults
  adapter: postgres
  pool: 5
  timeout: 5000

development:
  database: dev_db
  <<: *defaults  # defaultsの中身をここにマージ (※Merge Key)

production:
  database: prod_db
  <<: *defaults
  pool: 20       # 上書きも可能`} />
            <p className="text-xs text-gray-500 mt-2">
              ※ <code>&lt;&lt;</code> (マージキー) は厳密にはYAML 1.1の機能ですが、多くのYAMLパーサーでサポートされています。純粋なYAML 1.2では <code>*defaults</code> のように値として直接参照するのが基本です。
            </p>
          </ManualSection>

          {/* 6. データ型 */}
          <ManualSection id="types" title="データ型とキャスト" icon={Hash}>
            <p>
              YAMLは多くの型を自動判別します。
            </p>
            <ul className="list-disc list-inside space-y-1 mb-4 text-slate-700">
              <li><strong>Boolean:</strong> <code>true</code>, <code>false</code></li>
              <li><strong>Null:</strong> <code>null</code>, <code>~</code>, 空白</li>
              <li><strong>Integer:</strong> <code>123</code>, <code>0xFF</code> (16進数), <code>0o755</code> (8進数)</li>
              <li><strong>Float:</strong> <code>3.14</code>, <code>1.2e-5</code>, <code>.inf</code> (無限大), <code>.nan</code> (非数)</li>
              <li><strong>Date:</strong> <code>2023-01-01</code> (ISO 8601形式)</li>
            </ul>

            <h4 className="font-bold text-slate-700 mt-4">明示的な型指定 (タグ)</h4>
            <p>
              <code>!!</code> (ダブルエクスクラメーション) を使うことで、型を強制的に指定できます。
            </p>
            <CodeBlock code={`# 文字列として認識させる
zip_code: !!str 12345

# 数値として認識させる
number: !!float "3.14"

# バイナリデータ (Base64)
image: !!binary |
  R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7`} />
          </ManualSection>

          {/* 7. ドキュメント */}
          <ManualSection id="docs" title="ドキュメント区切り" icon={SeparatorHorizontal}>
            <p>
              1つのファイル内に複数のYAMLドキュメントを含めることができます。
              <code>---</code> でドキュメントの開始、<code>...</code> で終了を表します（終了タグは省略可能）。
            </p>
            <CodeBlock code={`%YAML 1.2
---
doc: 1
content: "最初のドキュメント"
---
doc: 2
content: "次のドキュメント"
...`} />
          </ManualSection>

        </div>
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// Main App Component
// -----------------------------------------------------------------------------

export default function YamlParserApp() {
  const [activeTab, setActiveTab] = useState<'parser' | 'manual'>('parser');
  const [yamlText, setYamlText] = useState<string>(generateRandomYaml());
  const [parsedData, setParsedData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [libLoaded, setLibLoaded] = useState(false);
  const [selectedNode, setSelectedNode] = useState<NodeDetail | null>(null);
  const [copied, setCopied] = useState(false);

  // Load js-yaml from CDN
  useEffect(() => {
    const script = document.createElement('script');
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/js-yaml/4.1.0/js-yaml.min.js";
    script.async = true;
    script.onload = () => {
      setLibLoaded(true);
    };
    document.body.appendChild(script);

    return () => {
      // Don't remove to allow re-mount caching
    };
  }, []);

  // Parse YAML Logic
  useEffect(() => {
    if (!libLoaded) return;
    try {
      if (!yamlText.trim()) {
        setParsedData(null);
        setError(null);
        return;
      }
      // js-yaml's load parses a single document. 
      // For multi-document support, we might use loadAll, but keeping simple for this visualizer.
      const doc = window.jsyaml.load(yamlText);
      setParsedData(doc);
      setError(null);
    } catch (e: any) {
      setError(e.message || "Parsing error");
    }
  }, [yamlText, libLoaded]);

  const handleRandomGenerate = () => {
    setYamlText(generateRandomYaml());
    setSelectedNode(null);
    if (activeTab === 'manual') setActiveTab('parser');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!libLoaded) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 text-gray-500">
        <RefreshCw className="w-6 h-6 animate-spin mr-2" />
        Loading YAML Library...
      </div>
    );
  }

  return (
    <div className="h-screen w-full flex flex-col bg-slate-50 overflow-hidden font-sans text-slate-800">
      
      {/* App Header */}
      <header className="h-14 border-b bg-slate-900 text-white flex items-center px-6 shadow-sm z-10 shrink-0 justify-between">
        <div className="flex items-center">
          <FileText className="w-5 h-5 mr-2 text-blue-400" />
          <h1 className="text-lg font-bold tracking-wide">YAML Visualizer</h1>
        </div>
      </header>

      {/* Main Layout: 2 Columns (1:2 Ratio) */}
      <main className="flex-1 flex overflow-hidden">
        
        {/* LEFT COLUMN: EDITOR (Flex 1) */}
        <div className="flex-1 flex flex-col border-r border-gray-200 min-w-[300px] bg-white z-10 shadow-sm relative">
          <div className="h-10 bg-gray-50 border-b flex items-center justify-between px-4 shrink-0 z-20 relative bg-white">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center">
              <Code className="w-3 h-3 mr-1" />
              Input (YAML)
            </span>
            <button 
              onClick={handleRandomGenerate}
              className="text-xs flex items-center bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 px-2 py-1 rounded transition shadow-sm"
            >
              <RefreshCw className="w-3 h-3 mr-1" />
              ランダム生成
            </button>
          </div>
          
          <div className="flex-1 relative bg-white overflow-hidden">
            <HighlightEditor 
              value={yamlText} 
              onChange={setYamlText} 
            />
          </div>
          
          {error && (
            <div className="bg-red-50 border-t border-red-200 p-3 text-red-600 text-xs font-mono overflow-auto max-h-32 shrink-0 z-20 relative">
              <div className="flex items-center mb-1 font-bold">
                <AlertCircle className="w-3 h-3 mr-1" />
                Parse Error
              </div>
              {error}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: VIEWER CONTAINER (Flex 2) */}
        <div className="flex-[2] flex flex-col min-w-[400px] bg-gray-100">
          
          {/* Tabs Navigation */}
          <div className="h-10 bg-white border-b flex items-center px-2 shrink-0 space-x-1">
            <button
              onClick={() => setActiveTab('parser')}
              className={`
                flex items-center px-4 py-1.5 text-sm font-medium rounded-md transition-all
                ${activeTab === 'parser' 
                  ? 'bg-blue-50 text-blue-600 ring-1 ring-blue-200' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
              `}
            >
              <Layout className="w-4 h-4 mr-2" />
              Preview Structure
            </button>
            <button
              onClick={() => setActiveTab('manual')}
              className={`
                flex items-center px-4 py-1.5 text-sm font-medium rounded-md transition-all
                ${activeTab === 'manual' 
                  ? 'bg-blue-50 text-blue-600 ring-1 ring-blue-200' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
              `}
            >
              <BookOpen className="w-4 h-4 mr-2" />
              YAML Manual
            </button>
          </div>

          {/* Content Area */}
          <div className="flex-1 relative overflow-hidden">
            
            {/* 1. PARSER VIEW (Tree + Detail) */}
            <div className={`absolute inset-0 flex flex-row ${activeTab === 'parser' ? 'z-10' : 'z-0 hidden'}`}>
              
              {/* Middle: Tree Structure */}
              <div className="flex-1 flex flex-col border-r border-gray-200 bg-white overflow-hidden">
                <div className="h-8 bg-gray-50 border-b flex items-center px-4 shrink-0">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Structure Tree</span>
                </div>
                <div className="flex-1 overflow-y-auto p-2">
                  {!parsedData && !error ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400">
                      <p className="text-sm">構造が表示されます</p>
                    </div>
                  ) : parsedData ? (
                    <div className="text-sm">
                       <TreeNode 
                         name="root" 
                         data={parsedData} 
                         path="root" 
                         onSelect={setSelectedNode} 
                         selectedPath={selectedNode?.path || null}
                       />
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Right: Details */}
              <div className="flex-1 flex flex-col bg-gray-50 overflow-hidden">
                <div className="h-8 bg-gray-100 border-b flex items-center px-4 shrink-0">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Node Details</span>
                </div>
                <div className="flex-1 overflow-y-auto p-6">
                  {selectedNode ? (
                    <div className="space-y-6 animate-fadeIn">
                      {/* Header Info */}
                      <div>
                        <div className="text-xs text-gray-400 mb-1 font-mono">{selectedNode.path}</div>
                        <h2 className="text-xl font-bold text-gray-800 break-all">{selectedNode.key}</h2>
                        <div className="mt-2 flex items-center space-x-2">
                          <span className={`
                            inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border
                            ${selectedNode.type === 'string' ? 'bg-green-50 text-green-700 border-green-200' : ''}
                            ${selectedNode.type === 'number' ? 'bg-blue-50 text-blue-700 border-blue-200' : ''}
                            ${selectedNode.type === 'boolean' ? 'bg-purple-50 text-purple-700 border-purple-200' : ''}
                            ${selectedNode.type === 'object' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : ''}
                            ${selectedNode.type === 'array' ? 'bg-orange-50 text-orange-700 border-orange-200' : ''}
                            ${selectedNode.type === 'null' ? 'bg-gray-100 text-gray-600 border-gray-200' : ''}
                          `}>
                            <TypeIcon type={selectedNode.type} />
                            <span className="ml-1 capitalize">{selectedNode.type}</span>
                          </span>
                        </div>
                      </div>

                      {/* Value Display */}
                      <div className="bg-white rounded border shadow-sm p-4">
                        <div className="flex justify-between items-center mb-2 pb-2 border-b border-dashed">
                          <span className="text-xs font-bold text-gray-400 uppercase">Value Content</span>
                          {(selectedNode.type === 'string' || selectedNode.type === 'number') && (
                            <button 
                              onClick={() => copyToClipboard(String(selectedNode.value))}
                              className="text-gray-400 hover:text-blue-500 transition-colors"
                              title="Copy Value"
                            >
                              {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                            </button>
                          )}
                        </div>

                        {selectedNode.type === 'string' && (
                          <pre className="font-mono text-sm text-gray-700 whitespace-pre-wrap break-all bg-gray-50 p-3 rounded border border-gray-100">
                            {selectedNode.value}
                          </pre>
                        )}
                        {(selectedNode.type === 'number' || selectedNode.type === 'boolean') && (
                          <div className="font-mono text-lg text-gray-800">
                            {String(selectedNode.value)}
                          </div>
                        )}
                        {selectedNode.type === 'null' && (
                          <div className="font-mono text-sm text-gray-400 italic">null</div>
                        )}
                        {(selectedNode.type === 'object' || selectedNode.type === 'array') && (
                          <div className="text-sm text-gray-500">
                            <div className="max-h-60 overflow-y-auto bg-gray-50 p-2 rounded text-xs font-mono">
                               {JSON.stringify(selectedNode.value, null, 2)}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-60">
                      <Box className="w-12 h-12 mb-3 text-gray-300" />
                      <p className="text-sm">項目を選択して詳細を表示</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 2. MANUAL VIEW */}
            <YamlManual isActive={activeTab === 'manual'} />
            
          </div>
        </div>
      </main>
    </div>
  );
}