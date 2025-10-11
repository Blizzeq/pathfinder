import type { GridNode, AlgorithmResult } from "@/types";
import type { BaseAlgorithmConfig } from "./types";
import { getNeighbors, reconstructPath } from "@/lib/grid/gridUtils";

/**
 * Depth-First Search Algorithm
 * Explores as far as possible along each branch before backtracking
 * Does not guarantee shortest path
 */
export function dfs(config: BaseAlgorithmConfig): AlgorithmResult {
  const { startNode, endNode, grid, allowDiagonal } = config;
  const startTime = performance.now();

  // Initialize
  const visitedNodes: GridNode[] = [];
  const stack: GridNode[] = [startNode];

  let visitOrder = 0;
  let foundEnd = false;
  let endNodeRef: GridNode | null = null;

  while (stack.length > 0) {
    const currentNode = stack.pop()!;

    // Skip if already visited
    if (currentNode.isVisited) continue;

    // Mark as visited
    currentNode.isVisited = true;
    currentNode.order = visitOrder++;
    visitedNodes.push(currentNode);

    // Check if we reached the end
    if (currentNode.row === endNode.row && currentNode.col === endNode.col) {
      foundEnd = true;
      endNodeRef = currentNode;
      break;
    }

    // Explore neighbors (in reverse order for DFS to maintain left-to-right priority)
    const neighbors = getNeighbors(currentNode, grid, allowDiagonal);

    for (let i = neighbors.length - 1; i >= 0; i--) {
      const neighbor = neighbors[i];
      if (!neighbor.isVisited) {
        neighbor.parent = currentNode;
        stack.push(neighbor);
      }
    }
  }

  const endTime = performance.now();

  if (foundEnd && endNodeRef) {
    const path = reconstructPath(endNodeRef);
    return {
      success: true,
      path,
      visitedNodes,
      executionTime: endTime - startTime,
      nodesExplored: visitedNodes.length,
      pathLength: path.length,
      algorithmName: "DFS",
    };
  }

  // No path found
  return {
    success: false,
    path: [],
    visitedNodes,
    executionTime: endTime - startTime,
    nodesExplored: visitedNodes.length,
    pathLength: 0,
    algorithmName: "DFS",
  };
}
