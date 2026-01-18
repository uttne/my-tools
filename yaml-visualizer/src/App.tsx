import React, { useState, useEffect } from 'react';
import { FileText, Code, RefreshCw, Layout, BookOpen } from 'lucide-react';
import { NodeDetail } from './types';
import { parseYaml } from './utils/yamlParser';
import { generateRandomYaml } from './utils/yamlGenerator';
import { YamlEditor } from './components/YamlEditor';
import { TreeNode } from './components/TreeNode';
import { NodeDetails } from './components/NodeDetails';
import { ErrorPanel } from './components/ErrorPanel';
import { YamlManual } from './components/YamlManual';

declare global {
  interface Window {
    jsyaml: {
      load: (input: string) => any;
      loadAll: (input: string) => any[];
    };
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'parser' | 'manual'>('parser');
  const [yamlText, setYamlText] = useState<string>(generateRandomYaml());
  const [parsedData, setParsedData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [libLoaded, setLibLoaded] = useState(false);
  const [selectedNode, setSelectedNode] = useState<NodeDetail | null>(null);

  // Load js-yaml library
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/js-yaml/4.1.0/js-yaml.min.js';
    script.async = true;
    script.onload = () => {
      setLibLoaded(true);
    };
    document.body.appendChild(script);

    return () => {
      // Don't remove to allow re-mount caching
    };
  }, []);

  // Parse YAML when text or library changes
  useEffect(() => {
    if (!libLoaded) return;

    const { data, error: parseError } = parseYaml(yamlText);
    setParsedData(data);
    setError(parseError);
  }, [yamlText, libLoaded]);

  const handleRandomGenerate = () => {
    setYamlText(generateRandomYaml());
    setSelectedNode(null);
    if (activeTab === 'manual') setActiveTab('parser');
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
      {/* Header */}
      <header className="h-14 border-b bg-slate-900 text-white flex items-center px-6 shadow-sm z-10 shrink-0 justify-between">
        <div className="flex items-center">
          <FileText className="w-5 h-5 mr-2 text-blue-400" />
          <h1 className="text-lg font-bold tracking-wide">YAML Visualizer</h1>
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 flex overflow-hidden">
        {/* LEFT: EDITOR */}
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
              Random Generate
            </button>
          </div>

          <div className="flex-1 relative bg-white overflow-hidden">
            <YamlEditor value={yamlText} onChange={setYamlText} />
          </div>

          <ErrorPanel error={error} />
        </div>

        {/* RIGHT: VIEWER */}
        <div className="flex-[2] flex flex-col min-w-[400px] bg-gray-100">
          {/* Tabs */}
          <div className="h-10 bg-white border-b flex items-center px-2 shrink-0 space-x-1">
            <button
              onClick={() => setActiveTab('parser')}
              className={`
                flex items-center px-4 py-1.5 text-sm font-medium rounded-md transition-all
                ${
                  activeTab === 'parser'
                    ? 'bg-blue-50 text-blue-600 ring-1 ring-blue-200'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }
              `}
            >
              <Layout className="w-4 h-4 mr-2" />
              Preview Structure
            </button>
            <button
              onClick={() => setActiveTab('manual')}
              className={`
                flex items-center px-4 py-1.5 text-sm font-medium rounded-md transition-all
                ${
                  activeTab === 'manual'
                    ? 'bg-blue-50 text-blue-600 ring-1 ring-blue-200'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }
              `}
            >
              <BookOpen className="w-4 h-4 mr-2" />
              YAML Manual
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 relative overflow-hidden">
            {/* Parser View */}
            {activeTab === 'parser' && (
              <div className="absolute inset-0 flex flex-row">
                {/* Tree */}
                <div className="flex-1 flex flex-col border-r border-gray-200 bg-white overflow-hidden">
                  <div className="h-8 bg-gray-50 border-b flex items-center px-4 shrink-0">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      Structure Tree
                    </span>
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

                {/* Details */}
                <div className="flex-1 flex flex-col bg-gray-50 overflow-hidden">
                  <div className="h-8 bg-gray-100 border-b flex items-center px-4 shrink-0">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      Node Details
                    </span>
                  </div>
                  <div className="flex-1 overflow-y-auto">
                    <NodeDetails selectedNode={selectedNode} />
                  </div>
                </div>
              </div>
            )}

            {/* Manual View */}
            {activeTab === 'manual' && <YamlManual isActive={true} />}
          </div>
        </div>
      </main>
    </div>
  );
}
