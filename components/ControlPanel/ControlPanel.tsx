"use client";

import React, { useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent } from "@/components/ui/card";
import { useGameStore } from "@/lib/store/useGameStore";
import { runAlgorithm } from "@/lib/algorithms";
import { Play, RotateCcw, Trash2, Shuffle, Grid3x3, Square } from "lucide-react";
import type { Algorithm, DrawTool, Heuristic, MazeAlgorithm } from "@/types";
import { ALGORITHM_INFO } from "@/lib/utils/constants";
import { generateMaze } from "@/lib/maze";

// Key algorithms only - those that differ significantly
const KEY_ALGORITHMS: Algorithm[] = ["astar", "dijkstra", "bfs", "greedy"];

export const ControlPanel: React.FC = () => {
  const {
    selectedAlgorithm,
    setSelectedAlgorithm,
    selectedHeuristic,
    setSelectedHeuristic,
    allowDiagonal,
    setAllowDiagonal,
    animationSpeed,
    setAnimationSpeed,
    isRunning,
    setIsRunning,
    currentTool,
    setCurrentTool,
    grid,
    startPoint,
    endPoint,
    waypoints,
    clearPath,
    resetGrid,
    setCurrentResult,
    updateNode,
    setGridSize,
    rows,
    cols,
    shouldStop,
    setShouldStop,
    stopAlgorithm,
  } = useGameStore();

  const handleRunAlgorithm = useCallback(async () => {
    if (!startPoint || !endPoint) {
      alert("Please set both start and end points!");
      return;
    }

    setShouldStop(false);
    setIsRunning(true);
    clearPath();

    try {
      // Build list of points to visit: Start → Waypoint1 → ... → WaypointN → End
      const pointsToVisit = [startPoint, ...waypoints, endPoint];

      let allVisitedNodes: any[] = [];
      let allPathNodes: any[] = [];
      let totalSuccess = true;

      // Run algorithm for each segment
      for (let i = 0; i < pointsToVisit.length - 1; i++) {
        if (useGameStore.getState().shouldStop) break;

        const segmentStart = pointsToVisit[i];
        const segmentEnd = pointsToVisit[i + 1];

        const startNode = grid[segmentStart.row][segmentStart.col];
        const endNode = grid[segmentEnd.row][segmentEnd.col];

        const result = runAlgorithm({
          algorithm: selectedAlgorithm,
          startNode,
          endNode,
          grid,
          allowDiagonal,
          heuristic: selectedHeuristic,
        });

        if (!result.success) {
          totalSuccess = false;
          alert(`No path found between waypoint ${i} and ${i + 1}!`);
          break;
        }

        // Collect nodes (avoid duplicates at waypoints)
        const visitedToAdd = result.visitedNodes.filter(
          node => !allVisitedNodes.some(v => v.row === node.row && v.col === node.col)
        );
        allVisitedNodes = [...allVisitedNodes, ...visitedToAdd];

        // For path, remove first node if it's a duplicate waypoint (except for first segment)
        const pathToAdd = i > 0 ? result.path.slice(1) : result.path;
        allPathNodes = [...allPathNodes, ...pathToAdd];
      }

      if (totalSuccess) {
        setCurrentResult({
          success: true,
          path: allPathNodes,
          visitedNodes: allVisitedNodes,
          executionTime: 0,
          nodesExplored: allVisitedNodes.length,
          pathLength: allPathNodes.length,
          algorithmName: selectedAlgorithm,
        });
      }

      // Animate the visualization using updateNode
      const animateVisualization = async () => {
        // Count visits for each position
        const visitCounter = new Map<string, number>();
        const pathVisitCounter = new Map<string, number>();

        // Count how many times each node is visited
        for (const node of allVisitedNodes) {
          const key = `${node.row},${node.col}`;
          visitCounter.set(key, (visitCounter.get(key) || 0) + 1);
        }

        // Count how many times each node is in path
        for (const node of allPathNodes) {
          const key = `${node.row},${node.col}`;
          pathVisitCounter.set(key, (pathVisitCounter.get(key) || 0) + 1);
        }

        // Animate visited nodes
        const visitedPositionCounter = new Map<string, number>();
        for (let i = 0; i < allVisitedNodes.length; i++) {
          // Check if should stop
          if (useGameStore.getState().shouldStop) {
            break;
          }

          const node = allVisitedNodes[i];
          const key = `${node.row},${node.col}`;
          const currentVisit = (visitedPositionCounter.get(key) || 0) + 1;
          visitedPositionCounter.set(key, currentVisit);

          updateNode(node.row, node.col, {
            isVisited: true,
            order: i,
            visitCount: currentVisit
          });
          await new Promise((resolve) => setTimeout(resolve, animationSpeed));
        }

        // Animate path
        if (totalSuccess && !useGameStore.getState().shouldStop) {
          const pathPositionCounter = new Map<string, number>();
          for (let i = 0; i < allPathNodes.length; i++) {
            // Check if should stop
            if (useGameStore.getState().shouldStop) {
              break;
            }

            const node = allPathNodes[i];
            const key = `${node.row},${node.col}`;
            const currentPathVisit = (pathPositionCounter.get(key) || 0) + 1;
            pathPositionCounter.set(key, currentPathVisit);

            updateNode(node.row, node.col, {
              isPath: true,
              pathVisitCount: currentPathVisit
            });
            await new Promise((resolve) => setTimeout(resolve, animationSpeed * 2));
          }
        }
      };

      await animateVisualization();
    } catch (error) {
      console.error("Error running algorithm:", error);
      alert("Error running algorithm. Please try again.");
    } finally {
      setIsRunning(false);
      setShouldStop(false);
    }
  }, [
    startPoint,
    endPoint,
    waypoints,
    grid,
    selectedAlgorithm,
    selectedHeuristic,
    allowDiagonal,
    animationSpeed,
    setIsRunning,
    setShouldStop,
    clearPath,
    setCurrentResult,
    updateNode,
  ]);

  const handleGenerateMaze = useCallback((algorithm: MazeAlgorithm) => {
    clearPath();
    const wallPositions = generateMaze(grid, algorithm);

    // Apply walls to grid
    wallPositions.forEach(pos => {
      const node = grid[pos.row]?.[pos.col];
      if (node && node.type !== "start" && node.type !== "end" && node.type !== "waypoint") {
        updateNode(pos.row, pos.col, { type: "wall" });
      }
    });
  }, [grid, clearPath, updateNode]);

  const tools: { value: DrawTool; label: string; icon: string; key: string }[] = [
    { value: "start", label: "Start", icon: "S", key: "S" },
    { value: "end", label: "End", icon: "E", key: "E" },
    { value: "waypoint", label: "Waypoint", icon: "●", key: "P" },
    { value: "wall", label: "Wall", icon: "▓", key: "W" },
    { value: "weighted", label: "Weight", icon: "▲", key: "T" },
    { value: "eraser", label: "Erase", icon: "✕", key: "X" },
  ];

  const gridSizes = [
    { label: "Small (15×30)", rows: 15, cols: 30 },
    { label: "Medium (20×40)", rows: 20, cols: 40 },
    { label: "Large (30×60)", rows: 30, cols: 60 },
    { label: "XL (40×80)", rows: 40, cols: 80 },
    { label: "XXL (50×100)", rows: 50, cols: 100 },
  ];

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (isRunning) return;

      const key = e.key.toUpperCase();
      const tool = tools.find(t => t.key === key);

      if (tool) {
        e.preventDefault();
        setCurrentTool(tool.value);
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [isRunning, setCurrentTool]);

  return (
    <Card className="w-full">
      <CardContent className="p-3">
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {/* Drawing Tools */}
          <div className="space-y-1">
            <label className="text-xs font-medium">Tools</label>
            <div className="grid grid-cols-2 gap-1">
              {tools.map((tool) => (
                <Button
                  key={tool.value}
                  variant={currentTool === tool.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentTool(tool.value)}
                  disabled={isRunning}
                  className="justify-between h-8 text-xs"
                >
                  <span className="flex items-center">
                    <span className="mr-1">{tool.icon}</span>
                    {tool.label}
                  </span>
                  <kbd className="ml-auto text-[10px] opacity-60 font-mono">{tool.key}</kbd>
                </Button>
              ))}
            </div>
          </div>

          {/* Algorithm & Settings */}
          <div className="space-y-1">
            <label className="text-xs font-medium">Algorithm</label>
            <Select
              value={selectedAlgorithm}
              onChange={(e) => setSelectedAlgorithm(e.target.value as Algorithm)}
              disabled={isRunning}
              className="h-8 text-xs"
            >
              {KEY_ALGORITHMS.map((key) => (
                <option key={key} value={key}>
                  {ALGORITHM_INFO[key].name}
                </option>
              ))}
            </Select>

            {(selectedAlgorithm === "astar" || selectedAlgorithm === "greedy") && (
              <Select
                value={selectedHeuristic}
                onChange={(e) => setSelectedHeuristic(e.target.value as Heuristic)}
                disabled={isRunning}
                className="h-8 text-xs"
              >
                <option value="manhattan">Manhattan</option>
                <option value="euclidean">Euclidean</option>
              </Select>
            )}

            <label className="flex items-center space-x-2 text-xs">
              <input
                type="checkbox"
                checked={allowDiagonal}
                onChange={(e) => setAllowDiagonal(e.target.checked)}
                disabled={isRunning}
                className="rounded"
              />
              <span>Diagonal</span>
            </label>
          </div>

          {/* Grid Size */}
          <div className="space-y-1">
            <label className="text-xs font-medium flex items-center gap-1">
              <Grid3x3 className="w-3 h-3" />
              Grid Size
            </label>
            <Select
              value={`${rows}x${cols}`}
              onChange={(e) => {
                const size = gridSizes.find(s => `${s.rows}x${s.cols}` === e.target.value);
                if (size) setGridSize(size.rows, size.cols);
              }}
              disabled={isRunning}
              className="h-8 text-xs"
            >
              {gridSizes.map((size) => (
                <option key={`${size.rows}x${size.cols}`} value={`${size.rows}x${size.cols}`}>
                  {size.label}
                </option>
              ))}
            </Select>
          </div>

          {/* Speed Control */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              Speed: {animationSpeed}ms
            </label>
            <Slider
              min={1}
              max={30}
              value={animationSpeed}
              onValueChange={setAnimationSpeed}
              disabled={isRunning}
              className="mt-2"
            />
          </div>

          {/* Actions */}
          <div className="space-y-1">
            <label className="text-xs font-medium">Actions</label>
            <div className="flex flex-col gap-1">
              {!isRunning ? (
                <Button
                  onClick={handleRunAlgorithm}
                  disabled={!startPoint || !endPoint}
                  size="sm"
                  className="h-8 text-xs"
                >
                  <Play className="w-3 h-3 mr-1" />
                  Start
                </Button>
              ) : (
                <Button
                  onClick={stopAlgorithm}
                  variant="destructive"
                  size="sm"
                  className="h-8 text-xs"
                >
                  <Square className="w-3 h-3 mr-1" />
                  Stop
                </Button>
              )}

              <Button
                onClick={clearPath}
                disabled={isRunning}
                variant="outline"
                size="sm"
                className="h-8 text-xs"
              >
                <RotateCcw className="w-3 h-3 mr-1" />
                Clear
              </Button>
            </div>
          </div>

          {/* Maze Generators */}
          <div className="space-y-1 md:col-span-2">
            <label className="text-xs font-medium">Maze Generators</label>
            <div className="grid grid-cols-2 gap-1">
              <Button
                onClick={() => handleGenerateMaze("recursive-division")}
                disabled={isRunning}
                variant="outline"
                size="sm"
                className="h-8 text-xs"
              >
                🔀 Recursive
              </Button>

              <Button
                onClick={() => handleGenerateMaze("random")}
                disabled={isRunning}
                variant="outline"
                size="sm"
                className="h-8 text-xs"
              >
                🎲 Random Walk
              </Button>

              <Button
                onClick={() => handleGenerateMaze("prims")}
                disabled={isRunning}
                variant="outline"
                size="sm"
                className="h-8 text-xs"
              >
                🌳 Prim's
              </Button>

              <Button
                onClick={() => handleGenerateMaze("dfs")}
                disabled={isRunning}
                variant="outline"
                size="sm"
                className="h-8 text-xs"
              >
                🌿 DFS
              </Button>

              <Button
                onClick={() => handleGenerateMaze("cellular")}
                disabled={isRunning}
                variant="outline"
                size="sm"
                className="h-8 text-xs"
              >
                🗻 Cellular
              </Button>

              <Button
                onClick={() => handleGenerateMaze("binary-tree")}
                disabled={isRunning}
                variant="outline"
                size="sm"
                className="h-8 text-xs"
              >
                🌲 Binary Tree
              </Button>

              <Button
                onClick={() => handleGenerateMaze("sidewinder")}
                disabled={isRunning}
                variant="outline"
                size="sm"
                className="h-8 text-xs"
              >
                🔄 Sidewinder
              </Button>

              <Button
                onClick={resetGrid}
                disabled={isRunning}
                variant="destructive"
                size="sm"
                className="h-8 text-xs"
              >
                <Trash2 className="w-3 h-3 mr-1" />
                Reset
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
