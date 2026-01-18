/**
 * YAML Parsing and Data Utilities
 */

import type { NodeType, ParseResult, YamlValue } from '../types';

type JsYaml = {
  load: (input: string) => unknown;
  loadAll: (input: string) => unknown[];
};

interface WindowWithYaml extends Window {
  jsyaml?: JsYaml;
}

export const getNodeType = (value: YamlValue): NodeType => {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (value instanceof Date) return 'date';
  if (Array.isArray(value)) return 'array';
  if (typeof value === 'object') return 'object';
  if (typeof value === 'boolean') return 'boolean';
  if (typeof value === 'number') return 'number';
  if (typeof value === 'string') return 'string';
  return 'undefined';
};

export const parseYaml = (yamlText: string): ParseResult => {
  try {
    if (!yamlText.trim()) {
      return { data: null, error: null };
    }

    // Use the global js-yaml library loaded from CDN
    if (typeof window !== 'undefined') {
      const withYaml = window as WindowWithYaml;
      if (withYaml.jsyaml) {
        const data = withYaml.jsyaml.load(yamlText);
        return { data, error: null };
      }
    }

    return { data: null, error: 'YAML library not loaded' };
  } catch (e) {
    if (e instanceof Error) {
      return { data: null, error: e.message };
    }
    return { data: null, error: 'Unknown parsing error' };
  }
};

export const getValuePath = (path: string, key: string): string => {
  if (path === 'root') {
    return key;
  }
  return `${path}.${key}`;
};

export const formatValue = (value: YamlValue): string => {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (typeof value === 'string') return value;
  if (typeof value === 'boolean') return value.toString();
  if (typeof value === 'number') return value.toString();
  return JSON.stringify(value, null, 2);
};
