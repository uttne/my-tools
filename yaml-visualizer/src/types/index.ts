/**
 * Type Definitions for YAML Visualizer
 */

export type NodeType = 'string' | 'number' | 'boolean' | 'object' | 'array' | 'null' | 'undefined' | 'date';

export type YamlValue = unknown;

export interface NodeDetail {
  key: string;
  value: YamlValue;
  type: NodeType;
  path: string;
}

export interface ParseResult {
  data: YamlValue;
  error: string | null;
}
