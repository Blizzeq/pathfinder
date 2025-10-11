"use client";

import React, { useRef, useEffect, useCallback, useState, useMemo } from "react";
import { useGameStore } from "@/lib/store/useGameStore";
import type { GridNode } from "@/types";

const CELL_SIZE = 20;
const CELL_GAP = 1;

// Helper to get computed CSS variable color
const getCSSColor = (varName: string): string => {
  if (typeof window === 'undefined') return '#000000';
  const value = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return value;
};

// Function to get current theme colors (will be called dynamically)
const getColors = () => ({
  empty: getCSSColor('--color-node-empty') || '#1e293b',
  wall: getCSSColor('--color-node-wall') || '#cbd5e1',
  start: getCSSColor('--color-node-start') || '#22c55e',
  end: getCSSColor('--color-node-end') || '#ef4444',
  waypoint: getCSSColor('--color-node-waypoint') || '#a855f7',
  visited: getCSSColor('--color-node-visited') || '#3b82f6',
  path: getCSSColor('--color-node-path') || '#4ade80',
  weighted: getCSSColor('--color-node-weighted') || '#facc15',
  grid: getCSSColor('--color-canvas-bg') || '#0f172a',
});

// Cache for darkened colors (key: "color-visitCount")
const darkenColorCache = new Map<string, string>();

// Helper function to darken a color based on visit count (with cache)
const darkenColor = (hexColor: string, visitCount: number): string => {
  const cacheKey = `${hexColor}-${visitCount}`;

  if (darkenColorCache.has(cacheKey)) {
    return darkenColorCache.get(cacheKey)!;
  }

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

  const result = `#${toHex(newR)}${toHex(newG)}${toHex(newB)}`;
  darkenColorCache.set(cacheKey, result);
  return result;
};

