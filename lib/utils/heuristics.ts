import type { Position, Heuristic } from "@/types";

/**
 * Manhattan distance (L1 norm) - for 4-directional movement
 * |x1 - x2| + |y1 - y2|
 */
export function manhattanDistance(pos1: Position, pos2: Position): number {
  return Math.abs(pos1.row - pos2.row) + Math.abs(pos1.col - pos2.col);
}

/**
 * Euclidean distance (L2 norm) - straight line distance
 * sqrt((x1 - x2)^2 + (y1 - y2)^2)
 */
export function euclideanDistance(pos1: Position, pos2: Position): number {
  const dx = pos1.row - pos2.row;
  const dy = pos1.col - pos2.col;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Chebyshev distance (L∞ norm) - for 8-directional movement
 * max(|x1 - x2|, |y1 - y2|)
 */
export function chebyshevDistance(pos1: Position, pos2: Position): number {
  return Math.max(
    Math.abs(pos1.row - pos2.row),
    Math.abs(pos1.col - pos2.col)
  );
}

/**
 * Get heuristic function by name
 */
export function getHeuristicFunction(
  heuristic: Heuristic
): (pos1: Position, pos2: Position) => number {
  switch (heuristic) {
    case "manhattan":
      return manhattanDistance;
    case "euclidean":
      return euclideanDistance;
    case "chebyshev":
      return chebyshevDistance;
    default:
      return manhattanDistance;
  }
}
