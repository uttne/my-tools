import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    CodeMirror: any;
  }
}

interface EditorProps {
  value: string;
  onChange: (value: string) => void;
}

export const YamlEditor: React.FC<EditorProps> = ({ value, onChange }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<any>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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
          editorRef.current = (window as any).CodeMirror(containerRef.current, {
            value: value,
            mode: 'yaml',
            theme: 'eclipse',
            lineNumbers: true,
            lineWrapping: true,
            tabSize: 2,
            indentUnit: 2,
          });

          editorRef.current.on('change', () => {
            onChange(editorRef.current.getValue());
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
  }, []);

  // Update editor when value prop changes (external updates)
  useEffect(() => {
    if (editorRef.current && editorRef.current.getValue() !== value) {
      editorRef.current.setValue(value);
    }
  }, [value]);

  return (
    <>
      <div ref={containerRef} className="h-full w-full" />
      <textarea ref={textareaRef} defaultValue={value} className="opacity-0 hidden" />
    </>
  );
};
