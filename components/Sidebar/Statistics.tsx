"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGameStore } from "@/lib/store/useGameStore";
import { Clock, Activity, Route, Target } from "lucide-react";

export const Statistics: React.FC = () => {
  const { currentResult } = useGameStore();

  if (!currentResult) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Run an algorithm to see statistics
          </p>
        </CardContent>
      </Card>
    );
  }

  const efficiency =
    currentResult.pathLength > 0
      ? ((currentResult.pathLength / currentResult.nodesExplored) * 100).toFixed(1)
      : "0";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Statistics</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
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
      </CardContent>
    </Card>
  );
};
