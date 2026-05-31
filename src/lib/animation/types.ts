export type GraphNode = {
  id: string;
  label: string;
  x: number;
  y: number;
  state: "default" | "visiting" | "visited" | "active" | "path";
  distance?: number | string;
};

export type GraphEdge = {
  from: string;
  to: string;
  weight?: number;
  state: "default" | "visiting" | "visited" | "path";
};

export type GraphState = {
  nodes: GraphNode[];
  edges: GraphEdge[];
  queue?: string[];
  stack?: string[];
  priorityQueue?: Array<{ node: string; priority: number | string }>;
};

export type TreeNode = {
  id: string;
  value: number;
  x: number;
  y: number;
  state: "default" | "comparing" | "active" | "matched" | "inserted";
};

export type TreeEdge = {
  from: string;
  to: string;
  state: "default" | "active";
};

export type TreeState = {
  nodes: TreeNode[];
  edges: TreeEdge[];
  traversalOutput?: number[];
};

export type DPCell = {
  row: number;
  col: number;
  value: string | number;
  state: "default" | "active" | "comparing" | "selected" | "path";
};

export type DPState = {
  type: "1d" | "2d";
  rows: string[];
  cols: string[];
  cells: DPCell[][];
  memoMap?: Record<number, number>;
};

export type LRUNode = {
  key: string;
  value: string;
  state: "default" | "active" | "evicted" | "inserted";
};

export type LRUState = {
  capacity: number;
  hashmap: Record<string, string>;
  list: LRUNode[];
  hitOrMiss?: "hit" | "miss" | "eviction" | "update";
  activeKey?: string;
};

export type AnimationStep = {
  id: string;
  title: string;
  explanation: string;
  values: number[];
  activeRange?: [number, number];
  compareIndices: number[];
  swapIndices: number[];
  sortedIndices: number[];
  pivotIndex?: number;
  codeLine?: number;
  metadata?: Record<string, string>;
  pointers?: Array<{ index: number; label: string; color?: string }>;
  graphState?: GraphState;
  treeState?: TreeState;
  dpState?: DPState;
  lruState?: LRUState;
};
