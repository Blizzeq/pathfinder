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

  
  const visitedNodes: GridNode[] = [];
  const openSet = new MinPriorityQueue();

  
  startNode.distance = 0;
  openSet.enqueue(startNode, 0);

  let visitOrder = 0;

  while (!openSet.isEmpty()) {
    const currentNode = openSet.dequeue();
    if (!currentNode) break;

    
    if (currentNode.isVisited) continue;

    
    currentNode.isVisited = true;
    currentNode.order = visitOrder++;
    visitedNodes.push(currentNode);

    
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

    
    const neighbors = getNeighbors(currentNode, grid, allowDiagonal);

    for (const neighbor of neighbors) {
      if (neighbor.isVisited) continue;

      
      const tentativeDistance = currentNode.distance + neighbor.weight;

      
      if (tentativeDistance < neighbor.distance) {
        neighbor.parent = currentNode;
        neighbor.distance = tentativeDistance;
        openSet.enqueue(neighbor, neighbor.distance);
      }
    }
  }

  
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
