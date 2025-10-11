import type { GridNode, Position } from "@/types";

/**
 * Recursive Division Maze Algorithm
 * Divides the grid recursively with walls, leaving gaps for passages
 */
export function generateRecursiveDivisionMaze(
  grid: GridNode[][],
  startRow: number = 0,
  endRow: number = grid.length - 1,
  startCol: number = 0,
  endCol: number = grid[0].length - 1
): Position[] {
  const walls: Position[] = [];

  function divide(
    rowStart: number,
    rowEnd: number,
    colStart: number,
    colEnd: number,
    orientation: "horizontal" | "vertical"
  ) {
    if (rowEnd - rowStart < 1 || colEnd - colStart < 1) {
      return;
    }

    const horizontal = orientation === "horizontal";

    // Where to draw the wall
    const wallRow = horizontal
      ? Math.floor(Math.random() * (rowEnd - rowStart)) + rowStart + 1
      : 0;
    const wallCol = !horizontal
      ? Math.floor(Math.random() * (colEnd - colStart)) + colStart + 1
      : 0;

    // Where to create a passage
    const passageRow = horizontal
      ? wallRow
      : Math.floor(Math.random() * (rowEnd - rowStart + 1)) + rowStart;
    const passageCol = !horizontal
      ? wallCol
      : Math.floor(Math.random() * (colEnd - colStart + 1)) + colStart;

    // Draw the wall
    if (horizontal) {
      for (let col = colStart; col <= colEnd; col++) {
        if (col !== passageCol) {
          walls.push({ row: wallRow, col });
        }
      }
    } else {
      for (let row = rowStart; row <= rowEnd; row++) {
        if (row !== passageRow) {
          walls.push({ row, col: wallCol });
        }
      }
    }

    // Recursively divide the sub-chambers
    if (horizontal) {
      divide(rowStart, wallRow - 1, colStart, colEnd, chooseOrientation(rowStart, wallRow - 1, colStart, colEnd));
      divide(wallRow + 1, rowEnd, colStart, colEnd, chooseOrientation(wallRow + 1, rowEnd, colStart, colEnd));
    } else {
      divide(rowStart, rowEnd, colStart, wallCol - 1, chooseOrientation(rowStart, rowEnd, colStart, wallCol - 1));
      divide(rowStart, rowEnd, wallCol + 1, colEnd, chooseOrientation(rowStart, rowEnd, wallCol + 1, colEnd));
    }
  }

  function chooseOrientation(
    rowStart: number,
    rowEnd: number,
    colStart: number,
    colEnd: number
  ): "horizontal" | "vertical" {
    const width = colEnd - colStart;
    const height = rowEnd - rowStart;

    if (width > height) {
      return "vertical";
    } else if (height > width) {
      return "horizontal";
    } else {
      return Math.random() < 0.5 ? "horizontal" : "vertical";
    }
  }

  // Start the recursive division
  const orientation = chooseOrientation(startRow, endRow, startCol, endCol);
  divide(startRow, endRow, startCol, endCol, orientation);

  return walls;
}
