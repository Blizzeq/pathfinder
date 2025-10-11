import type { GridNode, AlgorithmResult, Heuristic } from "@/types";

/**
 * Base configuration for all algorithms
 */
export interface BaseAlgorithmConfig {
  startNode: GridNode;
  endNode: GridNode;
  grid: GridNode[][];
  allowDiagonal: boolean;
}

/**
 * Configuration for algorithms that use heuristics (A*, Greedy)
 */
export interface HeuristicAlgorithmConfig extends BaseAlgorithmConfig {
  heuristic: Heuristic;
}

/**
 * Priority queue node for algorithms
 */
export interface PriorityQueueNode {
  node: GridNode;
  priority: number;
}

/**
 * Min-heap priority queue implementation
 */
export class MinPriorityQueue {
  private heap: PriorityQueueNode[] = [];

  enqueue(node: GridNode, priority: number): void {
    this.heap.push({ node, priority });
    this.bubbleUp(this.heap.length - 1);
  }

  dequeue(): GridNode | null {
    if (this.heap.length === 0) return null;
    if (this.heap.length === 1) return this.heap.pop()!.node;

    const min = this.heap[0].node;
    this.heap[0] = this.heap.pop()!;
    this.bubbleDown(0);
    return min;
  }

  isEmpty(): boolean {
    return this.heap.length === 0;
  }

  private bubbleUp(index: number): void {
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      if (this.heap[index].priority >= this.heap[parentIndex].priority) break;

      [this.heap[index], this.heap[parentIndex]] = [
        this.heap[parentIndex],
        this.heap[index],
      ];
      index = parentIndex;
    }
  }

  private bubbleDown(index: number): void {
    while (true) {
      let minIndex = index;
      const leftChild = 2 * index + 1;
      const rightChild = 2 * index + 2;

      if (
        leftChild < this.heap.length &&
        this.heap[leftChild].priority < this.heap[minIndex].priority
      ) {
        minIndex = leftChild;
      }

      if (
        rightChild < this.heap.length &&
        this.heap[rightChild].priority < this.heap[minIndex].priority
      ) {
        minIndex = rightChild;
      }

      if (minIndex === index) break;

      [this.heap[index], this.heap[minIndex]] = [
        this.heap[minIndex],
        this.heap[index],
      ];
      index = minIndex;
    }
  }
}
