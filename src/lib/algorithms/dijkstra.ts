import type { AnimationStep, GraphState, GraphNode, GraphEdge } from "@/lib/animation/types";
import { buildAdjacencyList, createInitialGraphState, NodeId, INITIAL_NODES, INITIAL_EDGES } from "./graphHelper";

export function createDijkstraSteps(values: number[]): AnimationStep[] {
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
      id: `dijkstra-${stepIdCount++}`,
      title,
      explanation,
      values: [startNode.charCodeAt(0)],
      compareIndices: [],
      swapIndices: [],
      sortedIndices: [],
      codeLine,
      metadata: {
        "Start Node": startNode,
        ...metadata
      },
      graphState: cloneGraph(graphState)
    });
  }

  const graphState = createInitialGraphState();
  
  // Set initial distances
  const dist: Record<NodeId, number> = { A: Infinity, B: Infinity, C: Infinity, D: Infinity, E: Infinity, F: Infinity };
  dist[startNode] = 0;

  // Track parent pointers for shortest path reconstruction
  const parent: Record<NodeId, NodeId | null> = { A: null, B: null, C: null, D: null, E: null, F: null };

  // Set visual distance labels
  graphState.nodes.forEach((n) => {
    n.distance = n.id === startNode ? "0" : "∞";
  });

  // Priority Queue initialization
  let pq: Array<{ node: NodeId; priority: number }> = [];
  INITIAL_NODES.forEach((n) => {
    pq.push({ node: n.id, priority: n.id === startNode ? 0 : Infinity });
  });

  function getPQString() {
    return pq
      .map((item) => `${item.node}(d=${item.priority === Infinity ? "∞" : item.priority})`)
      .join(", ");
  }

  graphState.priorityQueue = pq.map((item) => ({
    node: item.node,
    priority: item.priority === Infinity ? "∞" : item.priority
  }));

  // Step 1: Initial state
  addStep(
    "Initialize Dijkstra's",
    `Set start node ${startNode}'s distance to 0, and all other node distances to Infinity (∞). Add all nodes to the priority queue.`,
    1,
    graphState,
    { "Priority Queue": getPQString() }
  );

  const visited = new Set<NodeId>();

  while (pq.length > 0) {
    // Sort pq to get minimum priority element
    pq.sort((a, b) => a.priority - b.priority);
    
    const currItem = pq.shift()!;
    const u = currItem.node;
    const uDist = currItem.priority;

    if (uDist === Infinity) {
      // Remaining nodes are unreachable
      addStep(
        "Unreachable Nodes",
        "The remaining nodes in the priority queue have infinite distance, meaning they are unreachable from the start node.",
        2,
        graphState,
        { "Priority Queue": getPQString() }
      );
      break;
    }

    visited.add(u);
    graphState.priorityQueue = pq.map((item) => ({
      node: item.node,
      priority: item.priority === Infinity ? "∞" : item.priority
    }));

    // Update active node styling
    const uNodeObj = graphState.nodes.find((n) => n.id === u);
    if (uNodeObj) {
      uNodeObj.state = "active";
    }

    addStep(
      `Extract Min: Node ${u}`,
      `Extract node ${u} with the smallest tentative distance (${uDist}) from the priority queue.`,
      3,
      graphState,
      { "Priority Queue": pq.length > 0 ? getPQString() : "Empty" }
    );

    // Relax neighbors
    const neighbors = adj[u];
    for (const nbr of neighbors) {
      const v = nbr.node;
      const weight = nbr.weight;

      if (visited.has(v)) continue;

      const vNodeObj = graphState.nodes.find((n) => n.id === v);
      const edgeObj = graphState.edges.find(
        (e) => (e.from === u && e.to === v) || (e.from === v && e.to === u)
      );

      // Highlight checking neighbor
      if (edgeObj) {
        edgeObj.state = "visiting";
      }
      
      const tentative = uDist + weight;
      const originalDist = dist[v];

      addStep(
        `Inspect Edge ${u}—${v}`,
        `Check neighbor ${v}. Calculate tentative distance: dist[${u}] (${uDist}) + edge weight (${weight}) = ${tentative}. Compare with current dist[${v}] (${originalDist === Infinity ? "∞" : originalDist}).`,
        4,
        graphState,
        { "Priority Queue": pq.length > 0 ? getPQString() : "Empty" }
      );

      if (tentative < originalDist) {
        // Relaxing edge
        dist[v] = tentative;
        parent[v] = u;

        // Update PQ priority
        const pqItem = pq.find((item) => item.node === v);
        if (pqItem) {
          pqItem.priority = tentative;
        }
        graphState.priorityQueue = pq.map((item) => ({
          node: item.node,
          priority: item.priority === Infinity ? "∞" : item.priority
        }));

        if (vNodeObj) {
          vNodeObj.state = "visiting";
          vNodeObj.distance = tentative;
        }

        // Highlight previous parent edge as default, and new edge as visited/path
        // Reset older path edge from this node
        graphState.edges.forEach((e) => {
          if ((e.from === v || e.to === v) && e !== edgeObj) {
            // If it was visited by an old path, reset it
            if (e.state === "visited" || e.state === "visiting") {
              e.state = "default";
            }
          }
        });

        if (edgeObj) {
          edgeObj.state = "visited";
        }

        addStep(
          `Relax Edge ${u}—${v}`,
          `Shorter path found! Update dist[${v}] to ${tentative} and set its parent to ${u}. Update its position in the priority queue.`,
          5,
          graphState,
          { "Priority Queue": pq.length > 0 ? getPQString() : "Empty" }
        );

        if (vNodeObj) {
          vNodeObj.state = "default"; // Revert status, keep distance label
        }
      } else {
        // No relaxation needed
        if (edgeObj) {
          // Revert edge state back to default or what it was
          // If the edge was previously relaxed (parent of v is u), keep it visited
          edgeObj.state = parent[v] === u || parent[u] === v ? "visited" : "default";
        }

        addStep(
          `No Relaxation for Node ${v}`,
          `Tentative distance ${tentative} is not shorter than current dist[${v}] (${originalDist === Infinity ? "∞" : originalDist}). No change.`,
          4,
          graphState,
          { "Priority Queue": pq.length > 0 ? getPQString() : "Empty" }
        );
      }
    }

    if (uNodeObj) {
      uNodeObj.state = "visited";
    }

    // Ensure parent edge is styled perfectly
    graphState.edges.forEach((e) => {
      const isParentEdge = 
        (parent[e.from as NodeId] === e.to) || (parent[e.to as NodeId] === e.from);
      if (isParentEdge) {
        e.state = "visited";
      }
    });

    addStep(
      `Finalize Node ${u}`,
      `Completed relaxation for all neighbors of node ${u}. The shortest distance to ${u} is now finalized at ${uDist}.`,
      6,
      graphState,
      { "Priority Queue": pq.length > 0 ? getPQString() : "Empty" }
    );
  }

  // Highlight the final shortest paths from startNode to every other node in custom green "path" state!
  const finalState = cloneGraph(graphState);
  
  // Set all reachable nodes and path edges to path state
  finalState.nodes.forEach((n) => {
    if (dist[n.id as NodeId] !== Infinity) {
      n.state = "path";
    }
  });

  finalState.edges.forEach((e) => {
    const fromId = e.from as NodeId;
    const toId = e.to as NodeId;
    const isShortestPathEdge = (parent[fromId] === toId) || (parent[toId] === fromId);
    if (isShortestPathEdge) {
      e.state = "path";
    }
  });

  addStep(
    "Dijkstra Completed",
    `All reachable nodes processed! The shortest paths from node ${startNode} to all other nodes have been found. The final tree is highlighted in green.`,
    6,
    finalState,
    {
      "Shortest Distances": Object.entries(dist)
        .map(([node, d]) => `${node}:${d === Infinity ? "∞" : d}`)
        .join(", ")
    }
  );

  return steps;
}
