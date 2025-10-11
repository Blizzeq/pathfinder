"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGameStore } from "@/lib/store/useGameStore";
import { Clock, Activity, Route, Target } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const Statistics: React.FC = () => {
  const { currentResult } = useGameStore();

  const efficiency =
    currentResult && currentResult.pathLength > 0
      ? ((currentResult.pathLength / currentResult.nodesExplored) * 100).toFixed(1)
      : "0";

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Statistics</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        <AnimatePresence mode="wait">
          {!currentResult ? (
            <motion.p
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-sm text-muted-foreground"
            >
              Run an algorithm to see statistics
            </motion.p>
          ) : (
            <motion.div
              key="stats"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground">Nodes Explored</span>
          </div>
          <span className="text-sm font-bold">{currentResult.nodesExplored}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Route className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground">Path Length</span>
          </div>
          <span className="text-sm font-bold">
            {currentResult.success ? currentResult.pathLength : "N/A"}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground">Execution Time</span>
          </div>
          <span className="text-sm font-bold">
            {currentResult.executionTime.toFixed(2)}ms
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground">Efficiency</span>
          </div>
          <span className="text-sm font-bold">{efficiency}%</span>
        </div>

        <div className="pt-2 border-t">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Status</span>
            <span
              className={`text-sm font-bold ${
                currentResult.success ? "text-green-600" : "text-red-600"
              }`}
            >
              {currentResult.success ? "Path Found ✓" : "No Path Found ✗"}
            </span>
          </div>
        </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
};
