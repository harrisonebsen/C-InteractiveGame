import { type Lesson, type InsertLesson, type UserProgress, type InsertUserProgress, type CodeSnapshot, type InsertCodeSnapshot } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Lessons
  getLessons(): Promise<Lesson[]>;
  getLesson(id: string): Promise<Lesson | undefined>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  
  // User Progress
  getUserProgress(userId: string): Promise<UserProgress[]>;
  getUserProgressForLesson(userId: string, lessonId: string): Promise<UserProgress | undefined>;
  createOrUpdateUserProgress(progress: InsertUserProgress): Promise<UserProgress>;
  
  // Code Snapshots
  saveCodeSnapshot(snapshot: InsertCodeSnapshot): Promise<CodeSnapshot>;
  getCodeSnapshots(lessonId: string): Promise<CodeSnapshot[]>;
}

export class MemStorage implements IStorage {
  private lessons: Map<string, Lesson>;
  private userProgress: Map<string, UserProgress>;
  private codeSnapshots: Map<string, CodeSnapshot>;

  constructor() {
    this.lessons = new Map();
    this.userProgress = new Map();
    this.codeSnapshots = new Map();
    this.initializeDefaultLessons();
  }

  private initializeDefaultLessons() {
    const defaultLessons: InsertLesson[] = [
      {
        title: "Hello World Game",
        description: "Create your first moving object and learn basic C# syntax",
        difficulty: "beginner",
        order: 1,
        duration: 15,
        isLocked: false,
        starterCode: `using System;
using System.Drawing;

public class GameEngine
{
    // TODO: Add your first game object here
    
    public void Update()
    {
        // TODO: Make something happen in your game!
    }
}`,
        solutionCode: `using System;
using System.Drawing;

public class GameEngine
{
    private int playerX = 50;
    private int playerY = 50;
    
    public void Update()
    {
        // Move the player to the right
        playerX += 1;
        
        // Reset position when reaching edge
        if (playerX > 400)
        {
            playerX = -20;
        }
    }
}`,
        instructions: "Welcome to C# Game Development! Your goal is to create a simple moving object. Declare variables for position and make the object move across the screen.",
        concepts: ["variables", "basic syntax", "methods"] as string[]
      },
      {
        title: "Variables & Movement",
        description: "Learn variables and make objects move around the screen",
        difficulty: "beginner",
        order: 2,
        duration: 20,
        isLocked: false,
        starterCode: `using System;
using System.Drawing;

public class GameEngine
{
    // Declare variables for our game object
    private int playerX = 50;
    private int playerY = 50;
    private int speed = 2;
    
    public void Update()
    {
        // Move the player to the right
        playerX += speed;
        
        // Reset position when reaching edge
        if (playerX > 400)
        {
            playerX = -20;
        }
    }
}`,
        solutionCode: `using System;
using System.Drawing;

public class GameEngine
{
    private int playerX = 50;
    private int playerY = 50;
    private int speed = 3;
    private int direction = 1;
    
    public void Update()
    {
        // Move the player
        playerX += speed * direction;
        
        // Bounce off edges
        if (playerX > 400 || playerX < 0)
        {
            direction *= -1;
        }
    }
}`,
        instructions: "Experiment with different variable types and values. Try changing the speed, adding vertical movement, or making the object bounce off walls.",
        concepts: ["int variables", "arithmetic operators", "assignment"] as string[]
      },
      {
        title: "Loops & Animation",
        description: "Use loops to create smooth animations and repetitive actions",
        difficulty: "beginner",
        order: 3,
        duration: 25,
        isLocked: true,
        starterCode: `using System;
using System.Drawing;

public class GameEngine
{
    private int[] particleX = new int[5];
    private int[] particleY = new int[5];
    
    public void Update()
    {
        // TODO: Use a loop to update all particles
    }
}`,
        solutionCode: `using System;
using System.Drawing;

public class GameEngine
{
    private int[] particleX = new int[5];
    private int[] particleY = new int[5];
    
    public void Update()
    {
        for (int i = 0; i < particleX.Length; i++)
        {
            particleX[i] += i + 1;
            if (particleX[i] > 400)
            {
                particleX[i] = 0;
            }
        }
    }
}`,
        instructions: "Learn how to use for loops to handle multiple game objects efficiently.",
        concepts: ["for loops", "arrays", "iteration"] as string[]
      }
    ];

    defaultLessons.forEach(lesson => {
      const id = randomUUID();
      const fullLesson: Lesson = { ...lesson, id, isLocked: lesson.isLocked ?? true };
      this.lessons.set(id, fullLesson);
    });
  }

  async getLessons(): Promise<Lesson[]> {
    return Array.from(this.lessons.values()).sort((a, b) => a.order - b.order);
  }

  async getLesson(id: string): Promise<Lesson | undefined> {
    return this.lessons.get(id);
  }

  async createLesson(insertLesson: InsertLesson): Promise<Lesson> {
    const id = randomUUID();
    const lesson: Lesson = { ...insertLesson, id, isLocked: insertLesson.isLocked ?? true };
    this.lessons.set(id, lesson);
    return lesson;
  }

  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return Array.from(this.userProgress.values()).filter(
      progress => progress.userId === userId
    );
  }

  async getUserProgressForLesson(userId: string, lessonId: string): Promise<UserProgress | undefined> {
    return Array.from(this.userProgress.values()).find(
      progress => progress.userId === userId && progress.lessonId === lessonId
    );
  }

  async createOrUpdateUserProgress(insertProgress: InsertUserProgress): Promise<UserProgress> {
    const existing = Array.from(this.userProgress.values()).find(
      progress => progress.userId === insertProgress.userId && progress.lessonId === insertProgress.lessonId
    );

    if (existing) {
      const updated: UserProgress = { ...existing, ...insertProgress };
      this.userProgress.set(existing.id, updated);
      return updated;
    } else {
      const id = randomUUID();
      const progress: UserProgress = { 
        ...insertProgress, 
        id, 
        isCompleted: insertProgress.isCompleted ?? false,
        currentCode: insertProgress.currentCode ?? null
      };
      this.userProgress.set(id, progress);
      return progress;
    }
  }

  async saveCodeSnapshot(insertSnapshot: InsertCodeSnapshot): Promise<CodeSnapshot> {
    const id = randomUUID();
    const snapshot: CodeSnapshot = { ...insertSnapshot, id };
    this.codeSnapshots.set(id, snapshot);
    return snapshot;
  }

  async getCodeSnapshots(lessonId: string): Promise<CodeSnapshot[]> {
    return Array.from(this.codeSnapshots.values())
      .filter(snapshot => snapshot.lessonId === lessonId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }
}

export const storage = new MemStorage();
