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
  const [isExpanded, setIsExpanded] = useState(depth < 2);
  const type = getNodeType(data);
  const isLeaf = type !== 'object' && type !== 'array';
  const isSelected = selectedPath === path;

  const handleClick = () => {
    onSelect({
      key: name,
      value: data,
      type,
      path,
    });
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  return (
    <div>
      <div
        onClick={handleClick}
        className={`
          flex items-center py-1 px-2 rounded cursor-pointer transition-colors
          ${isSelected ? 'bg-blue-100 text-blue-900' : 'hover:bg-gray-100'}
        `}
      >
        {!isLeaf && (
          <button onClick={handleToggle} className="p-0 mr-1">
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-500" />
            )}
          </button>
        )}
        {isLeaf && <div className="w-4" />}

        <TypeIcon type={type} />
        <span className="ml-2 text-sm font-medium break-all">{name}</span>
        {isLeaf && (
          <span className="ml-2 text-xs text-gray-500 flex-1 truncate">
            {type === 'string' ? `"${data}"` : String(data)}
          </span>
        )}
      </div>

      {!isLeaf && isExpanded && (
        <div className="ml-2 border-l border-gray-200">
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
                name={`[${index}]`}
                data={item}
                path={`${path}[${index}]`}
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
