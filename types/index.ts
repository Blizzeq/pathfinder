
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


export type DrawTool =
  | "start"
  | "end"
  | "waypoint"
  | "wall"
  | "weighted"
  | "water"
  | "eraser";


export type Algorithm =
  | "astar"
  | "dijkstra"
  | "bfs"
  | "dfs"
  | "greedy"
  | "bidirectional";


export type Heuristic = "manhattan" | "euclidean" | "chebyshev";


export type SpeedPreset = "slow" | "normal" | "fast" | "instant";


export type ViewMode = "single" | "split" | "race";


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


export interface Position {
  row: number;
  col: number;
}


export interface AlgorithmResult {
  success: boolean;
  path: GridNode[];
  visitedNodes: GridNode[];
  executionTime: number; // in milliseconds
  nodesExplored: number;
  pathLength: number;
  algorithmName: string;
}


export interface AlgorithmStep {
  node: GridNode;
  action: "visit" | "path" | "skip";
  openSet?: GridNode[];
  closedSet?: GridNode[];
}


export interface AlgorithmConfig {
  algorithm: Algorithm;
  heuristic?: Heuristic;
  allowDiagonal: boolean;
  speed: number; // Animation delay in ms
}


export interface GameState {
  
  rows: number;
  cols: number;
  grid: GridNode[][];

  
  startPoint: Position | null;
  endPoint: Position | null;
  waypoints: Position[];

  
  currentTool: DrawTool;
  isDrawing: boolean;

  
  selectedAlgorithm: Algorithm;
  selectedHeuristic: Heuristic;
  allowDiagonal: boolean;
  animationSpeed: number;
  isRunning: boolean;
  isPaused: boolean;
  isStepMode: boolean;

  
  currentResult: AlgorithmResult | null;
  comparisonResults: Map<Algorithm, AlgorithmResult>;

  
  viewMode: ViewMode;
  selectedAlgorithmsForComparison: Algorithm[];

  
  history: GridNode[][][];
  historyIndex: number;
}


export type MazeAlgorithm =
  | "recursive-division"
  | "random"
  | "prims"
  | "dfs"
  | "cellular"
  | "binary-tree"
  | "sidewinder";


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


export interface Statistics {
  nodesVisited: number;
  pathLength: number;
  executionTime: number;
  currentStep: number;
  totalSteps: number;
  efficiency: number; // pathLength / nodesVisited
}


export type Theme = "light" | "dark";


export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  description: string;
  action: () => void;
}
