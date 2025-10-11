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

  
  const visitedNodes: GridNode[] = [];
  const openSet = new MinPriorityQueue();
  const heuristicFn = getHeuristicFunction(heuristic);

  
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
        algorithmName: "A*",
      };
    }

    
    const neighbors = getNeighbors(currentNode, grid, allowDiagonal);

    for (const neighbor of neighbors) {
      if (neighbor.isVisited) continue;

      
      const tentativeGScore = currentNode.distance + neighbor.weight;

      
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
