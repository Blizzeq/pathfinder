import type { Algorithm, GridNode, AlgorithmResult, Heuristic } from "@/types";
import { aStar } from "./astar";
import { dijkstra } from "./dijkstra";
import { bfs } from "./bfs";
import { dfs } from "./dfs";
import { greedy } from "./greedy";
import { bidirectional } from "./bidirectional";
import { resetGridForAlgorithm } from "@/lib/grid/gridUtils";

export interface RunAlgorithmConfig {
  algorithm: Algorithm;
  startNode: GridNode;
  endNode: GridNode;
  grid: GridNode[][];
  allowDiagonal: boolean;
  heuristic?: Heuristic;
}

/**
 * Run the specified algorithm and return the result
 */
export function runAlgorithm(config: RunAlgorithmConfig): AlgorithmResult {
  const {
    algorithm,
    startNode,
    endNode,
    grid,
    allowDiagonal,
    heuristic = "manhattan",
  } = config;

  // Reset grid before running
  const cleanGrid = resetGridForAlgorithm(grid);
  const cleanStart = cleanGrid[startNode.row][startNode.col];
  const cleanEnd = cleanGrid[endNode.row][endNode.col];

  const baseConfig = {
    startNode: cleanStart,
    endNode: cleanEnd,
    grid: cleanGrid,
    allowDiagonal,
  };

  switch (algorithm) {
    case "astar":
      return aStar({ ...baseConfig, heuristic });

    case "dijkstra":
      return dijkstra(baseConfig);

    case "bfs":
      return bfs(baseConfig);

    case "dfs":
      return dfs(baseConfig);

    case "greedy":
      return greedy({ ...baseConfig, heuristic });

    case "bidirectional":
      return bidirectional(baseConfig);

    default:
      throw new Error(`Unknown algorithm: ${algorithm}`);
  }
}

// Export individual algorithms
export { aStar, dijkstra, bfs, dfs, greedy, bidirectional };
