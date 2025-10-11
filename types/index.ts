// Node types in the grid
export type NodeType =
  | "empty"
  | "wall"
  | "start"
  | "end"
  | "waypoint"
  | "visited"
  | "path"
  | "weighted"
  | "water";

// Drawing tools
export type DrawTool =
  | "start"
  | "end"
  | "waypoint"
  | "wall"
  | "weighted"
  | "water"
  | "eraser";

// Pathfinding algorithms
export type Algorithm =
  | "astar"
  | "dijkstra"
  | "bfs"
  | "dfs"
  | "greedy"
  | "bidirectional";

// Heuristic functions for A* and Greedy
export type Heuristic = "manhattan" | "euclidean" | "chebyshev";

// Visualization speed presets
export type SpeedPreset = "slow" | "normal" | "fast" | "instant";

// View modes
export type ViewMode = "single" | "split" | "race";

// Node in the grid
export interface GridNode {
  row: number;
  col: number;
  type: NodeType;
  weight: number; // 1 for normal, higher for weighted nodes
  isVisited: boolean;
  isPath: boolean;
  distance: number; // For Dijkstra and BFS
  heuristic: number; // For A* and Greedy
  totalCost: number; // f = g + h for A*
  parent: GridNode | null;
  order?: number; // Order in which node was visited (for animation)
  visitCount?: number; // Number of times this node was visited in path (for waypoints)
  pathVisitCount?: number; // Number of times this node is in the final path
}

// Position in grid
export interface Position {
  row: number;
  col: number;
}

// Algorithm result
export interface AlgorithmResult {
  success: boolean;
  path: GridNode[];
  visitedNodes: GridNode[];
  executionTime: number; // in milliseconds
  nodesExplored: number;
  pathLength: number;
  algorithmName: string;
}

// Algorithm step for step-by-step visualization
export interface AlgorithmStep {
  node: GridNode;
  action: "visit" | "path" | "skip";
  openSet?: GridNode[];
  closedSet?: GridNode[];
}

// Algorithm configuration
export interface AlgorithmConfig {
  algorithm: Algorithm;
  heuristic?: Heuristic;
  allowDiagonal: boolean;
  speed: number; // Animation delay in ms
}

// Game state
export interface GameState {
  // Grid configuration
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

  // Results
  currentResult: AlgorithmResult | null;
  comparisonResults: Map<Algorithm, AlgorithmResult>;

  // View state
  viewMode: ViewMode;
  selectedAlgorithmsForComparison: Algorithm[];

  // History for undo/redo
  history: GridNode[][][];
  historyIndex: number;
}

// Maze generation algorithms
export type MazeAlgorithm =
  | "recursive-division"
  | "random"
  | "prims"
  | "dfs"
  | "cellular"
  | "binary-tree"
  | "sidewinder";

// Preset map
export interface PresetMap {
  id: string;
  name: string;
  description: string;
  difficulty: "easy" | "medium" | "hard";
  rows: number;
  cols: number;
  startPoint: Position;
  endPoint: Position;
  waypoints: Position[];
  walls: Position[];
  weightedNodes: { position: Position; weight: number }[];
}

// Algorithm metadata for UI
export interface AlgorithmMetadata {
  id: Algorithm;
  name: string;
  description: string;
  timeComplexity: string;
  spaceComplexity: string;
  guaranteesShortestPath: boolean;
  usesHeuristic: boolean;
  pros: string[];
  cons: string[];
}

// Statistics for real-time display
export interface Statistics {
  nodesVisited: number;
  pathLength: number;
  executionTime: number;
  currentStep: number;
  totalSteps: number;
  efficiency: number; // pathLength / nodesVisited
}

// Theme
export type Theme = "light" | "dark";

// Keyboard shortcuts
export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  description: string;
  action: () => void;
}
