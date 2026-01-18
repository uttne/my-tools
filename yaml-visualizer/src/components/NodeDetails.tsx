import React from 'react';
import { Copy, Check, Box } from 'lucide-react';
import type { NodeDetail } from '../types';
import { TypeIcon } from './TypeIcon';

interface NodeDetailsProps {
  selectedNode: NodeDetail | null;
}

export const NodeDetails: React.FC<NodeDetailsProps> = ({ selectedNode }) => {
  const [copied, setCopied] = React.useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!selectedNode) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-60">
        <Box className="w-12 h-12 mb-3 text-gray-300" />
        <p className="text-sm">Select an item to view details</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn p-6">
      {/* Header Info */}
      <div>
        <div className="text-xs text-gray-400 mb-1 font-mono">{selectedNode.path}</div>
        <h2 className="text-xl font-bold text-gray-800 break-all">{selectedNode.key}</h2>
        <div className="mt-2 flex items-center space-x-2">
          <span
            className={`
            inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border
            ${selectedNode.type === 'string' ? 'bg-green-50 text-green-700 border-green-200' : ''}
            ${selectedNode.type === 'number' ? 'bg-blue-50 text-blue-700 border-blue-200' : ''}
            ${selectedNode.type === 'boolean' ? 'bg-purple-50 text-purple-700 border-purple-200' : ''}
            ${selectedNode.type === 'object' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : ''}
            ${selectedNode.type === 'array' ? 'bg-orange-50 text-orange-700 border-orange-200' : ''}
            ${selectedNode.type === 'null' ? 'bg-gray-100 text-gray-600 border-gray-200' : ''}
          `}
          >
            <TypeIcon type={selectedNode.type} />
            <span className="ml-1 capitalize">{selectedNode.type}</span>
          </span>
        </div>
      </div>

      {/* Value Display */}
      <div className="bg-white rounded border shadow-sm p-4">
        <div className="flex justify-between items-center mb-2 pb-2 border-b border-dashed">
          <span className="text-xs font-bold text-gray-400 uppercase">Value</span>
          {(selectedNode.type === 'string' || selectedNode.type === 'number') && (
            <button
              onClick={() => copyToClipboard(String(selectedNode.value))}
              className="text-gray-400 hover:text-blue-500 transition-colors"
              title="Copy Value"
            >
              {copied ? (
                <Check className="w-3 h-3 text-green-500" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
            </button>
          )}
        </div>

        {selectedNode.type === 'string' && (
          <pre className="font-mono text-sm text-gray-700 whitespace-pre-wrap break-all bg-gray-50 p-3 rounded border border-gray-100">
            {typeof selectedNode.value === 'string' ? selectedNode.value : String(selectedNode.value ?? '')}
          </pre>
        )}
        {(selectedNode.type === 'number' || selectedNode.type === 'boolean') && (
          <div className="font-mono text-lg text-gray-800">{String(selectedNode.value)}</div>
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
  );
};
