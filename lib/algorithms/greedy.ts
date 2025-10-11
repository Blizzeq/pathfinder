import type { GridNode, AlgorithmResult } from "@/types";
import type { HeuristicAlgorithmConfig } from "./types";
import { MinPriorityQueue } from "./types";
import { getNeighbors, reconstructPath } from "@/lib/grid/gridUtils";
import { getHeuristicFunction } from "@/lib/utils/heuristics";

/**
 * Greedy Best-First Search Algorithm
 * Always moves toward goal based on heuristic alone
 * Fast but doesn't guarantee shortest path
 */
export function greedy(config: HeuristicAlgorithmConfig): AlgorithmResult {
  const { startNode, endNode, grid, allowDiagonal, heuristic } = config;
  const startTime = performance.now();

  // Initialize
  const visitedNodes: GridNode[] = [];
  const openSet = new MinPriorityQueue();
  const heuristicFn = getHeuristicFunction(heuristic);

  // Set start node heuristic
  startNode.heuristic = heuristicFn(
    { row: startNode.row, col: startNode.col },
    { row: endNode.row, col: endNode.col }
  );

  openSet.enqueue(startNode, startNode.heuristic);

  let visitOrder = 0;

  while (!openSet.isEmpty()) {
    const currentNode = openSet.dequeue();
    if (!currentNode) break;

    // Skip if already visited
    if (currentNode.isVisited) continue;

    // Mark as visited
    currentNode.isVisited = true;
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
        algorithmName: "Greedy Best-First",
      };
    }

    // Explore neighbors
    const neighbors = getNeighbors(currentNode, grid, allowDiagonal);

    for (const neighbor of neighbors) {
      if (neighbor.isVisited) continue;

      // Only set parent if not already set
      if (!neighbor.parent) {
        neighbor.parent = currentNode;
        neighbor.heuristic = heuristicFn(
          { row: neighbor.row, col: neighbor.col },
          { row: endNode.row, col: endNode.col }
        );
        openSet.enqueue(neighbor, neighbor.heuristic);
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
    algorithmName: "Greedy Best-First",
  };
}
