import type { GraphNode, GraphEdge, GraphState } from "@/lib/animation/types";

export type NodeId = "A" | "B" | "C" | "D" | "E" | "F";

export const INITIAL_NODES: Array<{ id: NodeId; label: string; x: number; y: number }> = [
  { id: "A", label: "A", x: 100, y: 180 },
  { id: "B", label: "B", x: 240, y: 80 },
  { id: "C", label: "C", x: 240, y: 280 },
  { id: "D", label: "D", x: 400, y: 80 },
  { id: "E", label: "E", x: 400, y: 280 },
  { id: "F", label: "F", x: 540, y: 180 }
];

export const INITIAL_EDGES: Array<{ from: NodeId; to: NodeId; weight: number }> = [
  { from: "A", to: "B", weight: 4 },
  { from: "A", to: "C", weight: 2 },
  { from: "B", to: "C", weight: 1 },
  { from: "B", to: "D", weight: 5 },
  { from: "C", to: "D", weight: 8 },
  { from: "C", to: "E", weight: 10 },
  { from: "D", to: "E", weight: 2 },
  { from: "D", to: "F", weight: 6 },
  { from: "E", to: "F", weight: 3 }
];

export function buildAdjacencyList(edges: typeof INITIAL_EDGES) {
  const adj: Record<NodeId, Array<{ node: NodeId; weight: number }>> = {
    A: [],
    B: [],
    C: [],
    D: [],
    E: [],
    F: []
  };

  for (const edge of edges) {
    adj[edge.from].push({ node: edge.to, weight: edge.weight });
    adj[edge.to].push({ node: edge.from, weight: edge.weight });
  }

  // Sort neighbors alphabetically to make traversal consistent and predictable
  for (const key in adj) {
    adj[key as NodeId].sort((a, b) => a.node.localeCompare(b.node));
  }

  return adj;
}

export function createInitialGraphState(): GraphState {
  return {
    nodes: INITIAL_NODES.map((n) => ({
      ...n,
      state: "default",
      distance: "∞"
    })),
    edges: INITIAL_EDGES.map((e) => ({
      ...e,
      state: "default"
    }))
  };
}
