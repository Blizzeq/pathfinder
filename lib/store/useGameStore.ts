import { create } from "zustand";
import type {
  GridNode,
  Position,
  DrawTool,
  Algorithm,
  Heuristic,
  AlgorithmResult,
  ViewMode,
} from "@/types";
import { createGrid, cloneGrid, resetGridForAlgorithm } from "@/lib/grid/gridUtils";
import { DEFAULT_ROWS, DEFAULT_COLS, SPEED_PRESETS } from "@/lib/utils/constants";

interface GameStore {
  // Grid state
  rows: number;
  cols: number;
  grid: GridNode[][];

  // Points
  startPoint: Position | null;
  endPoint: Position | null;
  waypoints: Position[];

  // Drawing state
  currentTool: DrawTool;
  isDrawing: boolean;

  // Algorithm state
  selectedAlgorithm: Algorithm;
  selectedHeuristic: Heuristic;
  allowDiagonal: boolean;
  animationSpeed: number;
  isRunning: boolean;
  isPaused: boolean;
  isStepMode: boolean;
  shouldStop: boolean;

  // Results
  currentResult: AlgorithmResult | null;
  comparisonResults: Map<Algorithm, AlgorithmResult>;

  // View state
  viewMode: ViewMode;
  selectedAlgorithmsForComparison: Algorithm[];

  // History for undo/redo
  history: GridNode[][][];
  historyIndex: number;

  // Actions
  setGrid: (grid: GridNode[][]) => void;
  setGridSize: (rows: number, cols: number) => void;
  resetGrid: () => void;
  clearPath: () => void;

  setStartPoint: (position: Position | null) => void;
  setEndPoint: (position: Position | null) => void;
  addWaypoint: (position: Position) => void;
  removeWaypoint: (position: Position) => void;
  clearWaypoints: () => void;

  setCurrentTool: (tool: DrawTool) => void;
  setIsDrawing: (isDrawing: boolean) => void;

  setSelectedAlgorithm: (algorithm: Algorithm) => void;
  setSelectedHeuristic: (heuristic: Heuristic) => void;
  setAllowDiagonal: (allow: boolean) => void;
  setAnimationSpeed: (speed: number) => void;
  setIsRunning: (isRunning: boolean) => void;
  setIsPaused: (isPaused: boolean) => void;
  setIsStepMode: (isStepMode: boolean) => void;
  setShouldStop: (shouldStop: boolean) => void;
  stopAlgorithm: () => void;

  setCurrentResult: (result: AlgorithmResult | null) => void;
  addComparisonResult: (algorithm: Algorithm, result: AlgorithmResult) => void;
  clearComparisonResults: () => void;

  setViewMode: (mode: ViewMode) => void;
  setSelectedAlgorithmsForComparison: (algorithms: Algorithm[]) => void;

  updateNode: (row: number, col: number, updates: Partial<GridNode>) => void;

  undo: () => void;
  redo: () => void;
  saveToHistory: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  // Initial state
  rows: DEFAULT_ROWS,
  cols: DEFAULT_COLS,
  grid: createGrid(DEFAULT_ROWS, DEFAULT_COLS),

  startPoint: null,
  endPoint: null,
  waypoints: [],

  currentTool: "wall",
  isDrawing: false,

  selectedAlgorithm: "astar",
  selectedHeuristic: "manhattan",
  allowDiagonal: false,
  animationSpeed: SPEED_PRESETS.normal,
  isRunning: false,
  isPaused: false,
  isStepMode: false,
  shouldStop: false,

  currentResult: null,
  comparisonResults: new Map(),

  viewMode: "single",
  selectedAlgorithmsForComparison: [],

  history: [],
  historyIndex: -1,

  // Actions
  setGrid: (grid) => set({ grid }),

  setGridSize: (rows, cols) => {
    const newGrid = createGrid(rows, cols);
    set({
      rows,
      cols,
      grid: newGrid,
      startPoint: null,
      endPoint: null,
      waypoints: [],
      currentResult: null,
      comparisonResults: new Map(),
      history: [],
      historyIndex: -1,
    });
  },

  resetGrid: () => {
    const { rows, cols } = get();
    const newGrid = createGrid(rows, cols);
    set({
      grid: newGrid,
      startPoint: null,
      endPoint: null,
      waypoints: [],
      currentResult: null,
      comparisonResults: new Map(),
    });
  },

  clearPath: () => {
    const { grid } = get();
    const clearedGrid = resetGridForAlgorithm(grid);
    set({ grid: clearedGrid, currentResult: null });
  },

  setStartPoint: (position) => set({ startPoint: position }),
  setEndPoint: (position) => set({ endPoint: position }),

  addWaypoint: (position) => {
    const { waypoints } = get();
    if (!waypoints.some((w) => w.row === position.row && w.col === position.col)) {
      set({ waypoints: [...waypoints, position] });
    }
  },

  removeWaypoint: (position) => {
    const { waypoints } = get();
    set({
      waypoints: waypoints.filter(
        (w) => w.row !== position.row || w.col !== position.col
      ),
    });
  },

  clearWaypoints: () => set({ waypoints: [] }),

  setCurrentTool: (tool) => set({ currentTool: tool }),
  setIsDrawing: (isDrawing) => set({ isDrawing }),

  setSelectedAlgorithm: (algorithm) => set({ selectedAlgorithm: algorithm }),
  setSelectedHeuristic: (heuristic) => set({ selectedHeuristic: heuristic }),
  setAllowDiagonal: (allow) => set({ allowDiagonal: allow }),
  setAnimationSpeed: (speed) => set({ animationSpeed: speed }),
  setIsRunning: (isRunning) => set({ isRunning }),
  setIsPaused: (isPaused) => set({ isPaused }),
  setIsStepMode: (isStepMode) => set({ isStepMode }),
  setShouldStop: (shouldStop) => set({ shouldStop }),

  stopAlgorithm: () => {
    set({ shouldStop: true, isRunning: false });
  },

  setCurrentResult: (result) => set({ currentResult: result }),

  addComparisonResult: (algorithm, result) => {
    const { comparisonResults } = get();
    const newResults = new Map(comparisonResults);
    newResults.set(algorithm, result);
    set({ comparisonResults: newResults });
  },

  clearComparisonResults: () => set({ comparisonResults: new Map() }),

  setViewMode: (mode) => set({ viewMode: mode }),
  setSelectedAlgorithmsForComparison: (algorithms) =>
    set({ selectedAlgorithmsForComparison: algorithms }),

  updateNode: (row, col, updates) => {
    const { grid } = get();
    // Shallow clone only the affected row instead of entire grid
    if (row >= 0 && row < grid.length && col >= 0 && col < grid[0].length) {
      const newGrid = [...grid];
      newGrid[row] = [...grid[row]];
      newGrid[row][col] = { ...grid[row][col], ...updates };
      set({ grid: newGrid });
    }
  },

  saveToHistory: () => {
    const { grid, history, historyIndex } = get();
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(cloneGrid(grid));
    set({ history: newHistory, historyIndex: newHistory.length - 1 });
  },

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      set({ grid: cloneGrid(history[newIndex]), historyIndex: newIndex });
    }
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      set({ grid: cloneGrid(history[newIndex]), historyIndex: newIndex });
    }
  },
}));
