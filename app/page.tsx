"use client";

import { CanvasGrid } from "@/components/Grid/CanvasGrid";
import { ControlPanel } from "@/components/ControlPanel/ControlPanel";
import { Statistics } from "@/components/Sidebar/Statistics";
import { AlgorithmInfo } from "@/components/Sidebar/AlgorithmInfo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { useKeyboardShortcuts } from "@/lib/utils/useKeyboardShortcuts";
import { motion } from "framer-motion";

export default function Home() {
  useKeyboardShortcuts();

  return (
    <main className="h-screen bg-background flex flex-col overflow-hidden relative">
      <AnimatedBackground />

      <motion.div
        className="flex-none px-4 py-3 border-b border-border/50 backdrop-blur-sm bg-background/50"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-green-600 to-emerald-600 dark:from-blue-400 dark:via-green-400 dark:to-emerald-400 bg-clip-text text-transparent drop-shadow-sm">
              Pathfinder Game
            </h1>
            <p className="text-xs text-muted-foreground font-medium">
              Interactive pathfinding visualizer
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <ThemeToggle />
          </motion.div>
        </div>
      </motion.div>

      {/* Control Panel */}
      <div className="flex-none px-4 py-2">
        <ControlPanel />
      </div>

      {/* Main Content - fills remaining space */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-5 gap-2 px-4 pb-4 overflow-hidden">
        {/* Grid - takes 4 columns */}
        <motion.div
          className="lg:col-span-4 overflow-hidden"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <CanvasGrid />
        </motion.div>

        {/* Sidebar - takes 1 column */}
        <motion.div
          className="space-y-2 overflow-y-auto"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <AlgorithmInfo />
          <Statistics />
        </motion.div>
      </div>
    </main>
  );
}
