"use client";

import React, { useRef, useEffect, useCallback, useState } from "react";
import { useGameStore } from "@/lib/store/useGameStore";
import PF from "pathfinding";

const CELL_SIZE = 20;
const CELL_GAP = 1;

// Colors
const COLORS = {
  empty: "#1e293b",
  wall: "#cbd5e1",
  start: "#22c55e",
  end: "#ef4444",
  waypoint: "#a855f7",
  visited: "#3b82f6",
  path: "#4ade80",
  weighted: "#facc15",
  grid: "#334155",
};

// Helper function to darken a color based on visit count
const darkenColor = (hexColor: string, visitCount: number): string => {
  // Remove # if present
  const hex = hexColor.replace("#", "");

  // Parse RGB
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  // Darken by 20% for each additional visit (max 4 visits = 80% darker)
  const darkenFactor = Math.min(0.8, (visitCount - 1) * 0.2);

  const newR = Math.floor(r * (1 - darkenFactor));
  const newG = Math.floor(g * (1 - darkenFactor));
  const newB = Math.floor(b * (1 - darkenFactor));

  // Convert back to hex
  const toHex = (n: number) => {
    const hex = n.toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  };

  return `#${toHex(newR)}${toHex(newG)}${toHex(newB)}`;
};

export const CanvasGrid: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });

  const {
    grid,
    rows,
    cols,
    currentTool,
    isRunning,
    startPoint,
    endPoint,
    waypoints,
    updateNode,
    setStartPoint,
    setEndPoint,
    addWaypoint,
    removeWaypoint,
  } = useGameStore();

  const [isDrawing, setIsDrawing] = useState(false);
  const [lastCell, setLastCell] = useState<{ row: number; col: number } | null>(null);

  // Calculate canvas size based on container
  useEffect(() => {
    const updateSize = () => {
      if (!containerRef.current) return;

      const container = containerRef.current;
      const width = container.clientWidth;
      const height = container.clientHeight;

      setCanvasSize({ width, height });
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Calculate cell size based on canvas size
  const cellSize = Math.min(
    Math.floor(canvasSize.width / cols) - CELL_GAP,
    Math.floor(canvasSize.height / rows) - CELL_GAP
  );

  // Draw grid
  const drawGrid = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = COLORS.grid;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Center the grid
    const gridWidth = cols * (cellSize + CELL_GAP);
    const gridHeight = rows * (cellSize + CELL_GAP);
    const offsetX = Math.floor((canvas.width - gridWidth) / 2);
    const offsetY = Math.floor((canvas.height - gridHeight) / 2);

    // Draw cells
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const node = grid[row][col];
        const x = offsetX + col * (cellSize + CELL_GAP);
        const y = offsetY + row * (cellSize + CELL_GAP);

        // Determine color with darkening for multiple visits
        let color = COLORS.empty;
        if (node.type === "wall") color = COLORS.wall;
        else if (node.type === "start") color = COLORS.start;
        else if (node.type === "end") color = COLORS.end;
        else if (node.type === "waypoint") color = COLORS.waypoint;
        else if (node.type === "weighted") color = COLORS.weighted;
        else if (node.isPath) {
          color = COLORS.path;
          // Darken path color based on visit count
          if (node.pathVisitCount && node.pathVisitCount > 1) {
            color = darkenColor(COLORS.path, node.pathVisitCount);
          }
        }
        else if (node.isVisited) {
          color = COLORS.visited;
          // Darken visited color based on visit count
          if (node.visitCount && node.visitCount > 1) {
            color = darkenColor(COLORS.visited, node.visitCount);
          }
        }

        // Draw cell
        ctx.fillStyle = color;
        ctx.fillRect(x, y, cellSize, cellSize);

        // Draw icon for start/end/waypoint
        if (node.type === "start" || node.type === "end") {
          ctx.fillStyle = "#ffffff";
          ctx.font = `bold ${Math.max(cellSize * 0.6, 10)}px Arial`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(
            node.type === "start" ? "S" : "E",
            x + cellSize / 2,
            y + cellSize / 2
          );
        } else if (node.type === "waypoint") {
          // Find waypoint index
          const waypointIndex = waypoints.findIndex(w => w.row === row && w.col === col);
          if (waypointIndex !== -1) {
            ctx.fillStyle = "#ffffff";
            ctx.font = `bold ${Math.max(cellSize * 0.5, 8)}px Arial`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(
              String(waypointIndex + 1),
              x + cellSize / 2,
              y + cellSize / 2
            );
          }
        }
      }
    }
  }, [grid, rows, cols, cellSize, canvasSize, waypoints]);

  // Redraw when grid changes
  useEffect(() => {
    drawGrid();
  }, [drawGrid]);

  // Convert canvas coordinates to grid coordinates
  const getGridCoordinates = useCallback(
    (clientX: number, clientY: number): { row: number; col: number } | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;

      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      const gridWidth = cols * (cellSize + CELL_GAP);
      const gridHeight = rows * (cellSize + CELL_GAP);
      const offsetX = Math.floor((canvas.width - gridWidth) / 2);
      const offsetY = Math.floor((canvas.height - gridHeight) / 2);

      const col = Math.floor((x - offsetX) / (cellSize + CELL_GAP));
      const row = Math.floor((y - offsetY) / (cellSize + CELL_GAP));

      if (row >= 0 && row < rows && col >= 0 && col < cols) {
        return { row, col };
      }

      return null;
    },
    [rows, cols, cellSize, canvasSize]
  );

  // Handle node interaction
  const handleNodeInteraction = useCallback(
    (row: number, col: number) => {
      if (isRunning) return;

      const node = grid[row][col];

      switch (currentTool) {
        case "start":
          if (startPoint) {
            updateNode(startPoint.row, startPoint.col, { type: "empty" });
          }
          if (node.type === "waypoint") {
            removeWaypoint({ row, col });
          }
          updateNode(row, col, { type: "start" });
          setStartPoint({ row, col });
          break;

        case "end":
          if (endPoint) {
            updateNode(endPoint.row, endPoint.col, { type: "empty" });
          }
          if (node.type === "waypoint") {
            removeWaypoint({ row, col });
          }
          updateNode(row, col, { type: "end" });
          setEndPoint({ row, col });
          break;

        case "waypoint":
          if (node.type !== "start" && node.type !== "end" && node.type !== "waypoint") {
            updateNode(row, col, { type: "waypoint" });
            addWaypoint({ row, col });
          }
          break;

        case "wall":
          if (node.type !== "start" && node.type !== "end" && node.type !== "waypoint" && node.type !== "wall") {
            updateNode(row, col, { type: "wall" });
          }
          break;

        case "weighted":
          if (node.type !== "start" && node.type !== "end" && node.type !== "waypoint" && node.type !== "weighted") {
            updateNode(row, col, { type: "weighted", weight: 5 });
          }
          break;

        case "eraser":
          if (node.type === "start") setStartPoint(null);
          if (node.type === "end") setEndPoint(null);
          if (node.type === "waypoint") removeWaypoint({ row, col });
          updateNode(row, col, { type: "empty", weight: 1 });
          break;
      }
    },
    [
      currentTool,
      isRunning,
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

  // Mouse handlers
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      const coords = getGridCoordinates(e.clientX, e.clientY);
      if (!coords) return;

      // For start/end/waypoint - just place it
      if (currentTool === "start" || currentTool === "end" || currentTool === "waypoint") {
        handleNodeInteraction(coords.row, coords.col);
        return;
      }

      // For other tools - enable drawing
      setIsDrawing(true);
      setLastCell(coords);
      handleNodeInteraction(coords.row, coords.col);
    },
    [currentTool, getGridCoordinates, handleNodeInteraction]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDrawing) return;

      const coords = getGridCoordinates(e.clientX, e.clientY);
      if (!coords) return;

      // Only interact if we moved to a different cell
      if (!lastCell || lastCell.row !== coords.row || lastCell.col !== coords.col) {
        setLastCell(coords);

        // Only continuous drawing for wall, weighted, eraser
        if (["wall", "weighted", "eraser"].includes(currentTool)) {
          handleNodeInteraction(coords.row, coords.col);
        }
      }
    },
    [isDrawing, lastCell, currentTool, getGridCoordinates, handleNodeInteraction]
  );

  const handleMouseUp = useCallback(() => {
    setIsDrawing(false);
    setLastCell(null);
  }, []);

  // Global mouse up
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsDrawing(false);
      setLastCell(null);
    };

    window.addEventListener("mouseup", handleGlobalMouseUp);
    return () => window.removeEventListener("mouseup", handleGlobalMouseUp);
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-full flex items-center justify-center relative bg-slate-900"
    >
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={`rounded-lg shadow-2xl ${isRunning ? "cursor-not-allowed" : "cursor-crosshair"}`}
        style={{ imageRendering: "crisp-edges" }}
      />
    </div>
  );
};
