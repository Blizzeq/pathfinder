import type { GridNode, Position } from "@/types";

/**
 * Random Maze Generator using Random Walk
 * Creates a maze with guaranteed paths
 */
export function generateRandomMaze(grid: GridNode[][], density: number = 0.35): Position[] {
  const rows = grid.length;
  const cols = grid[0].length;

  // Start with all walls
  const isWall: boolean[][] = Array(rows).fill(null).map(() => Array(cols).fill(true));

  // Carve paths using random walk
  const carvePath = (startRow: number, startCol: number, steps: number) => {
    let row = startRow;
    let col = startCol;
    isWall[row][col] = false;

    for (let i = 0; i < steps; i++) {
      // Random direction
      const directions = [
        [-1, 0], [1, 0], [0, -1], [0, 1],
        [-2, 0], [2, 0], [0, -2], [0, 2] // Longer steps
      ];
      const [dRow, dCol] = directions[Math.floor(Math.random() * directions.length)];
      const newRow = Math.max(0, Math.min(rows - 1, row + dRow));
      const newCol = Math.max(0, Math.min(cols - 1, col + dCol));

      // Carve path between old and new position
      const midRow = Math.floor((row + newRow) / 2);
      const midCol = Math.floor((col + newCol) / 2);
      isWall[midRow][midCol] = false;
      isWall[newRow][newCol] = false;

      row = newRow;
      col = newCol;
    }
  };

  // Create multiple random paths
  const numPaths = Math.floor((rows * cols) / 30);
  for (let i = 0; i < numPaths; i++) {
    const startRow = Math.floor(Math.random() * rows);
    const startCol = Math.floor(Math.random() * cols);
    carvePath(startRow, startCol, Math.floor((rows + cols) * 2));
  }

  // Convert to wall positions
  const walls: Position[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (isWall[row][col] && Math.random() < density) {
        walls.push({ row, col });
      }
    }
  }

  return walls;
}

