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
};
