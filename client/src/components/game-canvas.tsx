import { useEffect, useRef } from "react";
import { Gamepad2, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface GameCanvasProps {
  gameState: any;
}

export default function GameCanvas({ gameState }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const gameObjectRef = useRef({ x: 50, y: 50, direction: 1 });

  useEffect(() => {
    if (gameState) {
      // Update game object properties from code execution
      gameObjectRef.current = {
        x: gameState.playerX || 50,
        y: gameState.playerY || 50,
        direction: gameState.direction || 1,
      };
    }
  }, [gameState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update position based on game state
      const speed = gameState?.speed || 2;
      gameObjectRef.current.x += speed * gameObjectRef.current.direction;

      // Bounce off edges
      if (gameObjectRef.current.x > canvas.width - 32 || gameObjectRef.current.x < 0) {
        gameObjectRef.current.direction *= -1;
      }

      // Keep within bounds
      gameObjectRef.current.x = Math.max(0, Math.min(canvas.width - 32, gameObjectRef.current.x));

      // Draw game object (player)
      const gradient = ctx.createLinearGradient(
        gameObjectRef.current.x, 
        gameObjectRef.current.y,
        gameObjectRef.current.x + 32, 
        gameObjectRef.current.y + 32
      );
      gradient.addColorStop(0, '#4F8FF7');
      gradient.addColorStop(1, '#3B82F6');

      ctx.fillStyle = gradient;
      ctx.fillRect(gameObjectRef.current.x, gameObjectRef.current.y, 32, 32);
      ctx.strokeStyle = '#60A5FA';
      ctx.strokeRect(gameObjectRef.current.x, gameObjectRef.current.y, 32, 32);

      // Draw additional objects if arrays are present
      if (gameState?.particleX && gameState?.particleY) {
        gameState.particleX.forEach((x: number, i: number) => {
          const y = gameState.particleY[i] || 100 + i * 40;
          
          ctx.fillStyle = `hsl(${120 + i * 30}, 70%, 60%)`;
          ctx.fillRect(x, y, 16, 16);
        });
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [gameState]);

  return (
    <>
      <div className="bg-card/30 border-b border-border px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Gamepad2 className="w-4 h-4 text-accent" />
          <span className="text-sm font-medium">Game Preview</span>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-accent rounded-full animate-pulse"></div>
            <span className="text-xs text-accent">Live</span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs text-muted-foreground">FPS: 60</span>
          <Button 
            variant="ghost" 
            size="sm"
            className="text-muted-foreground hover:text-foreground"
            data-testid="button-canvas-expand"
          >
            <Maximize2 className="w-3 h-3" />
          </Button>
        </div>
      </div>
      
      <div className="flex-1 p-4">
        <div className="w-full h-full game-canvas relative overflow-hidden">
          <canvas
            ref={canvasRef}
            width={400}
            height={300}
            className="w-full h-full"
            style={{ imageRendering: 'pixelated' }}
            data-testid="canvas-game-renderer"
          />
          
          <div className="absolute bottom-4 left-4 right-4 bg-background/80 backdrop-blur-sm rounded-lg p-3">
            <p className="text-xs text-muted-foreground">
              <i className="fas fa-info-circle text-primary mr-1"></i>
              Try changing the <span className="text-accent font-mono">speed</span> variable to make the object move faster or slower!
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
