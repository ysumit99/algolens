import type { AnimationStep, GraphState, GraphNode, GraphEdge } from "@/lib/animation/types";
import { buildAdjacencyList, createInitialGraphState, NodeId, INITIAL_NODES, INITIAL_EDGES } from "./graphHelper";

export function createDFSSteps(values: number[]): AnimationStep[] {
  const startChar = values[0] ? String.fromCharCode(values[0]) : "A";
  const startNode = (["A", "B", "C", "D", "E", "F"].includes(startChar) ? startChar : "A") as NodeId;

  const steps: AnimationStep[] = [];
  const adj = buildAdjacencyList(INITIAL_EDGES);

  function cloneGraph(state: GraphState): GraphState {
    return {
      nodes: state.nodes.map((n) => ({ ...n })),
      edges: state.edges.map((e) => ({ ...e })),
      queue: state.queue ? [...state.queue] : [],
      stack: state.stack ? [...state.stack] : [],
      priorityQueue: state.priorityQueue ? [...state.priorityQueue] : []
    };
  }

  let stepIdCount = 0;
  function addStep(
    title: string,
    explanation: string,
    codeLine: number,
    graphState: GraphState,
    metadata?: Record<string, string>
  ) {
    steps.push({
      id: `dfs-${stepIdCount++}`,
      title,
      explanation,
      values: [startNode.charCodeAt(0)],
      compareIndices: [],
      swapIndices: [],
      sortedIndices: [],
      codeLine,
      metadata: {
        "Start Node": startNode,
        "Visited Order": visitedOrder.join(" → ") || "None",
        ...metadata
      },
      graphState: cloneGraph(graphState)
    });
  }

  const graphState = createInitialGraphState();
  graphState.stack = [];

  const visited = new Set<NodeId>();
  const visitedOrder: NodeId[] = [];

  // Step 1: Initial state
  addStep(
    "Initialize DFS",
    `We start the Depth-First Search traversal at Node ${startNode}. The recursion stack is empty and all nodes are unvisited.`,
    1,
    graphState
  );

  function dfsVisit(u: NodeId, parent: NodeId | null) {
    visited.add(u);
    visitedOrder.push(u);
    graphState.stack!.push(u);

    const uNodeObj = graphState.nodes.find((n) => n.id === u);
    if (uNodeObj) {
      uNodeObj.state = "active";
      uNodeObj.distance = visitedOrder.length; // Visited order step
    }

    if (parent) {
      const edgeObj = graphState.edges.find(
        (e) => (e.from === parent && e.to === u) || (e.from === u && e.to === parent)
      );
      if (edgeObj) {
        edgeObj.state = "visiting";
      }
    }

    addStep(
      `Visit Node ${u}`,
      `Push node ${u} to recursion stack, mark it as active, and add to visited list.`,
      2,
      graphState,
      { Stack: graphState.stack!.join(" → ") }
    );

    if (parent) {
      const edgeObj = graphState.edges.find(
        (e) => (e.from === parent && e.to === u) || (e.from === u && e.to === parent)
      );
      if (edgeObj) {
        edgeObj.state = "visited"; // Finalize DFS tree edge
      }
    }

    const neighbors = adj[u];
    for (const nbr of neighbors) {
      const v = nbr.node;
      const vNodeObj = graphState.nodes.find((n) => n.id === v);

      if (!visited.has(v)) {
        addStep(
          `Explore Edge ${u}—${v}`,
          `Node ${v} is unvisited. Recurse deeper along edge ${u}—${v}.`,
          3,
          graphState,
          { Stack: graphState.stack!.join(" → ") }
        );
        dfsVisit(v, u);
      } else {
        // Just inspect the already visited node
        if (v !== parent) {
          addStep(
            `Skip Edge ${u}—${v}`,
            `Node ${v} is already visited. Skip edge ${u}—${v} to avoid cycles.`,
            3,
            graphState,
            { Stack: graphState.stack!.join(" → ") }
          );
        }
      }
    }

    // Backtracking step
    if (uNodeObj) {
      uNodeObj.state = "visited";
    }
    graphState.stack!.pop();

    addStep(
      `Backtrack from ${u}`,
      `Completed exploration of node ${u} and all its neighbors. Pop ${u} from the recursion stack and backtrack.`,
      4,
      graphState,
      { Stack: graphState.stack!.length > 0 ? graphState.stack!.join(" → ") : "Empty" }
    );
  }

  dfsVisit(startNode, null);

  // Completed
  addStep(
    "DFS Completed",
    `Recursion stack is empty. DFS traversal is complete! The visited sequence is: ${visitedOrder.join(" → ")}.`,
    5,
    graphState
  );

  return steps;
}
