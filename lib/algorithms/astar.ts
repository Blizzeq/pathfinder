import type { GridNode, AlgorithmResult, Position } from "@/types";
import type { HeuristicAlgorithmConfig } from "./types";
import { MinPriorityQueue } from "./types";
import { getNeighbors, reconstructPath } from "@/lib/grid/gridUtils";
import { getHeuristicFunction } from "@/lib/utils/heuristics";

/**
 * A* Pathfinding Algorithm
 * Uses both actual distance (g) and heuristic (h) to find optimal path
 * f(n) = g(n) + h(n)
 */
export function aStar(config: HeuristicAlgorithmConfig): AlgorithmResult {
  const { startNode, endNode, grid, allowDiagonal, heuristic } = config;
  const startTime = performance.now();

  // Initialize
  const visitedNodes: GridNode[] = [];
  const openSet = new MinPriorityQueue();
  const heuristicFn = getHeuristicFunction(heuristic);

  // Set start node values
  startNode.distance = 0;
  startNode.heuristic = heuristicFn(
    { row: startNode.row, col: startNode.col },
    { row: endNode.row, col: endNode.col }
  );
  startNode.totalCost = startNode.heuristic;

  openSet.enqueue(startNode, startNode.totalCost);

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
        algorithmName: "A*",
      };
    }

    // Explore neighbors
    const neighbors = getNeighbors(currentNode, grid, allowDiagonal);

    for (const neighbor of neighbors) {
      if (neighbor.isVisited) continue;

      // Calculate tentative g score (distance from start)
      const tentativeGScore = currentNode.distance + neighbor.weight;

      // If this path to neighbor is better than any previous one
      if (tentativeGScore < neighbor.distance) {
        neighbor.parent = currentNode;
        neighbor.distance = tentativeGScore;
        neighbor.heuristic = heuristicFn(
          { row: neighbor.row, col: neighbor.col },
          { row: endNode.row, col: endNode.col }
        );
        neighbor.totalCost = neighbor.distance + neighbor.heuristic;

        openSet.enqueue(neighbor, neighbor.totalCost);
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
    algorithmName: "A*",
  };
}
