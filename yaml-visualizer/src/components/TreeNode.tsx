import React, { useState } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';
import type { NodeDetail } from '../types';
import { getNodeType, getValuePath } from '../utils/yamlParser';
import { TypeIcon } from './TypeIcon';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isArray = (value: unknown): value is unknown[] => Array.isArray(value);

interface TreeNodeProps {
  data: unknown;
  name: string;
  path: string;
  onSelect: (detail: NodeDetail) => void;
  selectedPath: string | null;
  depth?: number;
}

export const TreeNode: React.FC<TreeNodeProps> = ({
  data,
  name,
  path,
  onSelect,
  selectedPath,
  depth = 0,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const type = getNodeType(data);
  const isExpandable = type === 'object' || type === 'array';
  const isSelected = selectedPath === path;
  const displayKey = type === 'array' ? `[${name}]` : name;

  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect({ key: name, value: data, type, path });
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
    onSelect({ key: name, value: data, type, path });
  };

  return (
    <div>
      <div
        onClick={isExpandable ? handleToggle : handleSelect}
        className={`
          flex items-center py-1 px-2 cursor-pointer hover:bg-blue-50 transition-colors rounded-sm
          ${isSelected ? 'bg-blue-100 ring-1 ring-blue-300' : ''}
        `}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        <span className="mr-1 text-gray-400 w-4 flex justify-center shrink-0">
          {isExpandable && (
            isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />
          )}
        </span>

        <span className="mr-2 opacity-70 shrink-0">
          <TypeIcon type={type} />
        </span>

        <span className="font-medium text-sm text-gray-700 mr-2 truncate">
          {displayKey}
        </span>

        {!isExpandable && (
          <span className="text-xs text-gray-500 truncate max-w-[150px]">
             : {type === 'string' ? `"${String(data)}"` : String(data)}
          </span>
        )}
      </div>

      {isExpandable && isExpanded && (
        <div>
          {type === 'object' &&
            isRecord(data) &&
            Object.entries(data).map(([key, value]) => (
              <TreeNode
                key={key}
                name={key}
                data={value}
                path={getValuePath(path, key)}
                onSelect={onSelect}
                selectedPath={selectedPath}
                depth={depth + 1}
              />
            ))}
          {type === 'array' &&
            isArray(data) &&
            data.map((item, index) => (
              <TreeNode
                key={index}
                name={`${index}`}
                data={item}
                path={getValuePath(path, String(index))}
                onSelect={onSelect}
                selectedPath={selectedPath}
                depth={depth + 1}
              />
            ))}
        </div>
      )}
    </div>
  );
};
