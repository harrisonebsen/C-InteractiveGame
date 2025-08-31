import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { CheckCircle, Circle, Lock, Clock } from "lucide-react";
import type { Lesson } from "@shared/schema";

interface LessonSidebarProps {
  lessons: Lesson[];
  selectedLessonId: string | null;
  onLessonSelect: (lesson: Lesson) => void;
}

export default function LessonSidebar({ lessons, selectedLessonId, onLessonSelect }: LessonSidebarProps) {
  const beginnerLessons = lessons.filter(l => l.difficulty === "beginner");
  const intermediateLessons = lessons.filter(l => l.difficulty === "intermediate");
  const advancedLessons = lessons.filter(l => l.difficulty === "advanced");
  
  const completedLessons = 0; // No lessons completed initially
  const totalLessons = lessons.length;
  const progressPercentage = (completedLessons / totalLessons) * 100;

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner": return "bg-primary text-primary-foreground";
      case "intermediate": return "bg-secondary/50 text-foreground hover:bg-secondary";
      case "advanced": return "bg-secondary/50 text-foreground hover:bg-secondary";
      default: return "bg-secondary/50 text-foreground";
    }
  };

  const LessonCard = ({ lesson, isFirst }: { lesson: Lesson; isFirst?: boolean }) => {
    const isSelected = lesson.id === selectedLessonId;
    const isCompleted = false; // No lessons completed initially
    const isCurrent = lesson.id === selectedLessonId;
    
    let cardClass = "rounded-lg p-4 cursor-pointer transition-colors border ";
    
    if (isCompleted) {
      cardClass += "bg-secondary/30 border-border hover:bg-secondary/50";
    } else if (isCurrent) {
      cardClass += "bg-primary/10 border-primary/30";
    } else if (lesson.isLocked) {
      cardClass += "bg-muted/10 border-border/50 hover:bg-muted/20 cursor-not-allowed opacity-60";
    } else {
      cardClass += "bg-muted/10 border-border/50 hover:bg-muted/20";
    }

    return (
      <div 
        className={cardClass}
        onClick={() => !lesson.isLocked && onLessonSelect(lesson)}
        data-testid={`card-lesson-${lesson.id}`}
      >
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-medium text-sm" data-testid={`text-lesson-title-${lesson.id}`}>
            {lesson.order}. {lesson.title}
          </h3>
          <div className="w-2 h-2 rounded-full">
            {isCompleted ? (
              <CheckCircle className="w-4 h-4 text-accent" />
            ) : isCurrent ? (
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
            ) : lesson.isLocked ? (
              <Lock className="w-3 h-3 text-muted" />
            ) : (
              <Circle className="w-3 h-3 text-muted" />
            )}
          </div>
        </div>
        <p className="text-xs text-muted-foreground mb-3" data-testid={`text-lesson-description-${lesson.id}`}>
          {lesson.description}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-xs">
            {isCompleted ? (
              <span className="text-accent">✓ Completed</span>
            ) : isCurrent ? (
              <span className="text-primary">◦ Current</span>
            ) : lesson.isLocked ? (
              <span className="text-muted-foreground">○ Locked</span>
            ) : (
              <span className="text-muted-foreground">○ Available</span>
            )}
          </span>
          <span className="text-xs text-muted-foreground flex items-center">
            <Clock className="w-3 h-3 mr-1" />
            {lesson.duration} min
          </span>
        </div>
      </div>
    );
  };

  return (
    <aside className="w-80 bg-card border-r border-border flex flex-col">
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold mb-3">Lessons</h2>
        <div className="flex space-x-2">
          <Button 
            size="sm" 
            className={getDifficultyColor("beginner")}
            data-testid="button-difficulty-beginner"
          >
            Beginner
          </Button>
          <Button 
            size="sm" 
            variant="ghost"
            className={getDifficultyColor("intermediate")}
            data-testid="button-difficulty-intermediate"
          >
            Intermediate
          </Button>
          <Button 
            size="sm" 
            variant="ghost"
            className={getDifficultyColor("advanced")}
            data-testid="button-difficulty-advanced"
          >
            Advanced
          </Button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto sidebar-scroll p-4 space-y-3">
        {beginnerLessons.map((lesson, index) => (
          <LessonCard 
            key={lesson.id} 
            lesson={lesson} 
            isFirst={index === 0}
          />
        ))}
        
        {intermediateLessons.map((lesson) => (
          <LessonCard key={lesson.id} lesson={lesson} />
        ))}
        
        {advancedLessons.map((lesson) => (
          <LessonCard key={lesson.id} lesson={lesson} />
        ))}
      </div>

      <div className="p-4 border-t border-border">
        <div className="bg-secondary/30 rounded-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Progress</span>
            <span className="text-sm text-muted-foreground" data-testid="text-progress-count">
              {completedLessons}/{totalLessons}
            </span>
          </div>
          <Progress 
            value={progressPercentage} 
            className="h-2"
            data-testid="progress-lessons"
          />
        </div>
      </div>
    </aside>
  );
}
