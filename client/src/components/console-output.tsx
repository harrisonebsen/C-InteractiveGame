import { Terminal, Trash2, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ConsoleMessage {
  timestamp: string;
  type: 'success' | 'error' | 'info' | 'log';
  message: string;
}

interface ConsoleOutputProps {
  output: ConsoleMessage[];
}

export default function ConsoleOutput({ output }: ConsoleOutputProps) {
  const getMessageColor = (type: string) => {
    switch (type) {
      case 'success': return 'text-accent';
      case 'error': return 'text-destructive';
      case 'info': return 'text-primary';
      default: return 'text-foreground';
    }
  };

  const getMessageIcon = (type: string) => {
    switch (type) {
      case 'success': return '✓';
      case 'error': return '✗';
      case 'info': return 'ℹ';
      default: return '•';
    }
  };

  return (
    <div className="h-40 bg-card/30 border-t border-border flex flex-col">
      <div className="bg-card/50 border-b border-border px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Terminal className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">Console Output</span>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            variant="ghost" 
            size="sm"
            className="text-muted-foreground hover:text-foreground"
            data-testid="button-console-clear"
          >
            <Trash2 className="w-3 h-3" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            className="text-muted-foreground hover:text-foreground"
            data-testid="button-console-toggle"
          >
            <ChevronDown className="w-3 h-3" />
          </Button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto sidebar-scroll p-4 console-output">
        <div className="space-y-1">
          {output.length === 0 ? (
            <div className="text-muted-foreground text-xs italic">
              Console output will appear here when you run your code...
            </div>
          ) : (
            output.map((msg, index) => (
              <div key={index} className={`text-xs ${getMessageColor(msg.type)}`}>
                <span className="text-muted-foreground">[{msg.timestamp}]</span> 
                <span className="mr-1">{getMessageIcon(msg.type)}</span>
                {msg.message}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
