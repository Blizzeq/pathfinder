import type { GridNode, AlgorithmResult } from "@/types";
import type { BaseAlgorithmConfig } from "./types";
import { getNeighbors, reconstructPath } from "@/lib/grid/gridUtils";

/**
 * Breadth-First Search Algorithm
 * Explores all neighbors at current depth before moving to next level
 * Guarantees shortest path in unweighted graphs
 */
export function bfs(config: BaseAlgorithmConfig): AlgorithmResult {
  const { startNode, endNode, grid, allowDiagonal } = config;
  const startTime = performance.now();

  // Initialize
  const visitedNodes: GridNode[] = [];
  const queue: GridNode[] = [startNode];

  startNode.isVisited = true;
  startNode.distance = 0;

  let visitOrder = 0;

  while (queue.length > 0) {
    const currentNode = queue.shift()!;
    currentNode.order = visitOrder++;
    visitedNodes.push(currentNode);

    // Check if we reached the end
    if (currentNode.row === endNode.row && currentNode.col === endNode.col) {
      const path = reconstructPath(currentNode);
      const endTime = performance.now();

      return {
        success: true,
        path,
        visitedNodes,
        executionTime: endTime - startTime,
        nodesExplored: visitedNodes.length,
        pathLength: path.length,
        algorithmName: "BFS",
      };
    }

    // Explore neighbors
    const neighbors = getNeighbors(currentNode, grid, allowDiagonal);

    for (const neighbor of neighbors) {
      if (!neighbor.isVisited) {
        neighbor.isVisited = true;
        neighbor.parent = currentNode;
        neighbor.distance = currentNode.distance + 1;
        queue.push(neighbor);
      }
    }
  }

  // No path found
  const endTime = performance.now();
  return {
    success: false,
    path: [],
    visitedNodes,
    executionTime: endTime - startTime,
    nodesExplored: visitedNodes.length,
    pathLength: 0,
    algorithmName: "BFS",
  };
}
