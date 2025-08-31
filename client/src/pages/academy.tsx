import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Save, Lightbulb, RotateCcw, User } from "lucide-react";
import LessonSidebar from "@/components/lesson-sidebar";
import CodeEditor from "@/components/code-editor";
import GameCanvas from "@/components/game-canvas";
import ConsoleOutput from "@/components/console-output";
import { useCodeExecution } from "@/hooks/use-code-execution";
import type { Lesson } from "@shared/schema";

export default function Academy() {
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [code, setCode] = useState("");

  const { data: lessons, isLoading } = useQuery<Lesson[]>({
    queryKey: ["/api/lessons"],
  });

  const { data: selectedLesson } = useQuery<Lesson>({
    queryKey: ["/api/lessons", selectedLessonId],
    enabled: !!selectedLessonId,
  });

  const { executeCode, gameState, consoleOutput, isExecuting } = useCodeExecution();

  const handleRunCode = async () => {
    if (selectedLessonId && code) {
      await executeCode(code, selectedLessonId);
    }
  };

  const handleLessonSelect = (lesson: Lesson) => {
    setSelectedLessonId(lesson.id);
    setCode(lesson.starterCode);
  };

  const handleReset = () => {
    if (selectedLesson) {
      setCode(selectedLesson.starterCode);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 bg-primary rounded-lg animate-pulse mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading C# Game Academy...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <i className="fas fa-code text-primary-foreground text-sm"></i>
            </div>
            <div>
              <h1 className="text-lg font-semibold">C# Game Academy</h1>
              <p className="text-xs text-muted-foreground">Learn C# by building games</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Button 
              onClick={handleRunCode}
              disabled={!code || isExecuting}
              className="bg-secondary hover:bg-secondary/80"
              data-testid="button-run-code"
            >
              <Play className="w-4 h-4 mr-2 text-accent" />
              Run Code
            </Button>
            <Button 
              variant="ghost" 
              size="sm"
              className="bg-muted/20 hover:bg-muted/30"
              data-testid="button-save"
            >
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
            <div className="w-8 h-8 bg-muted/30 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-muted-foreground" />
            </div>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-73px)]">
        {/* Sidebar */}
        <LessonSidebar 
          lessons={lessons || []} 
          selectedLessonId={selectedLessonId}
          onLessonSelect={handleLessonSelect}
          data-testid="sidebar-lessons"
        />

        {/* Main Content */}
        <main className="flex-1 flex flex-col">
          {selectedLesson ? (
            <>
              {/* Lesson Header */}
              <div className="bg-card/50 border-b border-border p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold mb-1" data-testid="text-lesson-title">
                      {selectedLesson.title}
                    </h2>
                    <p className="text-sm text-muted-foreground" data-testid="text-lesson-description">
                      {selectedLesson.description}
                    </p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="bg-muted/20 hover:bg-muted/30"
                      data-testid="button-hint"
                    >
                      <Lightbulb className="w-4 h-4 mr-2 text-accent" />
                      Hint
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={handleReset}
                      className="bg-muted/20 hover:bg-muted/30"
                      data-testid="button-reset"
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Reset
                    </Button>
                  </div>
                </div>
              </div>

              {/* Split View: Editor and Preview */}
              <div className="flex-1 flex">
                {/* Code Editor */}
                <div className="flex-1 flex flex-col border-r border-border">
                  <CodeEditor 
                    code={code}
                    onChange={setCode}
                    data-testid="editor-code"
                  />
                </div>

                {/* Game Preview */}
                <div className="w-1/2 flex flex-col bg-card/20">
                  <GameCanvas 
                    gameState={gameState}
                    data-testid="canvas-game"
                  />
                </div>
              </div>

              {/* Console Output */}
              <ConsoleOutput 
                output={consoleOutput}
                data-testid="console-output"
              />
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <Card className="p-8 text-center max-w-md">
                <div className="w-16 h-16 bg-primary/20 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <i className="fas fa-graduation-cap text-primary text-2xl"></i>
                </div>
                <h3 className="text-lg font-semibold mb-2">Welcome to C# Game Academy</h3>
                <p className="text-muted-foreground mb-4">
                  Select a lesson from the sidebar to start learning C# through interactive game development.
                </p>
                <p className="text-sm text-muted-foreground">
                  Build games, learn programming concepts, and see your code come to life in real-time!
                </p>
              </Card>
            </div>
          )}
        </main>
      </div>

      {/* Mobile overlay */}
      <div className="fixed inset-0 bg-background/90 backdrop-blur-sm lg:hidden flex items-center justify-center z-50">
        <div className="text-center p-6">
          <i className="fas fa-mobile-alt text-4xl text-muted-foreground mb-4"></i>
          <h3 className="text-lg font-semibold mb-2">Desktop Required</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            C# Game Academy works best on desktop devices. Please switch to a larger screen for the full coding experience.
          </p>
        </div>
      </div>
    </div>
  );
}
