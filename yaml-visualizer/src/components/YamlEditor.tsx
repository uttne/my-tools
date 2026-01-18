import React, { useEffect, useRef } from 'react';

type CodeMirrorChangeHandler = () => void;

interface CodeMirrorInstance {
  getValue: () => string;
  setValue: (value: string) => void;
  on: (event: 'change', handler: CodeMirrorChangeHandler) => void;
}

interface CodeMirrorOptions {
  value: string;
  mode: string;
  theme: string;
  lineNumbers: boolean;
  lineWrapping: boolean;
  tabSize: number;
  indentUnit: number;
}

interface WindowWithCodeMirror extends Window {
  CodeMirror?: (el: HTMLElement, options: CodeMirrorOptions) => CodeMirrorInstance;
}

interface EditorProps {
  value: string;
  onChange: (value: string) => void;
}

export const YamlEditor: React.FC<EditorProps> = ({ value, onChange }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<CodeMirrorInstance | null>(null);

  useEffect(() => {
    // Load CodeMirror
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/codemirror.min.css';
    document.head.appendChild(link);

    const yamlLink = document.createElement('link');
    yamlLink.rel = 'stylesheet';
    yamlLink.href = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/theme/eclipse.min.css';
    document.head.appendChild(yamlLink);

    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/codemirror.min.js';
    script.onload = () => {
      const modeScript = document.createElement('script');
      modeScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/mode/yaml/yaml.min.js';
      modeScript.onload = () => {
        if (containerRef.current && !editorRef.current) {
          const codeMirrorFactory = (window as WindowWithCodeMirror).CodeMirror;
          if (!codeMirrorFactory || !containerRef.current) return;

          editorRef.current = codeMirrorFactory(containerRef.current, {
            value: value,
            mode: 'yaml',
            theme: 'eclipse',
            lineNumbers: true,
            lineWrapping: true,
            tabSize: 2,
            indentUnit: 2,
          });

          editorRef.current.on('change', () => {
            if (editorRef.current) {
              onChange(editorRef.current.getValue());
            }
          });
        }
      };
      document.head.appendChild(modeScript);
    };
    document.head.appendChild(script);

    return () => {
      link.remove();
      yamlLink.remove();
      script.remove();
    };
    // We intentionally run this only once on mount to avoid re-initializing CodeMirror.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update editor when value prop changes (external updates)
  useEffect(() => {
    if (editorRef.current && editorRef.current.getValue() !== value) {
      editorRef.current.setValue(value);
    }
  }, [value]);

  return (
    <div ref={containerRef} className="h-full w-full" />
  );
};
