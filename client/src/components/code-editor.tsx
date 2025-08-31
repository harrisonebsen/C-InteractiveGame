import { useEffect, useRef } from "react";
import { FileCode, Maximize2, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CodeEditorProps {
  code: string;
  onChange: (code: string) => void;
}

export default function CodeEditor({ code, onChange }: CodeEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const monacoRef = useRef<any>(null);

  useEffect(() => {
    // Load Monaco Editor
    const loadMonaco = async () => {
      // @ts-ignore - Monaco loader is loaded from CDN
      if (typeof window !== 'undefined' && window.require) {
        // @ts-ignore
        window.require.config({
          paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs' }
        });
        
        // @ts-ignore
        window.require(['vs/editor/editor.main'], () => {
          if (editorRef.current && !monacoRef.current) {
            // @ts-ignore
            monacoRef.current = window.monaco.editor.create(editorRef.current, {
              value: code || '',
              language: 'csharp',
              theme: 'vs-dark',
              automaticLayout: true,
              fontSize: 14,
              fontFamily: 'JetBrains Mono, Consolas, monospace',
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              wordWrap: 'on',
              lineNumbers: 'on',
              glyphMargin: false,
              folding: false,
              lineDecorationsWidth: 10,
              lineNumbersMinChars: 3,
            });

            // Listen for content changes
            monacoRef.current.onDidChangeModelContent(() => {
              const value = monacoRef.current.getValue();
              onChange(value);
            });
          }
        });
      } else {
        // Retry loading if require is not available yet
        setTimeout(loadMonaco, 100);
      }
    };

    loadMonaco();

    return () => {
      if (monacoRef.current) {
        monacoRef.current.dispose();
        monacoRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (monacoRef.current && monacoRef.current.getValue() !== code) {
      monacoRef.current.setValue(code);
    }
  }, [code]);

  return (
    <>
      <div className="bg-card/30 border-b border-border px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <FileCode className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">Game.cs</span>
          <div className="w-2 h-2 bg-accent rounded-full"></div>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            variant="ghost" 
            size="sm"
            className="text-muted-foreground hover:text-foreground"
            data-testid="button-editor-expand"
          >
            <Maximize2 className="w-3 h-3" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            className="text-muted-foreground hover:text-foreground"
            data-testid="button-editor-settings"
          >
            <Settings className="w-3 h-3" />
          </Button>
        </div>
      </div>
      
      <div className="flex-1 bg-background syntax-highlight monaco-editor-container">
        <div 
          ref={editorRef} 
          className="w-full h-full"
          data-testid="editor-monaco"
        />
      </div>
    </>
  );
}
