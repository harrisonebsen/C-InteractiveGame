import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { interpreter } from "@/lib/csharp-interpreter";
import type { GameState } from "@/lib/game-engine";

interface ConsoleMessage {
  timestamp: string;
  type: 'success' | 'error' | 'info' | 'log';
  message: string;
}

interface ExecutionResult {
  success: boolean;
  gameState?: GameState;
  message: string;
  errors?: string[];
}

export function useCodeExecution() {
  const [gameState, setGameState] = useState<GameState>({
    objects: [],
    playerX: 50,
    playerY: 50,
    speed: 2,
  });
  
  const [consoleOutput, setConsoleOutput] = useState<ConsoleMessage[]>([
    {
      timestamp: new Date().toLocaleTimeString(),
      type: 'info',
      message: 'Console ready. Run your code to see output here.'
    }
  ]);

  const executionMutation = useMutation({
    mutationFn: async ({ code, lessonId }: { code: string; lessonId: string }) => {
      const response = await apiRequest("POST", "/api/execute", { code, lessonId });
      return response.json() as Promise<ExecutionResult>;
    },
    onSuccess: (result) => {
      const timestamp = new Date().toLocaleTimeString();
      
      if (result.success && result.gameState) {
        const updatedGameState = {
          ...result.gameState,
          objects: result.gameState.objects || [],
        };
        setGameState(updatedGameState);
        addConsoleMessage({
          timestamp,
          type: 'success',
          message: 'Code compiled and executed successfully'
        });
        
        // Add game state info
        addConsoleMessage({
          timestamp,
          type: 'info',
          message: `Player position: X=${result.gameState.playerX}, Y=${result.gameState.playerY}`
        });
        
        if (result.gameState.speed) {
          addConsoleMessage({
            timestamp,
            type: 'log',
            message: `Movement speed: ${result.gameState.speed}`
          });
        }
      } else {
        addConsoleMessage({
          timestamp,
          type: 'error',
          message: result.message || 'Code execution failed'
        });
        
        if (result.errors) {
          result.errors.forEach(error => {
            addConsoleMessage({
              timestamp,
              type: 'error',
              message: error
            });
          });
        }
      }
    },
    onError: (error) => {
      const timestamp = new Date().toLocaleTimeString();
      addConsoleMessage({
        timestamp,
        type: 'error',
        message: `Network error: ${error.message}`
      });
    }
  });

  const addConsoleMessage = (message: ConsoleMessage) => {
    setConsoleOutput(prev => [...prev.slice(-19), message]); // Keep last 20 messages
  };

  const executeCode = async (code: string, lessonId: string) => {
    try {
      const timestamp = new Date().toLocaleTimeString();
      
      // Clear previous execution messages
      addConsoleMessage({
        timestamp,
        type: 'info',
        message: 'Compiling C# code...'
      });
      // First, validate syntax locally
      const errors = interpreter.validateSyntax(code);
      
      if (errors.length > 0) {
        addConsoleMessage({
          timestamp,
          type: 'error',
          message: 'Syntax errors found:'
        });
        
        errors.forEach(error => {
          addConsoleMessage({
            timestamp,
            type: 'error',
            message: error
          });
        });
        return;
      }

      // Try local interpretation for immediate feedback
      try {
        const localGameState = interpreter.interpret(code);
        const updatedLocalState = {
          ...localGameState,
          objects: localGameState.objects || [],
        };
        setGameState(updatedLocalState);
        
        addConsoleMessage({
          timestamp,
          type: 'info',
          message: 'Local interpretation successful, running on server...'
        });
      } catch (localError) {
        console.warn('Local interpretation failed:', localError);
        addConsoleMessage({
          timestamp,
          type: 'error',
          message: `Local interpretation error: ${localError instanceof Error ? localError.message : 'Unknown error'}`
        });
      }

      // Execute on server
      await executionMutation.mutateAsync({ code, lessonId });
      
    } catch (error) {
      const timestamp = new Date().toLocaleTimeString();
      addConsoleMessage({
        timestamp,
        type: 'error',
        message: `Execution error: ${error instanceof Error ? error.message : 'Unknown error'}`
      });
    }
  };

  const clearConsole = () => {
    setConsoleOutput([{
      timestamp: new Date().toLocaleTimeString(),
      type: 'info',
      message: 'Console cleared.'
    }]);
  };

  return {
    executeCode,
    gameState,
    consoleOutput,
    isExecuting: executionMutation.isPending,
    clearConsole,
  };
}
