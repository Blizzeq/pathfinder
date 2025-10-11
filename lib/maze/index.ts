import type { GridNode, Position, MazeAlgorithm } from "@/types";
import { generateRecursiveDivisionMaze } from "./recursiveDivision";
import { generateRandomMaze } from "./randomMaze";
import {
  generatePrimsMaze,
  generateDFSMaze,
  generateCellularMaze,
  generateBinaryTreeMaze,
  generateSidewinderMaze,
} from "./advancedMaze";

export function generateMaze(
  grid: GridNode[][],
  algorithm: MazeAlgorithm
): Position[] {
  switch (algorithm) {
    case "recursive-division":
      return generateRecursiveDivisionMaze(grid);
    case "random":
      return generateRandomMaze(grid);
    case "prims":
      return generatePrimsMaze(grid);
    case "dfs":
      return generateDFSMaze(grid);
    case "cellular":
      return generateCellularMaze(grid);
    case "binary-tree":
      return generateBinaryTreeMaze(grid);
    case "sidewinder":
      return generateSidewinderMaze(grid);
    default:
      return generateRandomMaze(grid);
  }
}

export {
  generateRecursiveDivisionMaze,
  generateRandomMaze,
  generatePrimsMaze,
  generateDFSMaze,
  generateCellularMaze,
  generateBinaryTreeMaze,
  generateSidewinderMaze,
};
