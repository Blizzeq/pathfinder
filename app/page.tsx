"use client";

import { useEffect } from "react";
import { CanvasGrid } from "@/components/Grid/CanvasGrid";
import { ControlPanel } from "@/components/ControlPanel/ControlPanel";
import { Statistics } from "@/components/Sidebar/Statistics";
import { AlgorithmInfo } from "@/components/Sidebar/AlgorithmInfo";
import { Moon, Sun, Keyboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useKeyboardShortcuts } from "@/lib/utils/useKeyboardShortcuts";

export default function Home() {
  useKeyboardShortcuts();

  useEffect(() => {
    // Add dark mode class to html element by default
    document.documentElement.classList.add("dark");
  }, []);

  const toggleTheme = () => {
    document.documentElement.classList.toggle("dark");
  };

  return (
    <main className="h-screen bg-background flex flex-col overflow-hidden">
      <div className="flex-none px-4 py-3 border-b border-border">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
              Pathfinder Game
            </h1>
            <p className="text-xs text-muted-foreground">
              Interactive pathfinding visualizer
            </p>
          </div>

          <Button variant="outline" size="icon" onClick={toggleTheme}>
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>
        </div>
      </div>

      {/* Control Panel */}
      <div className="flex-none px-4 py-2">
        <ControlPanel />
      </div>

      {/* Main Content - fills remaining space */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-5 gap-2 px-4 pb-4 overflow-hidden">
        {/* Grid - takes 4 columns */}
        <div className="lg:col-span-4 overflow-hidden">
          <CanvasGrid />
        </div>

        {/* Sidebar - takes 1 column */}
        <div className="space-y-2 overflow-y-auto">
          <AlgorithmInfo />
          <Statistics />
        </div>
      </div>
    </main>
  );
}