export const CanvasGrid: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 1600, height: 900 });

  // Track previous grid state for dirty cell detection (lightweight comparison)
  const prevGridStateRef = useRef<Map<string, string>>(new Map());
  const animationFrameRef = useRef<number | null>(null);
  const needsRedraw = useRef<boolean>(true);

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
  const lastMoveTime = useRef<number>(0);

  // Pre-compute waypoint map for O(1) lookup
  const waypointMap = useMemo(() => {
    const map = new Map<string, number>();
    waypoints.forEach((wp, index) => {
      map.set(`${wp.row},${wp.col}`, index);
    });
    return map;
  }, [waypoints]);

  // Calculate canvas size based on container
  useEffect(() => {
    const updateSize = () => {
      if (!containerRef.current) return;

      const container = containerRef.current;
      const width = container.clientWidth - 32; // Account for padding
      const height = container.clientHeight - 32;

      setCanvasSize({ width, height });

      // Force full redraw on size change
      prevGridStateRef.current.clear();
      needsRedraw.current = true;
    };

    updateSize();
    window.addEventListener("resize", updateSize);

    // Also update on next frame to ensure proper initialization
    requestAnimationFrame(updateSize);

    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Clear canvas cache when grid size changes
  useEffect(() => {
    prevGridStateRef.current.clear();
    needsRedraw.current = true;
  }, [rows, cols]);

  // Force full redraw when canvas size changes
  useEffect(() => {
    prevGridStateRef.current.clear();
    needsRedraw.current = true;
  }, [canvasSize.width, canvasSize.height]);

  // Calculate cell size based on canvas size
  const cellSize = Math.min(
    Math.floor(canvasSize.width / cols) - CELL_GAP,
    Math.floor(canvasSize.height / rows) - CELL_GAP
  );

  // Cache computed font strings
  const fontCache = useMemo(() => ({
    startEnd: `bold ${Math.max(cellSize * 0.6, 10)}px Arial`,
    waypoint: `bold ${Math.max(cellSize * 0.5, 8)}px Arial`,
  }), [cellSize]);

  // Helper to draw a single cell
  const drawCell = useCallback((
    ctx: CanvasRenderingContext2D,
    row: number,
    col: number,
    COLORS: ReturnType<typeof getColors>,
    offsetX: number,
    offsetY: number,
    borderColor: string,
    heavyBorderColor: string
  ) => {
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
      if (node.pathVisitCount && node.pathVisitCount > 1) {
        color = darkenColor(COLORS.path, node.pathVisitCount);
      }
    }
    else if (node.isVisited) {
      color = COLORS.visited;
      if (node.visitCount && node.visitCount > 1) {
        color = darkenColor(COLORS.visited, node.visitCount);
      }
    }

    // Draw cell with rounded corners
    ctx.fillStyle = color;
    const radius = Math.min(2, cellSize * 0.1);
    ctx.beginPath();
    ctx.roundRect(x, y, cellSize, cellSize, radius);
    ctx.fill();

    // Draw cell border for better visibility
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 0.5;
    ctx.stroke();

    // Draw heavier border for special cells
    if (node.type === "start" || node.type === "end" || node.type === "waypoint" || node.type === "wall") {
      ctx.strokeStyle = heavyBorderColor;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Draw icon for start/end/waypoint
    if (node.type === "start" || node.type === "end") {
      ctx.fillStyle = "#ffffff";
      ctx.font = fontCache.startEnd;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        node.type === "start" ? "S" : "E",
        x + cellSize / 2,
        y + cellSize / 2
      );
    } else if (node.type === "waypoint") {
      const waypointIndex = waypointMap.get(`${row},${col}`);
      if (waypointIndex !== undefined) {
        ctx.fillStyle = "#ffffff";
        ctx.font = fontCache.waypoint;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          String(waypointIndex + 1),
          x + cellSize / 2,
          y + cellSize / 2
        );
      }
    }
  }, [grid, cellSize, waypointMap, fontCache]);

  // Draw grid with intelligent dirty cell detection
  const drawGrid = useCallback((forceFullRedraw = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", {
      alpha: true,           // Enable transparency outside grid area
      desynchronized: true   // Better performance for animations
    });
    if (!ctx) return;

    const COLORS = getColors();
    const gridWidth = cols * (cellSize + CELL_GAP);
    const gridHeight = rows * (cellSize + CELL_GAP);
    const offsetX = Math.floor((canvas.width - gridWidth) / 2);
    const offsetY = Math.floor((canvas.height - gridHeight) / 2);

    const isDark = document.documentElement.classList.contains('dark');
    const borderColor = isDark ? 'rgba(100, 116, 139, 0.3)' : 'rgba(148, 163, 184, 0.4)';
    const heavyBorderColor = isDark ? 'rgba(148, 163, 184, 0.5)' : 'rgba(100, 116, 139, 0.6)';

    // Helper to create a lightweight cell signature for comparison
    const getCellSignature = (node: GridNode) => {
      return `${node.type}|${node.isVisited ? 1 : 0}|${node.isPath ? 1 : 0}|${node.visitCount || 0}|${node.pathVisitCount || 0}`;
    };

    // Full redraw on first render or force
    if (forceFullRedraw || prevGridStateRef.current.size === 0) {
      // Clear entire canvas to transparent
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw grid background (only the area with cells)
      ctx.fillStyle = COLORS.grid;
      ctx.fillRect(offsetX, offsetY, gridWidth, gridHeight);

      // Draw all cells and store their state
      prevGridStateRef.current.clear();
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          drawCell(ctx, row, col, COLORS, offsetX, offsetY, borderColor, heavyBorderColor);
          const key = `${row},${col}`;
          prevGridStateRef.current.set(key, getCellSignature(grid[row][col]));
        }
      }
    } else {
      // Incremental update - only redraw changed cells
      const newState = new Map<string, string>();

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const key = `${row},${col}`;
          const currentNode = grid[row][col];
          const currentSignature = getCellSignature(currentNode);
          const prevSignature = prevGridStateRef.current.get(key);

          newState.set(key, currentSignature);

          // Check if cell changed
          if (currentSignature !== prevSignature) {
            // Clear cell area with background color first
            const x = offsetX + col * (cellSize + CELL_GAP);
            const y = offsetY + row * (cellSize + CELL_GAP);
            ctx.fillStyle = COLORS.grid;
            ctx.fillRect(x - 1, y - 1, cellSize + 2, cellSize + 2);

            // Redraw this cell
            drawCell(ctx, row, col, COLORS, offsetX, offsetY, borderColor, heavyBorderColor);
          }
        }
      }

      // Update state reference
      prevGridStateRef.current = newState;
    }
  }, [grid, rows, cols, cellSize, canvasSize, drawCell]);

  // Redraw when grid changes using requestAnimationFrame for smooth rendering
  useEffect(() => {
    needsRedraw.current = true;

    // Cancel any pending animation frame
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    // Schedule redraw with requestAnimationFrame
    animationFrameRef.current = requestAnimationFrame(() => {
      if (needsRedraw.current) {
        drawGrid();
        needsRedraw.current = false;
      }
    });

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [drawGrid]);

  // Re-render on theme change
  useEffect(() => {
    const observer = new MutationObserver(() => {
      // Force full redraw on theme change
      needsRedraw.current = true;
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      animationFrameRef.current = requestAnimationFrame(() => {
        drawGrid(true); // Force full redraw
        needsRedraw.current = false;
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => observer.disconnect();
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

      // Throttle to 60fps (16ms) for better performance
      const now = performance.now();
      if (now - lastMoveTime.current < 16) return;
      lastMoveTime.current = now;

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
      className="w-full h-full flex items-center justify-center relative p-4 overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={`rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)] border border-border/20 max-w-full max-h-full ${isRunning ? "cursor-not-allowed" : "cursor-crosshair"}`}
        style={{
          imageRendering: "crisp-edges",
          display: "block",
          touchAction: "none"
        }}
      />
    </div>
  );
};
