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

  // Initialize two queues
  const visitedNodes: GridNode[] = [];
  const queueFromStart: GridNode[] = [startNode];
  const queueFromEnd: GridNode[] = [endNode];

  // Track visited nodes from each direction
  const visitedFromStart = new Set<string>();
  const visitedFromEnd = new Set<string>();

  startNode.isVisited = true;
  endNode.isVisited = true;

  visitedFromStart.add(`${startNode.row},${startNode.col}`);
  visitedFromEnd.add(`${endNode.row},${endNode.col}`);

  let visitOrder = 0;
  let meetingNode: GridNode | null = null;

  // Alternate between searching from start and end
  while (queueFromStart.length > 0 || queueFromEnd.length > 0) {
    // Search from start
    if (queueFromStart.length > 0) {
      const currentNode = queueFromStart.shift()!;
      currentNode.order = visitOrder++;
      visitedNodes.push(currentNode);

      // Check if we met the other search
      const key = `${currentNode.row},${currentNode.col}`;
      if (visitedFromEnd.has(key)) {
        meetingNode = currentNode;
        break;
      }

      // Explore neighbors from start
      const neighbors = getNeighbors(currentNode, grid, allowDiagonal);
      for (const neighbor of neighbors) {
        const neighborKey = `${neighbor.row},${neighbor.col}`;
        if (!visitedFromStart.has(neighborKey)) {
          visitedFromStart.add(neighborKey);
          neighbor.parent = currentNode;
          queueFromStart.push(neighbor);

          // Check if we met the other search
          if (visitedFromEnd.has(neighborKey)) {
            meetingNode = neighbor;
            break;
          }
        }
      }

      if (meetingNode) break;
    }

    // Search from end
    if (queueFromEnd.length > 0) {
      const currentNode = queueFromEnd.shift()!;
      currentNode.order = visitOrder++;
      visitedNodes.push(currentNode);

      // Check if we met the other search
      const key = `${currentNode.row},${currentNode.col}`;
      if (visitedFromStart.has(key)) {
        meetingNode = currentNode;
        break;
      }

      // Explore neighbors from end (store in different property to avoid conflict)
      const neighbors = getNeighbors(currentNode, grid, allowDiagonal);
      for (const neighbor of neighbors) {
        const neighborKey = `${neighbor.row},${neighbor.col}`;
        if (!visitedFromEnd.has(neighborKey)) {
          visitedFromEnd.add(neighborKey);
          // For end search, we'll use a temporary marker
          if (!neighbor.parent) {
            // Store backward parent temporarily
            (neighbor as any).backParent = currentNode;
          }
          queueFromEnd.push(neighbor);

          // Check if we met the other search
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
    // Reconstruct path from start to meeting point
    const pathFromStart: GridNode[] = [];
    let current: GridNode | null = meetingNode;
    while (current) {
      pathFromStart.unshift(current);
      current = current.parent;
    }

    // Reconstruct path from meeting point to end
    const pathFromEnd: GridNode[] = [];
    current = (meetingNode as any).backParent;
    while (current) {
      pathFromEnd.push(current);
      current = (current as any).backParent;
    }

    // Combine paths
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

  // No path found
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
