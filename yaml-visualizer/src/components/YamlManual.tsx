import React from 'react';
import { BookOpen, Type, Hash, Layers, Link, SeparatorHorizontal, List, FileText } from 'lucide-react';

interface ManualSectionProps {
  id: string;
  title: string;
  children: React.ReactNode;
  icon?: React.ElementType;
}

const ManualSection: React.FC<ManualSectionProps> = ({ id, title, children, icon: Icon }) => (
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

const CodeBlock: React.FC<{ code: string; label?: string }> = ({ code, label }) => (
  <div className="my-4">
    {label && <div className="text-xs font-semibold text-slate-500 mb-1">{label}</div>}
    <pre className="bg-slate-50 p-4 rounded-md font-mono text-xs text-slate-700 overflow-x-auto border border-slate-200 shadow-sm whitespace-pre-wrap">
      {code}
    </pre>
  </div>
);

interface YamlManualProps {
  isActive: boolean;
}

export const YamlManual: React.FC<YamlManualProps> = ({ isActive }) => {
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

  if (!isActive) return null;

  return (
    <div className="absolute inset-0 flex flex-1 h-full bg-white z-10">
      {/* Sidebar */}
      <div className="w-56 border-r bg-slate-50 flex flex-col shrink-0 overflow-hidden">
        <div className="p-4 border-b bg-slate-100 font-semibold text-xs text-slate-500 uppercase tracking-wider">目次</div>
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
            <div className="flex items-center mb-4">
              <BookOpen className="w-8 h-8 text-blue-600 mr-3" />
              <h1 className="text-3xl font-bold text-slate-900">YAML 記法マニュアル</h1>
            </div>
            <p className="text-slate-500">YAML 1.2.2 仕様に基づくリファレンスです。</p>
          </div>

          <ManualSection id="basic" title="基本構造とコメント" icon={FileText}>
            <p>
              YAMLはインデント（字下げ）を使用してデータの階層構造を表現します。タブ文字は使用できません。必ず半角スペースを使用してください（通常は2スペース）。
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
            <p>コメントは # で始まります。行の途中からでも記述可能です。</p>
          </ManualSection>

          <ManualSection id="collections" title="コレクション (配列・ハッシュ)" icon={List}>
            <p>
              シーケンス（配列）は行頭にハイフン - を付けます。マッピング（ハッシュ/辞書）はキーと値のペアです。「ブロックスタイル」と「フロースタイル」の2通りがあります。
            </p>
            <h4 className="font-bold text-slate-700 mt-4">ブロックスタイル（一般的）</h4>
            <CodeBlock
              code={`# 配列
fruits:
  - Apple
  - Banana
  - Orange

# 配列の中にオブジェクト
users:
  - name: Taro
    age: 20
  - name: Jiro
    age: 18`}
            />
            <h4 className="font-bold text-slate-700 mt-4">フロースタイル（JSONライク）</h4>
            <CodeBlock
              code={`# 配列
numbers: [1, 2, 3, 4]

# オブジェクト
person: { name: "Mike", country: "USA" }

# 混在
list: [ { x: 1, y: 1 }, { x: 2, y: 4 } ]`}
            />
          </ManualSection>

          <ManualSection id="scalars" title="スカラーとクォート" icon={Type}>
            <p>文字列、数値、真偽値などをスカラーと呼びます。文字列は通常クォート不要ですが、特定の記号を含む場合は必須です。</p>
            <ul className="list-disc list-inside space-y-1 ml-2 text-slate-700 bg-slate-50 p-4 rounded border">
              <li>
                <code>:</code>, <code>{'{'}</code>, <code>{'}'}</code>, <code>[</code>, <code>]</code>, <code>,</code>, <code>&amp;</code>, <code>*</code>, <code>#</code>, <code>?</code>, <code>|</code>, <code>-</code>, <code>&lt;</code>, <code>&gt;</code>, <code>=</code>, <code>!</code>, <code>%</code>, <code>@</code>, <code>`</code> などを先頭や特定の位置に含む場合
              </li>
              <li>「true」「false」「null」という単語を文字列として扱いたい場合</li>
              <li>先頭や末尾の空白を維持したい場合</li>
            </ul>
            <CodeBlock
              label="クォートの使い分け"
              code={`plain: 引用符なし # 通常はこれでOK
single: '特殊文字: \n もそのまま文字として扱われます'
double: "特殊文字: \\n は改行として\\t扱われます (エスケープ有効)"`}
            />
          </ManualSection>

          <ManualSection id="multiline" title="複数行テキスト詳細" icon={Layers}>
            <p>
              長い文章を記述するためにブロックスカラーを使用します。改行の扱いで | (Literal) と {'>'} (Folded) があります。
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              <div>
                <h4 className="font-bold text-blue-600 mb-2">| (リテラルスタイル)</h4>
                <p className="text-xs mb-2">改行をそのまま維持します。</p>
                <CodeBlock code={`data: |
  一行目
  二行目
  
# 結果: "一行目\\n二行目\\n"`} />
              </div>
              <div>
                <h4 className="font-bold text-blue-600 mb-2">{'>'} (フォールドスタイル)</h4>
                <p className="text-xs mb-2">改行をスペースに置換します（空行は改行のまま）。</p>
                <CodeBlock code={`data: >
  これは長い文章を
  適当な位置で改行して
  書いています。
  
# 結果: "これは長い文章を 適当な位置で改行して 書いています。\\n"`} />
              </div>
            </div>
            <h4 className="font-bold text-slate-700 mt-6">Chomping Indicator (末尾の改行制御)</h4>
            <CodeBlock
              code={`# Strip (-): 末尾の改行をすべて削除
strip: |-
  text
  
# Clip (指定なし): 末尾の改行を1つだけ残す
clip: |
  text

# Keep (+): 末尾の改行をすべて維持
keep: |+
  text`}
            />
          </ManualSection>

          <ManualSection id="anchor" title="アンカーとエイリアス (DRY)" icon={Link}>
            <p>
              & でデータにアンカー（名前）を付け、* でそのデータを参照（エイリアス）すると再利用できます。
            </p>
            <CodeBlock
              label="データの再利用"
              code={`# 定義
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
  pool: 20       # 上書きも可能`}
            />
            <p className="text-xs text-gray-500 mt-2">
              ※ &lt;&lt; (マージキー) は厳密には YAML 1.1 の機能ですが、多くのパーサーでサポートされています。純粋な YAML 1.2 では <code>*defaults</code> のように値として直接参照する書き方が基本です。
            </p>
          </ManualSection>

          <ManualSection id="types" title="データ型とキャスト" icon={Hash}>
            <p>YAMLは多くの型を自動判別します。</p>
            <ul className="list-disc list-inside space-y-1 mb-4 text-slate-700">
              <li><strong>Boolean:</strong> true, false</li>
              <li><strong>Null:</strong> null, ~, 空白</li>
              <li><strong>Integer:</strong> 123, 0xFF (16進), 0o755 (8進)</li>
              <li><strong>Float:</strong> 3.14, 1.2e-5, .inf, .nan</li>
              <li><strong>Date:</strong> 2023-01-01 (ISO 8601)</li>
            </ul>
            <h4 className="font-bold text-slate-700 mt-4">明示的な型指定 (タグ)</h4>
            <CodeBlock
              code={`# 文字列として認識させる
zip_code: !!str 12345

# 数値として認識させる
number: !!float "3.14"

# バイナリデータ (Base64)
image: !!binary |
  R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7`}
            />
          </ManualSection>

          <ManualSection id="docs" title="ドキュメント区切り" icon={SeparatorHorizontal}>
            <p>1つのファイル内に複数のYAMLドキュメントを含められます。--- で開始、... で終了を表します（終了タグは省略可）。</p>
            <CodeBlock
              code={`%YAML 1.2
---
doc: 1
content: "最初のドキュメント"
---
doc: 2
content: "次のドキュメント"
...`}
            />
          </ManualSection>
        </div>
      </div>
    </div>
  );
};
