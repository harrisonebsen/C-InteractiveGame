export interface GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  velocity?: { x: number; y: number };
}

export interface GameState {
  objects: GameObject[];
  playerX: number;
  playerY: number;
  speed: number;
  direction?: number;
  [key: string]: any;
}

export class SimpleGameEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private animationId: number | null = null;
  private gameState: GameState = {
    objects: [],
    playerX: 50,
    playerY: 50,
    speed: 2,
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.initializeDefaultObjects();
  }

  private initializeDefaultObjects() {
    // Add default player object
    this.gameState.objects = [
      {
        x: this.gameState.playerX,
        y: this.gameState.playerY,
        width: 32,
        height: 32,
        color: '#4F8FF7',
      }
    ];
  }

  updateGameState(newState: Partial<GameState>) {
    this.gameState = { ...this.gameState, ...newState };
    
    // Update primary object position
    if (this.gameState.objects.length > 0) {
      this.gameState.objects[0].x = this.gameState.playerX;
      this.gameState.objects[0].y = this.gameState.playerY;
    }

    // Add objects for arrays if present
    if (newState.particleX && newState.particleY) {
      const particles = newState.particleX.map((x: number, i: number) => ({
        x,
        y: newState.particleY![i] || 100 + i * 40,
        width: 16,
        height: 16,
        color: `hsl(${120 + i * 30}, 70%, 60%)`,
      }));
      
      this.gameState.objects = [this.gameState.objects[0], ...particles];
    }
  }

  start() {
    if (this.animationId) {
      this.stop();
    }
    this.animate();
  }

  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  private animate = () => {
    this.update();
    this.render();
    this.animationId = requestAnimationFrame(this.animate);
  };

  private update() {
    // Update player position based on speed and direction
    const speed = this.gameState.speed || 2;
    const direction = this.gameState.direction || 1;
    
    this.gameState.playerX += speed * direction;
    
    // Bounce off edges
    if (this.gameState.playerX > (this.canvas?.width || 400) - 32 || this.gameState.playerX < 0) {
      this.gameState.direction = (this.gameState.direction || 1) * -1;
    }
    
    // Keep within bounds
    this.gameState.playerX = Math.max(0, Math.min((this.canvas?.width || 400) - 32, this.gameState.playerX));
    
    // Update objects
    if (this.gameState.objects.length > 0) {
      this.gameState.objects[0].x = this.gameState.playerX;
    }
  }

  private render() {
    if (!this.ctx || !this.canvas) return;

    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Render all game objects
    this.gameState.objects.forEach(obj => {
      this.renderObject(obj);
    });
  }

  private renderObject(obj: GameObject) {
    if (!this.ctx) return;

    // Create gradient for primary object
    if (obj.color === '#4F8FF7') {
      const gradient = this.ctx.createLinearGradient(
        obj.x, obj.y, obj.x + obj.width, obj.y + obj.height
      );
      gradient.addColorStop(0, '#4F8FF7');
      gradient.addColorStop(1, '#3B82F6');
      this.ctx.fillStyle = gradient;
    } else {
      this.ctx.fillStyle = obj.color;
    }

    this.ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
    
    // Add stroke for primary object
    if (obj.color === '#4F8FF7') {
      this.ctx.strokeStyle = '#60A5FA';
      this.ctx.strokeRect(obj.x, obj.y, obj.width, obj.height);
    }
  }

  getGameState(): GameState {
    return { ...this.gameState };
  }
}
