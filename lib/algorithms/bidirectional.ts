import type { GridNode, AlgorithmResult } from "@/types";
import type { BaseAlgorithmConfig } from "./types";
import { getNeighbors, reconstructPath } from "@/lib/grid/gridUtils";

/**
 * Bidirectional Search Algorithm
 * Searches from both start and end simultaneously
 * Much faster than unidirectional search
 */
export function bidirectional(config: BaseAlgorithmConfig): AlgorithmResult {
  const { startNode, endNode, grid, allowDiagonal } = config;
  const startTime = performance.now();

  
  const visitedNodes: GridNode[] = [];
  const queueFromStart: GridNode[] = [startNode];
  const queueFromEnd: GridNode[] = [endNode];

  
  const visitedFromStart = new Set<string>();
  const visitedFromEnd = new Set<string>();

  startNode.isVisited = true;
  endNode.isVisited = true;

  visitedFromStart.add(`${startNode.row},${startNode.col}`);
  visitedFromEnd.add(`${endNode.row},${endNode.col}`);

  let visitOrder = 0;
  let meetingNode: GridNode | null = null;

  
  while (queueFromStart.length > 0 || queueFromEnd.length > 0) {
    
    if (queueFromStart.length > 0) {
      const currentNode = queueFromStart.shift()!;
      currentNode.order = visitOrder++;
      visitedNodes.push(currentNode);

      
      const key = `${currentNode.row},${currentNode.col}`;
      if (visitedFromEnd.has(key)) {
        meetingNode = currentNode;
        break;
      }

      
      const neighbors = getNeighbors(currentNode, grid, allowDiagonal);
      for (const neighbor of neighbors) {
        const neighborKey = `${neighbor.row},${neighbor.col}`;
        if (!visitedFromStart.has(neighborKey)) {
          visitedFromStart.add(neighborKey);
          neighbor.parent = currentNode;
          queueFromStart.push(neighbor);

          
          if (visitedFromEnd.has(neighborKey)) {
            meetingNode = neighbor;
            break;
          }
        }
      }

      if (meetingNode) break;
    }

    
    if (queueFromEnd.length > 0) {
      const currentNode = queueFromEnd.shift()!;
      currentNode.order = visitOrder++;
      visitedNodes.push(currentNode);

      
      const key = `${currentNode.row},${currentNode.col}`;
      if (visitedFromStart.has(key)) {
        meetingNode = currentNode;
        break;
      }

      
      const neighbors = getNeighbors(currentNode, grid, allowDiagonal);
      for (const neighbor of neighbors) {
        const neighborKey = `${neighbor.row},${neighbor.col}`;
        if (!visitedFromEnd.has(neighborKey)) {
          visitedFromEnd.add(neighborKey);
          
          if (!neighbor.parent) {
            
            (neighbor as any).backParent = currentNode;
          }
          queueFromEnd.push(neighbor);

          
          if (visitedFromStart.has(neighborKey)) {
            meetingNode = neighbor;
            break;
          }
        }
      }

      if (meetingNode) break;
    }
  }

  const endTime = performance.now();

  if (meetingNode) {
    
    const pathFromStart: GridNode[] = [];
    let current: GridNode | null = meetingNode;
    while (current) {
      pathFromStart.unshift(current);
      current = current.parent;
    }

    
    const pathFromEnd: GridNode[] = [];
    current = (meetingNode as any).backParent;
    while (current) {
      pathFromEnd.push(current);
      current = (current as any).backParent;
    }

    
    const path = [...pathFromStart, ...pathFromEnd];

    return {
      success: true,
      path,
      visitedNodes,
      executionTime: endTime - startTime,
      nodesExplored: visitedNodes.length,
      pathLength: path.length,
      algorithmName: "Bidirectional",
    };
  }

  
  return {
    success: false,
    path: [],
    visitedNodes,
    executionTime: endTime - startTime,
    nodesExplored: visitedNodes.length,
    pathLength: 0,
    algorithmName: "Bidirectional",
  };
}
