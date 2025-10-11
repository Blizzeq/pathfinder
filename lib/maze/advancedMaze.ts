import type { GridNode, Position } from "@/types";

/**
 * Prim's Algorithm for Maze Generation
 * Creates a perfect maze with guaranteed solution
 */
export function generatePrimsMaze(grid: GridNode[][]): Position[] {
  const rows = grid.length;
  const cols = grid[0].length;

  // Start with all walls
  const isWall: boolean[][] = Array(rows).fill(null).map(() => Array(cols).fill(true));
  const visited: boolean[][] = Array(rows).fill(null).map(() => Array(cols).fill(false));

  // Start from random cell
  const startRow = Math.floor(Math.random() * Math.floor(rows / 2)) * 2 + 1;
  const startCol = Math.floor(Math.random() * Math.floor(cols / 2)) * 2 + 1;

  visited[startRow][startCol] = true;
  isWall[startRow][startCol] = false;

  // Frontier walls
  const walls: { row: number; col: number; from: { row: number; col: number } }[] = [];

  const addWalls = (row: number, col: number) => {
    const directions = [
      [-2, 0], [2, 0], [0, -2], [0, 2]
    ];

    for (const [dRow, dCol] of directions) {
      const newRow = row + dRow;
      const newCol = col + dCol;

      if (newRow > 0 && newRow < rows - 1 && newCol > 0 && newCol < cols - 1 && !visited[newRow][newCol]) {
        walls.push({
          row: newRow,
          col: newCol,
          from: { row, col }
        });
      }
    }
  };

  addWalls(startRow, startCol);

  // Process walls
  while (walls.length > 0) {
    const randomIndex = Math.floor(Math.random() * walls.length);
    const wall = walls.splice(randomIndex, 1)[0];

    if (!visited[wall.row][wall.col]) {
      visited[wall.row][wall.col] = true;
      isWall[wall.row][wall.col] = false;

      // Carve path between cells
      const midRow = Math.floor((wall.row + wall.from.row) / 2);
      const midCol = Math.floor((wall.col + wall.from.col) / 2);
      isWall[midRow][midCol] = false;

      addWalls(wall.row, wall.col);
    }
  }

  // Convert to wall positions
  const wallPositions: Position[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (isWall[row][col]) {
        wallPositions.push({ row, col });
      }
    }
  }

  return wallPositions;
}

/**
 * Recursive Backtracking (DFS) Maze Generation
 * Creates a perfect maze with long corridors
 */
export function generateDFSMaze(grid: GridNode[][]): Position[] {
  const rows = grid.length;
  const cols = grid[0].length;

  // Start with all walls
  const isWall: boolean[][] = Array(rows).fill(null).map(() => Array(cols).fill(true));
  const visited: boolean[][] = Array(rows).fill(null).map(() => Array(cols).fill(false));

  const carve = (row: number, col: number) => {
    visited[row][col] = true;
    isWall[row][col] = false;

    // Randomize directions
    const directions = [
      [-2, 0], [2, 0], [0, -2], [0, 2]
    ];

    // Shuffle directions
    for (let i = directions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [directions[i], directions[j]] = [directions[j], directions[i]];
    }

    for (const [dRow, dCol] of directions) {
      const newRow = row + dRow;
      const newCol = col + dCol;

      if (newRow > 0 && newRow < rows - 1 && newCol > 0 && newCol < cols - 1 && !visited[newRow][newCol]) {
        // Carve path
        const midRow = row + dRow / 2;
        const midCol = col + dCol / 2;
        isWall[midRow][midCol] = false;

        carve(newRow, newCol);
      }
    }
  };

  // Start from center
  const startRow = Math.floor(rows / 2);
  const startCol = Math.floor(cols / 2);
  carve(startRow % 2 === 0 ? startRow + 1 : startRow, startCol % 2 === 0 ? startCol + 1 : startCol);

  // Convert to wall positions
  const wallPositions: Position[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (isWall[row][col]) {
        wallPositions.push({ row, col });
      }
    }
  }

  return wallPositions;
}

