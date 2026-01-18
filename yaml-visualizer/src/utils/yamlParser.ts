/**
 * YAML Parsing and Data Utilities
 */

export const getNodeType = (value: any): 'string' | 'number' | 'boolean' | 'object' | 'array' | 'null' | 'undefined' | 'date' => {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (value instanceof Date) return 'date';
  if (Array.isArray(value)) return 'array';
  return typeof value as any;
};

export const parseYaml = (yamlText: string): { data: any; error: string | null } => {
  try {
    if (!yamlText.trim()) {
      return { data: null, error: null };
    }

    // Use the global js-yaml library loaded from CDN
    if (typeof window !== 'undefined' && (window as any).jsyaml) {
      const data = (window as any).jsyaml.load(yamlText);
      return { data, error: null };
    }

    return { data: null, error: 'YAML library not loaded' };
  } catch (e: any) {
    return { data: null, error: e.message || 'Unknown parsing error' };
  }
};

export const getValuePath = (path: string, key: string): string => {
  if (path === 'root') {
    return key;
  }
  return `${path}.${key}`;
};

export const formatValue = (value: any): string => {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (typeof value === 'string') return value;
  if (typeof value === 'boolean') return value.toString();
  if (typeof value === 'number') return value.toString();
  return JSON.stringify(value, null, 2);
};
