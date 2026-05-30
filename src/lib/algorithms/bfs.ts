import type { AnimationStep, GraphState, GraphNode, GraphEdge } from "@/lib/animation/types";
import { buildAdjacencyList, createInitialGraphState, NodeId, INITIAL_NODES, INITIAL_EDGES } from "./graphHelper";

export function createBFSSteps(values: number[]): AnimationStep[] {
  // Decode start node from values[0] (defaulting to 'A')
  const startChar = values[0] ? String.fromCharCode(values[0]) : "A";
  const startNode = (["A", "B", "C", "D", "E", "F"].includes(startChar) ? startChar : "A") as NodeId;

  const steps: AnimationStep[] = [];
  const adj = buildAdjacencyList(INITIAL_EDGES);

  // Helper to clone graph state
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
      id: `bfs-${stepIdCount++}`,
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
  graphState.queue = [];

  const visited = new Set<NodeId>();
  const visitedOrder: NodeId[] = [];

  // Step 1: Initial state
  addStep(
    "Initialize BFS",
    `We start the Breadth-First Search traversal at Node ${startNode}. The queue is empty and all nodes are unvisited.`,
    1,
    graphState
  );

  // Step 2: Push start node
  visited.add(startNode);
  graphState.queue.push(startNode);
  const startNodeObj = graphState.nodes.find((n) => n.id === startNode);
  if (startNodeObj) {
    startNodeObj.state = "visiting";
    startNodeObj.distance = 0;
  }

  addStep(
    `Queue Start Node ${startNode}`,
    `Push the starting node ${startNode} into the queue and mark it as visiting (distance = 0).`,
    2,
    graphState,
    { Queue: graphState.queue.join(", ") }
  );

  // BFS Loop
  while (graphState.queue.length > 0) {
    // Step 3: Dequeue node
    const current = graphState.queue.shift() as NodeId;
    visitedOrder.push(current);

    const currNodeObj = graphState.nodes.find((n) => n.id === current);
    if (currNodeObj) {
      currNodeObj.state = "active";
    }

    addStep(
      `Dequeue ${current}`,
      `Remove node ${current} from the front of the queue to process its unvisited neighbors.`,
      3,
      graphState,
      { Queue: graphState.queue.length > 0 ? graphState.queue.join(", ") : "Empty" }
    );

    // Step 4: Check neighbors
    const neighbors = adj[current];
    const unvisitedNeighbors = neighbors.filter((nbr) => !visited.has(nbr.node));

    if (unvisitedNeighbors.length === 0) {
      if (currNodeObj) {
        currNodeObj.state = "visited";
      }
      addStep(
        `All Neighbors Visited`,
        `Node ${current} has no unvisited neighbors. Mark it as fully visited.`,
        4,
        graphState,
        { Queue: graphState.queue.length > 0 ? graphState.queue.join(", ") : "Empty" }
      );
    } else {
      for (const nbr of neighbors) {
        const nbrId = nbr.node;
        const nbrNodeObj = graphState.nodes.find((n) => n.id === nbrId);

        // Find edge between current and neighbor
        const edgeObj = graphState.edges.find(
          (e) => (e.from === current && e.to === nbrId) || (e.from === nbrId && e.to === current)
        );

        if (!visited.has(nbrId)) {
          // Highlight checking/visiting neighbor
          visited.add(nbrId);
          graphState.queue.push(nbrId);

          if (nbrNodeObj) {
            nbrNodeObj.state = "visiting";
            // Calculate distance based on current node
            const currentDist = typeof currNodeObj?.distance === "number" ? currNodeObj.distance : 0;
            nbrNodeObj.distance = currentDist + 1;
          }

          if (edgeObj) {
            edgeObj.state = "visiting";
          }

          addStep(
            `Visit Neighbor ${nbrId}`,
            `Neighbor ${nbrId} is unvisited. Traverse the edge ${current}—${nbrId}, set distance to ${nbrNodeObj?.distance}, and push ${nbrId} to the queue.`,
            4,
            graphState,
            { Queue: graphState.queue.join(", ") }
          );

          if (edgeObj) {
            edgeObj.state = "visited"; // Mark edge as finalized in BFS tree
          }
        }
      }

      if (currNodeObj) {
        currNodeObj.state = "visited";
      }
      addStep(
        `Finished Node ${current}`,
        `Finished exploring all neighbors of node ${current}. Mark node ${current} as fully visited.`,
        4,
        graphState,
        { Queue: graphState.queue.length > 0 ? graphState.queue.join(", ") : "Empty" }
      );
    }
  }

  // Step 5: Completed
  addStep(
    "BFS Completed",
    `The queue is empty. BFS traversal is complete! The visited sequence is: ${visitedOrder.join(" → ")}.`,
    5,
    graphState
  );

  return steps;
}
