import type { GridNode, AlgorithmResult } from "@/types";
import type { BaseAlgorithmConfig } from "./types";
import { MinPriorityQueue } from "./types";
import { getNeighbors, reconstructPath } from "@/lib/grid/gridUtils";

/**
 * Dijkstra's Pathfinding Algorithm
 * Explores nodes in order of their distance from start
 * Guarantees shortest path
 */
export function dijkstra(config: BaseAlgorithmConfig): AlgorithmResult {
  const { startNode, endNode, grid, allowDiagonal } = config;
  const startTime = performance.now();

  // Initialize
  const visitedNodes: GridNode[] = [];
  const openSet = new MinPriorityQueue();

  // Set start node distance
  startNode.distance = 0;
  openSet.enqueue(startNode, 0);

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
        algorithmName: "Dijkstra",
      };
    }

    // Explore neighbors
    const neighbors = getNeighbors(currentNode, grid, allowDiagonal);

    for (const neighbor of neighbors) {
      if (neighbor.isVisited) continue;

      // Calculate tentative distance
      const tentativeDistance = currentNode.distance + neighbor.weight;

      // If this path is better than any previous one
      if (tentativeDistance < neighbor.distance) {
        neighbor.parent = currentNode;
        neighbor.distance = tentativeDistance;
        openSet.enqueue(neighbor, neighbor.distance);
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
    algorithmName: "Dijkstra",
  };
}
