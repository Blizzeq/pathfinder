"use client";

import React, { memo } from "react";
import { motion } from "framer-motion";
import type { GridNode as GridNodeType } from "@/types";
import { cn } from "@/lib/utils/cn";

interface GridNodeProps {
  node: GridNodeType;
  onMouseDown: (row: number, col: number) => void;
  onMouseEnter: (row: number, col: number) => void;
  onMouseUp: () => void;
  size: number;
}

const GridNodeComponent: React.FC<GridNodeProps> = ({
  node,
  onMouseDown,
  onMouseEnter,
  onMouseUp,
  size,
}) => {
  const getNodeClassName = () => {
    // Priority: Start/End > Path > Visited > Other types
    if (node.type === "start") return "node-cell-start";
    if (node.type === "end") return "node-cell-end";
    if (node.isPath) return "node-cell-path";
    if (node.isVisited) return "node-cell-visited";
    if (node.type === "waypoint") return "node-cell-waypoint";
    if (node.type === "wall") return "node-cell-wall";
    if (node.type === "weighted") return "node-cell-weighted";
    if (node.type === "water") return "node-cell-water";
    return "node-cell-empty";
  };

  const getNodeIcon = () => {
    if (node.type === "start") return "S";
    if (node.type === "end") return "E";
    if (node.type === "waypoint") return "★";
    if (node.type === "weighted") return "▲";
    if (node.type === "water") return "~";
    return null;
  };

  const getAnimationVariants = () => {
    if (node.isPath) {
      return {
        initial: { scale: 0.3, opacity: 0 },
        animate: {
          scale: 1,
          opacity: 1,
          transition: {
            delay: (node.order || 0) * 0.03,
            duration: 0.3,
            ease: "easeOut",
          },
        },
      };
    }

    if (node.isVisited && !node.isPath) {
      return {
        initial: { scale: 0.3, opacity: 0 },
        animate: {
          scale: 1,
          opacity: 1,
          transition: {
            delay: (node.order || 0) * 0.02,
            duration: 0.2,
            ease: "easeOut",
          },
        },
      };
    }

    return {};
  };

  const shouldAnimate = node.isVisited || node.isPath;
  const icon = getNodeIcon();

  return shouldAnimate ? (
    <motion.div
      className={cn("node-cell", getNodeClassName())}
      style={{
        width: size,
        height: size,
        minWidth: size,
        minHeight: size,
      }}
      onMouseDown={() => onMouseDown(node.row, node.col)}
      onMouseEnter={() => onMouseEnter(node.row, node.col)}
      onMouseUp={onMouseUp}
      {...getAnimationVariants()}
    >
      {icon && (
        <span
          className="flex items-center justify-center w-full h-full text-xs font-bold select-none"
          style={{ fontSize: Math.max(size * 0.4, 8) }}
        >
          {icon}
        </span>
      )}
    </motion.div>
  ) : (
    <div
      className={cn("node-cell", getNodeClassName())}
      style={{
        width: size,
        height: size,
        minWidth: size,
        minHeight: size,
      }}
      onMouseDown={() => onMouseDown(node.row, node.col)}
      onMouseEnter={() => onMouseEnter(node.row, node.col)}
      onMouseUp={onMouseUp}
    >
      {icon && (
        <span
          className="flex items-center justify-center w-full h-full text-xs font-bold select-none"
          style={{ fontSize: Math.max(size * 0.4, 8) }}
        >
          {icon}
        </span>
      )}
    </div>
  );
};

// Memoize to prevent unnecessary re-renders
export const GridNode = memo(GridNodeComponent, (prevProps, nextProps) => {
  return (
    prevProps.node.type === nextProps.node.type &&
    prevProps.node.isVisited === nextProps.node.isVisited &&
    prevProps.node.isPath === nextProps.node.isPath &&
    prevProps.node.order === nextProps.node.order &&
    prevProps.size === nextProps.size
  );
});

GridNode.displayName = "GridNode";
