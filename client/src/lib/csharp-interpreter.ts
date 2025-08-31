// Simple C# to JavaScript interpreter for educational purposes
export interface GameState {
  objects: any[];
  playerX: number;
  playerY: number;
  speed: number;
  direction?: number;
  [key: string]: any;
}

export class CSharpInterpreter {
  private variables: Map<string, any> = new Map();
  private arrays: Map<string, any[]> = new Map();

  interpret(code: string): GameState {
    const gameState: GameState = {
      objects: [],
      playerX: 50,
      playerY: 50,
      speed: 2,
    };

    try {
      // Extract variable declarations
      this.extractVariables(code, gameState);
      
      // Extract array declarations
      this.extractArrays(code, gameState);
      
      // Simulate Update method execution
      this.simulateUpdate(code, gameState);
      
    } catch (error) {
      console.error('Interpretation error:', error);
      throw new Error(`Code interpretation failed: ${error}`);
    }

    return gameState;
  }

  private extractVariables(code: string, gameState: GameState) {
    // Extract int variable declarations
    const intPattern = /private\s+int\s+(\w+)\s*=\s*(-?\d+)/g;
    let match;
    
    while ((match = intPattern.exec(code)) !== null) {
      const [, name, value] = match;
      gameState[name] = parseInt(value);
      this.variables.set(name, parseInt(value));
    }

    // Extract double/float variables
    const floatPattern = /private\s+(?:double|float)\s+(\w+)\s*=\s*(-?\d+\.?\d*)/g;
    while ((match = floatPattern.exec(code)) !== null) {
      const [, name, value] = match;
      gameState[name] = parseFloat(value);
      this.variables.set(name, parseFloat(value));
    }
  }

  private extractArrays(code: string, gameState: GameState) {
    // Extract array declarations
    const arrayPattern = /private\s+int\[\]\s+(\w+)\s*=\s*new\s+int\[(\d+)\]/g;
    let match;

    while ((match = arrayPattern.exec(code)) !== null) {
      const [, name, size] = match;
      const arraySize = parseInt(size);
      const newArray = new Array(arraySize).fill(0);
      
      gameState[name] = newArray;
      this.arrays.set(name, newArray);
    }
  }

  private simulateUpdate(code: string, gameState: GameState) {
    // Simple simulation of Update method logic
    
    // Look for arithmetic operations in Update method
    const updateMethodMatch = code.match(/public\s+void\s+Update\s*\(\s*\)\s*{([^}]*)}/);
    if (!updateMethodMatch) return;

    const updateBody = updateMethodMatch[1];

    // Simulate basic movement operations
    if (updateBody.includes('playerX += speed')) {
      // Basic rightward movement
      gameState.direction = 1;
    }

    if (updateBody.includes('direction *= -1') || updateBody.includes('direction = -direction')) {
      // Bouncing behavior
      gameState.direction = gameState.direction || 1;
    }

    // Simulate loop operations on arrays
    const forLoopMatch = updateBody.match(/for\s*\(\s*int\s+(\w+)\s*=\s*0\s*;\s*\1\s*<\s*(\w+)\.Length\s*;\s*\1\+\+\s*\)\s*{([^}]*)}/);
    if (forLoopMatch) {
      const [, iterator, arrayName, loopBody] = forLoopMatch;
      const array = this.arrays.get(arrayName);
      
      if (array) {
        // Simulate loop execution for arrays
        for (let i = 0; i < array.length; i++) {
          if (loopBody.includes(`${arrayName}[${iterator}] +=`)) {
            array[i] += i + 1; // Simple increment pattern
          }
          
          if (loopBody.includes('> 400')) {
            if (array[i] > 400) {
              array[i] = 0;
            }
          }
        }
        gameState[arrayName] = array;
      }
    }
  }

  validateSyntax(code: string): string[] {
    const errors: string[] = [];

    // Check for required class declaration
    if (!code.includes('public class GameEngine')) {
      errors.push('Missing GameEngine class declaration');
    }

    // Check for required Update method
    if (!code.includes('public void Update()')) {
      errors.push('Missing Update() method');
    }

    // Check for basic syntax issues
    const openBraces = (code.match(/{/g) || []).length;
    const closeBraces = (code.match(/}/g) || []).length;
    
    if (openBraces !== closeBraces) {
      errors.push('Mismatched braces - check your { and } brackets');
    }

    // Check for semicolons on statements
    const lines = code.split('\n');
    lines.forEach((line, index) => {
      const trimmed = line.trim();
      if (trimmed && 
          !trimmed.startsWith('//') && 
          !trimmed.startsWith('/*') && 
          !trimmed.includes('{') && 
          !trimmed.includes('}') && 
          !trimmed.includes('using') &&
          !trimmed.includes('public class') &&
          !trimmed.includes('public void') &&
          !trimmed.includes('private') &&
          !trimmed.includes('if') &&
          !trimmed.includes('for') &&
          !trimmed.includes('while') &&
          trimmed.length > 0 &&
          !trimmed.endsWith(';')) {
        errors.push(`Line ${index + 1}: Missing semicolon`);
      }
    });

    return errors;
  }
}

export const interpreter = new CSharpInterpreter();
