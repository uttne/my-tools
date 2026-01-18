/**
 * Type Definitions for YAML Visualizer
 */

export type NodeType = 'string' | 'number' | 'boolean' | 'object' | 'array' | 'null' | 'undefined' | 'date';

export interface NodeDetail {
  key: string;
  value: any;
  type: NodeType;
  path: string;
}

export interface ParseResult {
  data: any;
  error: string | null;
}
