import type { GridNode, Position, NodeType } from "@/types";
import { NORMAL_WEIGHT } from "@/lib/utils/constants";

/**
 * Create a new node with default values
 */
export function createNode(row: number, col: number): GridNode {
  return {
    row,
    col,
    type: "empty",
    weight: NORMAL_WEIGHT,
    isVisited: false,
    isPath: false,
    distance: Infinity,
    heuristic: 0,
    totalCost: Infinity,
    parent: null,
  };
}

/**
 * Create a new grid with given dimensions
 */
export function createGrid(rows: number, cols: number): GridNode[][] {
  const grid: GridNode[][] = [];
  for (let row = 0; row < rows; row++) {
    const currentRow: GridNode[] = [];
    for (let col = 0; col < cols; col++) {
      currentRow.push(createNode(row, col));
    }
    grid.push(currentRow);
  }
  return grid;
}

/**
 * Deep clone a grid
 */
export function cloneGrid(grid: GridNode[][]): GridNode[][] {
  return grid.map((row) =>
    row.map((node) => ({
      ...node,
      parent: null, // Don't clone parent references
    }))
  );
}

/**
 * Reset grid for new algorithm run (clear visited, path, distances)
 */
export function resetGridForAlgorithm(grid: GridNode[][]): GridNode[][] {
  return grid.map((row) =>
    row.map((node) => ({
      ...node,
      isVisited: false,
      isPath: false,
      distance: Infinity,
      heuristic: 0,
      totalCost: Infinity,
      parent: null,
      order: undefined,
    }))
  );
}

/**
 * Clear all nodes except walls
 */
export function clearGrid(grid: GridNode[][]): GridNode[][] {
  return grid.map((row) =>
    row.map((node) => ({
      ...node,
      type: "empty",
      weight: NORMAL_WEIGHT,
      isVisited: false,
      isPath: false,
      distance: Infinity,
      heuristic: 0,
      totalCost: Infinity,
      parent: null,
      order: undefined,
    }))
  );
}

/**
 * Get neighbors of a node (4 or 8 directions)
 */
export function getNeighbors(
  node: GridNode,
  grid: GridNode[][],
  allowDiagonal: boolean = false
): GridNode[] {
  const neighbors: GridNode[] = [];
  const { row, col } = node;
  const rows = grid.length;
  const cols = grid[0].length;

  // Four directions (up, right, down, left)
  const directions = [
    [-1, 0], // up
    [0, 1], // right
    [1, 0], // down
    [0, -1], // left
  ];

  // Add diagonal directions if allowed
  if (allowDiagonal) {
    directions.push(
      [-1, -1], // up-left
      [-1, 1], // up-right
      [1, 1], // down-right
      [1, -1] // down-left
    );
  }

  for (const [dr, dc] of directions) {
    const newRow = row + dr;
    const newCol = col + dc;

    // Check bounds
    if (newRow >= 0 && newRow < rows && newCol >= 0 && newCol < cols) {
      const neighbor = grid[newRow][newCol];
      // Don't include walls as neighbors
      if (neighbor.type !== "wall") {
        neighbors.push(neighbor);
      }
    }
  }

  return neighbors;
}

/**
 * Check if two positions are equal
 */
export function positionsEqual(pos1: Position, pos2: Position): boolean {
  return pos1.row === pos2.row && pos1.col === pos2.col;
}

/**
 * Find node in grid by position
 */
export function findNode(grid: GridNode[][], position: Position): GridNode | null {
  if (
    position.row >= 0 &&
    position.row < grid.length &&
    position.col >= 0 &&
    position.col < grid[0].length
  ) {
    return grid[position.row][position.col];
  }
  return null;
}

/**
 * Update node type in grid
 */
export function updateNodeType(
  grid: GridNode[][],
  position: Position,
  type: NodeType,
  weight: number = NORMAL_WEIGHT
): GridNode[][] {
  const newGrid = cloneGrid(grid);
  const node = findNode(newGrid, position);
  if (node) {
    node.type = type;
    node.weight = weight;
  }
  return newGrid;
}

/**
 * Reconstruct path from end node to start node
 */
export function reconstructPath(endNode: GridNode): GridNode[] {
  const path: GridNode[] = [];
  let currentNode: GridNode | null = endNode;

  while (currentNode !== null) {
    path.unshift(currentNode);
    currentNode = currentNode.parent;
  }

  return path;
}

/**
 * Check if a position is within grid bounds
 */
export function isInBounds(position: Position, rows: number, cols: number): boolean {
  return (
    position.row >= 0 &&
    position.row < rows &&
    position.col >= 0 &&
    position.col < cols
  );
}
