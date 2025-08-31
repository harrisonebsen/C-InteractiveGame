import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const lessons = pgTable("lessons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  difficulty: text("difficulty").notNull(), // 'beginner' | 'intermediate' | 'advanced'
  order: integer("order").notNull(),
  duration: integer("duration").notNull(), // in minutes
  isLocked: boolean("is_locked").notNull().default(true),
  starterCode: text("starter_code").notNull(),
  solutionCode: text("solution_code").notNull(),
  instructions: text("instructions").notNull(),
  concepts: jsonb("concepts").$type<string[]>().notNull(), // C# concepts covered
});

export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  lessonId: varchar("lesson_id").notNull().references(() => lessons.id),
  isCompleted: boolean("is_completed").notNull().default(false),
  currentCode: text("current_code"),
  lastAccessed: text("last_accessed").notNull(),
});

export const codeSnapshots = pgTable("code_snapshots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  lessonId: varchar("lesson_id").notNull().references(() => lessons.id),
  code: text("code").notNull(),
  timestamp: text("timestamp").notNull(),
});

export const insertLessonSchema = createInsertSchema(lessons).omit({
  id: true,
});

export const insertUserProgressSchema = createInsertSchema(userProgress).omit({
  id: true,
});

export const insertCodeSnapshotSchema = createInsertSchema(codeSnapshots).omit({
  id: true,
});

export type InsertLesson = z.infer<typeof insertLessonSchema>;
export type Lesson = typeof lessons.$inferSelect;

export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
export type UserProgress = typeof userProgress.$inferSelect;

export type InsertCodeSnapshot = z.infer<typeof insertCodeSnapshotSchema>;
export type CodeSnapshot = typeof codeSnapshots.$inferSelect;
