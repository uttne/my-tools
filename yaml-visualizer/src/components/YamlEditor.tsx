import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';

type CodeMirrorChangeHandler = (instance: CodeMirrorInstance) => void;

interface CodeMirrorInstance {
  getValue: () => string;
  setValue: (value: string) => void;
  on: (event: 'change', handler: CodeMirrorChangeHandler) => void;
  toTextArea: () => void;
}

interface CodeMirrorOptions {
  mode: string;
  theme: string;
  lineNumbers: boolean;
  tabSize: number;
  lineWrapping: boolean;
  viewportMargin: number;
}

interface CodeMirrorNamespace {
  fromTextArea: (el: HTMLTextAreaElement, options: CodeMirrorOptions) => CodeMirrorInstance;
}

interface WindowWithCodeMirror extends Window {
  CodeMirror?: CodeMirrorNamespace;
}

interface EditorProps {
  value: string;
  onChange: (value: string) => void;
}

export const YamlEditor: React.FC<EditorProps> = ({ value, onChange }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const editorRef = useRef<CodeMirrorInstance | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadResource = (tag: 'script' | 'link', attrs: Record<string, string>) => {
      return new Promise<void>((resolve, reject) => {
        if (tag === 'script') {
          if (document.querySelector(`script[src="${attrs.src}"]`)) {
            resolve();
            return;
          }
          const script = document.createElement('script');
          Object.entries(attrs).forEach(([k, v]) => script.setAttribute(k, v));
          script.onload = () => resolve();
          script.onerror = () => reject(new Error(`Failed to load ${attrs.src}`));
          document.body.appendChild(script);
        } else {
          if (document.querySelector(`link[href="${attrs.href}"]`)) {
            resolve();
            return;
          }
          const link = document.createElement('link');
          Object.entries(attrs).forEach(([k, v]) => link.setAttribute(k, v));
          link.onload = () => resolve();
          link.onerror = () => reject(new Error(`Failed to load ${attrs.href}`));
          document.head.appendChild(link);
        }
      });
    };

    const initCodeMirror = async () => {
      try {
        await loadResource('link', {
          rel: 'stylesheet',
          href: 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/codemirror.min.css',
        });
        await loadResource('script', {
          src: 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/codemirror.min.js',
        });
        await loadResource('script', {
          src: 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/mode/yaml/yaml.min.js',
        });

        setIsLoaded(true);

        const cmNamespace = (window as WindowWithCodeMirror).CodeMirror;
        if (!textareaRef.current || !cmNamespace) return;

        const cm = cmNamespace.fromTextArea(textareaRef.current, {
          mode: 'yaml',
          theme: 'default',
          lineNumbers: true,
          tabSize: 2,
          lineWrapping: true,
          viewportMargin: Infinity,
        });

        cm.on('change', (instance: CodeMirrorInstance) => {
          const nextVal = instance.getValue();
          if (nextVal !== value) {
            onChange(nextVal);
          }
        });

        cm.setValue(value);
        editorRef.current = cm;
      } catch (err) {
        // Fallback: do nothing if CodeMirror fails to load
        console.error('Failed to load CodeMirror:', err);
      }
    };

    void initCodeMirror();

    return () => {
      if (editorRef.current) {
        editorRef.current.toTextArea();
        editorRef.current = null;
      }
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
    <div className="relative w-full h-full text-sm border-0">
      <style>{`
        .CodeMirror {
          height: 100% !important;
          font-family: 'Menlo', 'Monaco', 'Consolas', 'Courier New', monospace;
          font-size: 13px;
          line-height: 1.5;
          background-color: #ffffff;
        }
        .CodeMirror-gutters {
          background-color: #f8fafc;
          border-right: 1px solid #e2e8f0;
        }
        .CodeMirror-linenumber {
          color: #94a3b8;
        }
      `}</style>

      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-50 text-gray-400 z-10">
          <RefreshCw className="w-5 h-5 animate-spin mr-2" />
          Loading Editor...
        </div>
      )}

      <textarea ref={textareaRef} defaultValue={value} className="opacity-0" />
    </div>
  );
};