/**
 * Cellular Automata Maze Generation
 * Creates organic, cave-like mazes
 */
export function generateCellularMaze(grid: GridNode[][]): Position[] {
  const rows = grid.length;
  const cols = grid[0].length;

  // Initialize with random walls
  let cells: boolean[][] = Array(rows).fill(null).map(() =>
    Array(cols).fill(null).map(() => Math.random() < 0.45)
  );

  // Run cellular automata iterations
  const iterations = 4;
  for (let iter = 0; iter < iterations; iter++) {
    const newCells: boolean[][] = Array(rows).fill(null).map(() => Array(cols).fill(false));

    for (let row = 1; row < rows - 1; row++) {
      for (let col = 1; col < cols - 1; col++) {
        // Count alive neighbors
        let aliveNeighbors = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            if (cells[row + dr]?.[col + dc]) aliveNeighbors++;
          }
        }

        // Apply rules: cell survives if 4-5 neighbors, born if 3 neighbors
        if (cells[row][col]) {
          newCells[row][col] = aliveNeighbors >= 4;
        } else {
          newCells[row][col] = aliveNeighbors >= 5;
        }
      }
    }

    cells = newCells;
  }

  // Ensure borders are open for pathfinding
  for (let row = 0; row < rows; row++) {
    cells[row][0] = false;
    cells[row][cols - 1] = false;
  }
  for (let col = 0; col < cols; col++) {
    cells[0][col] = false;
    cells[rows - 1][col] = false;
  }

  // Convert to wall positions
  const wallPositions: Position[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (cells[row][col]) {
        wallPositions.push({ row, col });
      }
    }
  }

  return wallPositions;
}

/**
 * Binary Tree Maze Generation
 * Creates a maze with diagonal bias
 */
export function generateBinaryTreeMaze(grid: GridNode[][]): Position[] {
  const rows = grid.length;
  const cols = grid[0].length;

  const isWall: boolean[][] = Array(rows).fill(null).map(() => Array(cols).fill(true));

  // Carve paths
  for (let row = 0; row < rows; row += 2) {
    for (let col = 0; col < cols; col += 2) {
      isWall[row][col] = false;

      // Randomly carve either north or east
      const carveEast = col < cols - 2 && (row === 0 || Math.random() < 0.5);

      if (carveEast) {
        if (col + 1 < cols) isWall[row][col + 1] = false;
      } else {
        if (row - 1 >= 0) isWall[row - 1][col] = false;
      }
    }
  }

  // Convert to wall positions
  const wallPositions: Position[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (isWall[row][col]) {
        wallPositions.push({ row, col });
      }
    }
  }

  return wallPositions;
}

/**
 * Sidewinder Maze Generation
 * Similar to Binary Tree but creates horizontal corridors
 */
export function generateSidewinderMaze(grid: GridNode[][]): Position[] {
  const rows = grid.length;
  const cols = grid[0].length;

  const isWall: boolean[][] = Array(rows).fill(null).map(() => Array(cols).fill(true));

  for (let row = 0; row < rows; row += 2) {
    let runStart = 0;

    for (let col = 0; col < cols; col += 2) {
      isWall[row][col] = false;

      const carveEast = col < cols - 2 && (row === 0 || Math.random() < 0.5);

      if (carveEast) {
        // Extend run
        if (col + 1 < cols) isWall[row][col + 1] = false;
      } else {
        // Close run and carve north
        const runCol = runStart + Math.floor(Math.random() * ((col - runStart) / 2 + 1)) * 2;
        if (row - 1 >= 0 && runCol < cols) {
          isWall[row - 1][runCol] = false;
        }
        runStart = col + 2;
      }
    }
  }

  // Convert to wall positions
  const wallPositions: Position[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (isWall[row][col]) {
        wallPositions.push({ row, col });
      }
    }
  }

  return wallPositions;
}
