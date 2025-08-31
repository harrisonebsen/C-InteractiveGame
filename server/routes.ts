import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserProgressSchema, insertCodeSnapshotSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all lessons
  app.get("/api/lessons", async (req, res) => {
    try {
      const lessons = await storage.getLessons();
      res.json(lessons);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch lessons" });
    }
  });

  // Get specific lesson
  app.get("/api/lessons/:id", async (req, res) => {
    try {
      const lesson = await storage.getLesson(req.params.id);
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      res.json(lesson);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch lesson" });
    }
  });

  // Get user progress
  app.get("/api/progress/:userId", async (req, res) => {
    try {
      const progress = await storage.getUserProgress(req.params.userId);
      res.json(progress);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  // Update user progress
  app.post("/api/progress", async (req, res) => {
    try {
      const validatedData = insertUserProgressSchema.parse(req.body);
      validatedData.lastAccessed = new Date().toISOString();
      const progress = await storage.createOrUpdateUserProgress(validatedData);
      res.json(progress);
    } catch (error) {
      res.status(400).json({ message: "Invalid progress data" });
    }
  });

  // Save code snapshot
  app.post("/api/snapshots", async (req, res) => {
    try {
      const validatedData = insertCodeSnapshotSchema.parse(req.body);
      validatedData.timestamp = new Date().toISOString();
      const snapshot = await storage.saveCodeSnapshot(validatedData);
      res.json(snapshot);
    } catch (error) {
      res.status(400).json({ message: "Invalid snapshot data" });
    }
  });

  // Execute C# code (simplified interpretation)
  app.post("/api/execute", async (req, res) => {
    try {
      const { code, lessonId } = req.body;
      
      // Save code snapshot
      await storage.saveCodeSnapshot({
        lessonId,
        code,
        timestamp: new Date().toISOString()
      });

      // Simple validation - check for basic syntax
      if (!code.includes("public class GameEngine")) {
        return res.status(400).json({ 
          message: "Code must contain a GameEngine class",
          errors: ["Missing GameEngine class declaration"]
        });
      }

      // Extract variables and logic for game state
      const gameState = extractGameState(code);
      
      res.json({
        success: true,
        gameState,
        message: "Code executed successfully"
      });
    } catch (error) {
      res.status(500).json({ 
        message: "Code execution failed",
        errors: [error instanceof Error ? error.message : "Unknown error"]
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Simple C# code parser to extract game state
function extractGameState(code: string) {
  const gameState: any = {
    playerX: 50,
    playerY: 50,
    speed: 2,
    objects: []
  };

  // Extract variable declarations
  const intMatches = code.match(/private\s+int\s+(\w+)\s*=\s*(\d+)/g);
  if (intMatches) {
    intMatches.forEach(match => {
      const [, name, value] = match.match(/private\s+int\s+(\w+)\s*=\s*(\d+)/) || [];
      if (name && value) {
        gameState[name] = parseInt(value);
      }
    });
  }

  // Extract array declarations
  const arrayMatches = code.match(/private\s+int\[\]\s+(\w+)\s*=\s*new\s+int\[(\d+)\]/g);
  if (arrayMatches) {
    arrayMatches.forEach(match => {
      const [, name, size] = match.match(/private\s+int\[\]\s+(\w+)\s*=\s*new\s+int\[(\d+)\]/) || [];
      if (name && size) {
        gameState[name] = new Array(parseInt(size)).fill(0);
      }
    });
  }

  return gameState;
}
