import React from 'react';
import {
  BookOpen,
  Type,
  Hash,
  Layers,
  Link,
  SeparatorHorizontal,
  Layout,
} from 'lucide-react';

interface ManualSectionProps {
  id: string;
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}

const ManualSection: React.FC<ManualSectionProps> = ({ id, title, icon: Icon, children }) => {
  return (
    <section id={id} className="bg-white rounded-lg border border-gray-200 p-6 scroll-mt-20">
      <div className="flex items-center mb-4">
        <Icon className="w-5 h-5 text-blue-600 mr-2" />
        <h3 className="text-lg font-bold text-gray-800">{title}</h3>
      </div>
      <div className="text-gray-700 space-y-4">{children}</div>
    </section>
  );
};

const CodeBlock: React.FC<{ label?: string; code: string }> = ({ label, code }) => {
  return (
    <div className="bg-gray-50 border border-gray-200 rounded p-4 my-3">
      {label && <div className="text-xs font-bold text-gray-500 mb-2 uppercase">{label}</div>}
      <pre className="font-mono text-xs text-gray-800 overflow-x-auto whitespace-pre-wrap break-words">
        {code}
      </pre>
    </div>
  );
};

interface YamlManualProps {
  isActive: boolean;
}

export const YamlManual: React.FC<YamlManualProps> = ({ isActive }) => {
  if (!isActive) return null;

  return (
    <div className="absolute inset-0 overflow-y-auto bg-gray-50 p-8 z-10">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <BookOpen className="w-8 h-8 text-blue-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">YAML 完全ガイド</h1>
          </div>
          <p className="text-gray-600">
            YAMLの基本構文と機能について学びます。このビジュアライザーを使用して、実際のYAML例を確認できます。
          </p>
        </div>

        <div className="space-y-8">
          {/* 1. 基本構文 */}
          <ManualSection id="basics" title="基本構文" icon={Layout}>
            <p>
              YAMLはインデント（スペース）でデータ構造を表現します。タブは許可されていません。
            </p>
            <CodeBlock label="基本的な構文" code={`# コメント
key: value
nested:
  child_key: child_value
  list_item: value1
list:
  - item1
  - item2
  - item3`} />
          </ManualSection>

          {/* 2. データ構造 */}
          <ManualSection id="structures" title="データ構造" icon={Type}>
            <p>YAMLでサポートされている3つの主要なデータ構造：</p>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>
                <strong>マッピング（Mapping）:</strong> キーと値のペア（オブジェクト）
              </li>
              <li>
                <strong>シーケンス（Sequence）:</strong> 順序付きリスト（配列）
              </li>
              <li>
                <strong>スカラー（Scalar）:</strong> 文字列、数値、真偽値など
              </li>
            </ul>
            <CodeBlock label="ネストされたデータ" code={`# フロー形式（1行）
flow_mapping: { x: 1, y: 2 }
flow_sequence: [ "a", "b", "c" ]

# 混在
list: [ { x: 1, y: 1 }, { x: 2, y: 4 } ]`} />
          </ManualSection>

          {/* 3. スカラー */}
          <ManualSection id="scalars" title="スカラーとクォート" icon={Hash}>
            <p>
              文字列、数値、真偽値などをスカラーと呼びます。YAMLでは通常、文字列をクォート（引用符）で囲む必要はありませんが、特定の記号を含む場合は必須となります。
            </p>
            <ul className="list-disc list-inside space-y-1 ml-2 text-slate-700 bg-slate-50 p-4 rounded border">
              <li>
                <code>:</code>, <code>{`{`}</code>, <code>{'}'}</code>, <code>[</code>,{' '}
                <code>]</code>, <code>,</code>, <code>&</code>, <code>*</code>, <code>#</code> などを含む場合
              </li>
              <li>「true」「false」「null」という単語を文字列として扱いたい場合</li>
              <li>先頭や末尾の空白を維持したい場合</li>
            </ul>
            <CodeBlock label="クォートの使い分け" code={`plain: 引用符なし
single: '特殊文字: \\n もそのまま'
double: "特殊文字: \\\\n は改行として扱われます"`} />
          </ManualSection>

          {/* 4. 複数行テキスト */}
          <ManualSection id="multiline" title="複数行テキスト" icon={Layers}>
            <p>
              長い文章を記述するために、ブロックスカラーヘッダーを使用します。改行の扱いによって{' '}
              <code>|</code> (Literal) と <code>&gt;</code> (Folded) があります。
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-4">
              <div>
                <h4 className="font-bold text-blue-600 mb-2">| (リテラルスタイル)</h4>
                <p className="text-xs mb-2">改行をそのまま維持します。</p>
                <CodeBlock code={`data: |
  一行目
  二行目
  
# 結果: "一行目\\n二行目\\n"`} />
              </div>
              <div>
                <h4 className="font-bold text-blue-600 mb-2">&gt; (フォールドスタイル)</h4>
                <p className="text-xs mb-2">改行をスペースに置換します。</p>
                <CodeBlock code={`data: >
  これは長い文章を
  適当な位置で改行
  
# 結果: "これは長い... \\n"`} />
              </div>
            </div>
          </ManualSection>

          {/* 5. アンカーとエイリアス */}
          <ManualSection id="anchor" title="アンカーとエイリアス (DRY)" icon={Link}>
            <p>
              <code>&</code> でデータにアンカー（名前）を付け、<code>*</code>
              でそのデータを参照（エイリアス）することで、同じデータを再利用できます。
            </p>
            <CodeBlock label="データの再利用" code={`# 定義
common_settings: &defaults
  adapter: postgres
  pool: 5

development:
  <<: *defaults  # defaultsの中身をマージ

production:
  <<: *defaults
  pool: 20       # 上書き`} />
          </ManualSection>

          {/* 6. データ型 */}
          <ManualSection id="types" title="データ型" icon={Type}>
            <p>YAMLは多くの型を自動判別します。</p>
            <ul className="list-disc list-inside space-y-1 mb-4 text-slate-700">
              <li>
                <strong>Boolean:</strong> <code>true</code>, <code>false</code>
              </li>
              <li>
                <strong>Null:</strong> <code>null</code>, <code>~</code>
              </li>
              <li>
                <strong>Integer:</strong> <code>123</code>, <code>0xFF</code>
              </li>
              <li>
                <strong>Float:</strong> <code>3.14</code>, <code>1.2e-5</code>
              </li>
            </ul>

            <h4 className="font-bold text-slate-700">明示的な型指定 (タグ)</h4>
            <CodeBlock code={`zip_code: !!str 12345
number: !!float "3.14"`} />
          </ManualSection>

          {/* 7. ドキュメント */}
          <ManualSection id="docs" title="ドキュメント区切り" icon={SeparatorHorizontal}>
            <p>
              1つのファイル内に複数のYAMLドキュメントを含めることができます。<code>---</code>{' '}
              でドキュメントの開始、<code>...</code> で終了を表します。
            </p>
            <CodeBlock code={`%YAML 1.2
---
doc: 1
---
doc: 2
...`} />
          </ManualSection>
        </div>
      </div>
    </div>
  );
};
