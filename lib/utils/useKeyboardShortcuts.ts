import { useEffect } from "react";
import { useGameStore } from "@/lib/store/useGameStore";
import type { DrawTool } from "@/types";

export function useKeyboardShortcuts() {
  const {
    setCurrentTool,
    clearPath,
    resetGrid,
    isRunning,
  } = useGameStore();

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      
      if (isRunning) return;

      const key = e.key.toLowerCase();

      
      const toolMap: Record<string, DrawTool> = {
        "1": "start",
        "2": "end",
        "3": "waypoint",
        "4": "wall",
        "5": "weighted",
        "6": "water",
        "7": "eraser",
      };

      if (toolMap[key]) {
        e.preventDefault();
        setCurrentTool(toolMap[key]);
        return;
      }

      
      switch (key) {
        case "s":
          e.preventDefault();
          setCurrentTool("start");
          break;
        case "e":
          e.preventDefault();
          setCurrentTool("end");
          break;
        case "w":
          e.preventDefault();
          setCurrentTool("wall");
          break;
        case "r":
          if (e.ctrlKey || e.metaKey) {
            
            return;
          }
          e.preventDefault();
          resetGrid();
          break;
        case "c":
          if (e.ctrlKey || e.metaKey) {
            
            return;
          }
          e.preventDefault();
          clearPath();
          break;
        case "x":
          e.preventDefault();
          setCurrentTool("eraser");
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [setCurrentTool, clearPath, resetGrid, isRunning]);
}
