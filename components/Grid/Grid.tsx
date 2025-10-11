"use client";

import React, { useCallback, useRef, useEffect } from "react";
import { GridNode } from "./GridNode";
import { useGameStore } from "@/lib/store/useGameStore";
import { NORMAL_WEIGHT, WEIGHTED_NODE_WEIGHT, WATER_NODE_WEIGHT } from "@/lib/utils/constants";

export const Grid: React.FC = () => {
  const {
    grid,
    currentTool,
    isDrawing,
    setIsDrawing,
    updateNode,
    setStartPoint,
    setEndPoint,
    addWaypoint,
    removeWaypoint,
    startPoint,
    endPoint,
    waypoints,
    isRunning,
  } = useGameStore();

  const gridRef = useRef<HTMLDivElement>(null);

  // Calculate node size based on container and grid dimensions
  const calculateNodeSize = useCallback(() => {
    if (!gridRef.current) return 20;

    const containerWidth = gridRef.current.clientWidth - 32;
    const containerHeight = gridRef.current.clientHeight - 32;

    const cols = grid[0]?.length || 1;
    const rows = grid.length || 1;

    const maxNodeWidth = Math.floor(containerWidth / cols);
    const maxNodeHeight = Math.floor(containerHeight / rows);

    // Use smaller dimension, with limits
    return Math.min(Math.max(Math.min(maxNodeWidth, maxNodeHeight), 8), 40);
  }, [grid]);

  const [nodeSize, setNodeSize] = React.useState(20);

  useEffect(() => {
    const updateSize = () => {
      setNodeSize(calculateNodeSize());
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [calculateNodeSize]);

  const handleNodeInteraction = useCallback(
    (row: number, col: number) => {
      const node = grid[row][col];

      switch (currentTool) {
        case "start":
          // Remove old start point
          if (startPoint) {
            updateNode(startPoint.row, startPoint.col, { type: "empty", weight: NORMAL_WEIGHT });
          }
          updateNode(row, col, { type: "start", weight: NORMAL_WEIGHT });
          setStartPoint({ row, col });
          break;

        case "end":
          // Remove old end point
          if (endPoint) {
            updateNode(endPoint.row, endPoint.col, { type: "empty", weight: NORMAL_WEIGHT });
          }
          updateNode(row, col, { type: "end", weight: NORMAL_WEIGHT });
          setEndPoint({ row, col });
          break;

        case "waypoint":
          if (node.type === "waypoint") {
            updateNode(row, col, { type: "empty", weight: NORMAL_WEIGHT });
            removeWaypoint({ row, col });
          } else if (node.type !== "start" && node.type !== "end") {
            updateNode(row, col, { type: "waypoint", weight: NORMAL_WEIGHT });
            addWaypoint({ row, col });
          }
          break;

        case "wall":
          if (node.type !== "start" && node.type !== "end" && node.type !== "waypoint") {
            if (node.type === "wall") {
              updateNode(row, col, { type: "empty", weight: NORMAL_WEIGHT });
            } else {
              updateNode(row, col, { type: "wall", weight: NORMAL_WEIGHT });
            }
          }
          break;

        case "weighted":
          if (node.type !== "start" && node.type !== "end" && node.type !== "waypoint") {
            if (node.type === "weighted") {
              updateNode(row, col, { type: "empty", weight: NORMAL_WEIGHT });
            } else {
              updateNode(row, col, { type: "weighted", weight: WEIGHTED_NODE_WEIGHT });
            }
          }
          break;

        case "water":
          if (node.type !== "start" && node.type !== "end" && node.type !== "waypoint") {
            if (node.type === "water") {
              updateNode(row, col, { type: "empty", weight: NORMAL_WEIGHT });
            } else {
              updateNode(row, col, { type: "water", weight: WATER_NODE_WEIGHT });
            }
          }
          break;

        case "eraser":
          if (node.type === "start") {
            setStartPoint(null);
          } else if (node.type === "end") {
            setEndPoint(null);
          } else if (node.type === "waypoint") {
            removeWaypoint({ row, col });
          }
          updateNode(row, col, { type: "empty", weight: NORMAL_WEIGHT });
          break;
      }
    },
    [
      currentTool,
      grid,
      startPoint,
      endPoint,
      updateNode,
      setStartPoint,
      setEndPoint,
      addWaypoint,
      removeWaypoint,
    ]
  );

  const handleMouseDown = useCallback(
    (row: number, col: number) => {
      // Block all interactions when algorithm is running
      if (isRunning) return;

      // For start/end - just place it, don't enable drawing mode
      if (currentTool === "start" || currentTool === "end") {
        handleNodeInteraction(row, col);
        return;
      }

      // For other tools - enable drawing mode
      setIsDrawing(true);
      handleNodeInteraction(row, col);
    },
    [isRunning, currentTool, setIsDrawing, handleNodeInteraction]
  );

  const handleMouseEnter = useCallback(
    (row: number, col: number) => {
      if (!isDrawing) return;

      // Only allow continuous drawing for wall, weighted, eraser
      if (["wall", "weighted", "eraser"].includes(currentTool)) {
        handleNodeInteraction(row, col);
      }
    },
    [isDrawing, currentTool, handleNodeInteraction]
  );

  const handleMouseUp = useCallback(() => {
    setIsDrawing(false);
  }, [setIsDrawing]);

  // Global mouse up handler and prevent context menu
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsDrawing(false);
    };

    const preventContextMenu = (e: MouseEvent) => {
      if (gridRef.current?.contains(e.target as Node)) {
        e.preventDefault();
      }
    };

    document.addEventListener("mouseup", handleGlobalMouseUp);
    document.addEventListener("contextmenu", preventContextMenu);

    return () => {
      document.removeEventListener("mouseup", handleGlobalMouseUp);
      document.removeEventListener("contextmenu", preventContextMenu);
    };
  }, [setIsDrawing]);

  // Touch event handlers
  const handleTouchStart = useCallback((e: React.TouchEvent, row: number, col: number) => {
    e.preventDefault();
    setIsDrawing(true);
    handleNodeInteraction(row, col);
  }, [setIsDrawing, handleNodeInteraction]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault();

    const touch = e.touches[0];
    const element = document.elementFromPoint(touch.clientX, touch.clientY);

    if (element) {
      const dataset = (element as HTMLElement).dataset;
      if (dataset.row && dataset.col) {
        const row = parseInt(dataset.row);
        const col = parseInt(dataset.col);
        handleMouseEnter(row, col);
      }
    }
  }, [isDrawing, handleMouseEnter]);

  const handleTouchEnd = useCallback(() => {
    setIsDrawing(false);
  }, [setIsDrawing]);

  return (
    <div
      ref={gridRef}
      className="w-full h-full flex items-center justify-center select-none overflow-hidden relative"
      onMouseLeave={handleMouseUp}
      onTouchEnd={handleTouchEnd}
      style={{ touchAction: "none" }}
    >
      {/* Running overlay */}
      {isRunning && (
        <div className="absolute inset-0 bg-background/50 z-10 pointer-events-none backdrop-blur-[1px]" />
      )}

      <div className={`inline-flex flex-col border-2 border-border rounded-lg overflow-hidden shadow-lg ${isRunning ? 'pointer-events-none' : ''}`}>
        {grid.map((row, rowIndex) => (
          <div key={rowIndex} className="flex">
            {row.map((node, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                data-row={rowIndex}
                data-col={colIndex}
                onTouchStart={(e) => handleTouchStart(e, rowIndex, colIndex)}
                onTouchMove={handleTouchMove}
              >
                <GridNode
                  node={node}
                  onMouseDown={handleMouseDown}
                  onMouseEnter={handleMouseEnter}
                  onMouseUp={handleMouseUp}
                  size={nodeSize}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
