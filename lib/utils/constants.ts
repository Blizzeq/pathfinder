import type { AlgorithmMetadata } from "@/types";

// Default grid dimensions
export const DEFAULT_ROWS = 20;
export const DEFAULT_COLS = 40;

// Node weights
export const NORMAL_WEIGHT = 1;
export const WEIGHTED_NODE_WEIGHT = 5;
export const WATER_NODE_WEIGHT = 10;

// Animation speeds (in ms delay between steps)
export const SPEED_PRESETS = {
  slow: 30,
  normal: 15,
  fast: 5,
} as const;

// Algorithm metadata
export const ALGORITHM_INFO: Record<string, AlgorithmMetadata> = {
  astar: {
    id: "astar",
    name: "A* Search",
    description:
      "A* uses both the actual distance from start and estimated distance to goal (heuristic) to find the optimal path efficiently.",
    timeComplexity: "O(b^d)",
    spaceComplexity: "O(b^d)",
    guaranteesShortestPath: true,
    usesHeuristic: true,
    pros: [
      "Finds shortest path",
      "Very efficient with good heuristic",
      "Widely used in games and robotics",
      "Optimal and complete",
    ],
    cons: [
      "Requires good heuristic function",
      "Can use significant memory",
      "Performance depends on heuristic quality",
    ],
  },
  dijkstra: {
    id: "dijkstra",
    name: "Dijkstra's Algorithm",
    description:
      "Dijkstra's algorithm explores nodes in order of their distance from the start, guaranteeing the shortest path.",
    timeComplexity: "O((V + E) log V)",
    spaceComplexity: "O(V)",
    guaranteesShortestPath: true,
    usesHeuristic: false,
    pros: [
      "Always finds shortest path",
      "Works with weighted graphs",
      "Complete and optimal",
      "Well-established algorithm",
    ],
    cons: [
      "Explores many unnecessary nodes",
      "Slower than A* with heuristic",
      "Not efficient for large graphs",
    ],
  },
  bfs: {
    id: "bfs",
    name: "Breadth-First Search",
    description:
      "BFS explores all neighbors at the current depth before moving to the next level, finding the shortest path in unweighted graphs.",
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V)",
    guaranteesShortestPath: true,
    usesHeuristic: false,
    pros: [
      "Simple and easy to understand",
      "Finds shortest path in unweighted graphs",
      "Complete algorithm",
      "Good for exploring nearby nodes",
    ],
    cons: [
      "Explores many unnecessary nodes",
      "Not optimal for weighted graphs",
      "Can use significant memory",
    ],
  },
  dfs: {
    id: "dfs",
    name: "Depth-First Search",
    description:
      "DFS explores as far as possible along each branch before backtracking. Does not guarantee shortest path.",
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V)",
    guaranteesShortestPath: false,
    usesHeuristic: false,
    pros: [
      "Memory efficient",
      "Simple implementation",
      "Good for exploring entire graph",
      "Fast for some graph structures",
    ],
    cons: [
      "Does not find shortest path",
      "Can get stuck in deep paths",
      "Not optimal for pathfinding",
    ],
  },
  greedy: {
    id: "greedy",
    name: "Greedy Best-First Search",
    description:
      "Greedy algorithm always moves toward the goal based on heuristic alone. Fast but doesn't guarantee shortest path.",
    timeComplexity: "O(b^m)",
    spaceComplexity: "O(b^m)",
    guaranteesShortestPath: false,
    usesHeuristic: true,
    pros: [
      "Very fast in many cases",
      "Uses heuristic to guide search",
      "Memory efficient",
      "Good for finding any path quickly",
    ],
    cons: [
      "Does not guarantee shortest path",
      "Can get stuck in local minima",
      "Quality depends on heuristic",
    ],
  },
  bidirectional: {
    id: "bidirectional",
    name: "Bidirectional Search",
    description:
      "Searches simultaneously from start and goal, meeting in the middle. Can be much faster than unidirectional search.",
    timeComplexity: "O(b^(d/2))",
    spaceComplexity: "O(b^(d/2))",
    guaranteesShortestPath: true,
    usesHeuristic: false,
    pros: [
      "Much faster than unidirectional",
      "Finds shortest path",
      "Efficient memory usage",
      "Great for large graphs",
    ],
    cons: [
      "More complex implementation",
      "Requires both start and end points",
      "Needs to coordinate two searches",
    ],
  },
};

// Colors for different algorithms in comparison view
export const ALGORITHM_COLORS = {
  astar: "hsl(217, 91%, 60%)",
  dijkstra: "hsl(142, 71%, 45%)",
  bfs: "hsl(271, 81%, 56%)",
  dfs: "hsl(0, 72%, 51%)",
  greedy: "hsl(45, 93%, 47%)",
  bidirectional: "hsl(199, 89%, 48%)",
} as const;
