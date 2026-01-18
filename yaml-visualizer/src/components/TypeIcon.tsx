import React from 'react';
import { 
  Code, 
  Type, 
  Hash, 
  List, 
  Box, 
  Terminal
} from 'lucide-react';
import { NodeType } from '../types';

export const TypeIcon = ({ type }: { type: NodeType }) => {
  switch (type) {
    case 'string':
      return <Type className="w-3 h-3 text-green-600" />;
    case 'number':
      return <Hash className="w-3 h-3 text-blue-600" />;
    case 'boolean':
      return <Terminal className="w-3 h-3 text-purple-600" />;
    case 'array':
      return <List className="w-3 h-3 text-orange-600" />;
    case 'object':
      return <Box className="w-3 h-3 text-indigo-600" />;
    case 'null':
      return <span className="text-[10px] font-bold text-gray-400">NULL</span>;
    default:
      return <Code className="w-3 h-3 text-gray-500" />;
  }
};
