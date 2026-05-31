import type { AnimationStep, TrieNode, TrieEdge, TrieState } from "@/lib/animation/types";

const WORD_DICTIONARY: Record<number, string> = {
  0: "cat",
  1: "car",
  2: "cart",
  3: "dog",
  4: "dot",
  5: "done",
};

const PREFIX_SEARCHES: Record<number, string> = {
  10: "ca",
  11: "car",
  12: "do",
  13: "done",
  14: "cx", // Miss
};

type InternalTrieNode = {
  id: string;
  char: string;
  isEndOfWord: boolean;
  children: Record<string, InternalTrieNode>;
  pxId?: string;
};

export function createTrieSteps(values: number[]): AnimationStep[] {
  const steps: AnimationStep[] = [];
  let stepIdCount = 0;

  // Root trie node
  const root: InternalTrieNode = {
    id: "root",
    char: "*",
    isEndOfWord: false,
    children: {},
  };

  let searchHistory: string[] = [];
  let lastSearchFound = false;

  function addStep(
    title: string,
    explanation: string,
    codeLine: number,
    activeNodeIds: string[] = [],
    comparingNodeIds: string[] = [],
    insertedNodeIds: string[] = []
  ) {
    const nodes: TrieNode[] = [];
    const edges: TrieEdge[] = [];
    
    // Perform tree layout traversal (BFS with coordinates)
    const queue: Array<{ node: InternalTrieNode; x: number; y: number; level: number; px?: number; py?: number }> = [];
    queue.push({ node: root, x: 320, y: 40, level: 0 });

    const levelWidths = [1, 0, 0, 0, 0];
    
    // Pre-calculate children sizes for beautiful horizontal spacing
    while (queue.length > 0) {
      const { node, x, y, level, px, py } = queue.shift()!;
      
      const state = activeNodeIds.includes(node.id)
        ? "active"
        : comparingNodeIds.includes(node.id)
        ? "comparing"
        : insertedNodeIds.includes(node.id)
        ? "inserted"
        : "default";

      nodes.push({
        id: node.id,
        char: node.char,
        x,
        y,
        state,
        isEndOfWord: node.isEndOfWord
      });

      if (px !== undefined && py !== undefined) {
        const edgeState = activeNodeIds.includes(node.id) && activeNodeIds.includes(node.pxId || "") ? "active" : "default";
        edges.push({
          from: `${px},${py}`,
          to: `${x},${y}`,
          state: edgeState
        });
      }

      const childKeys = Object.keys(node.children);
      const count = childKeys.length;
      if (count > 0) {
        const startX = x - (count - 1) * (120 / Math.pow(1.8, level));
        childKeys.forEach((k, idx) => {
          const child = node.children[k];
          child.pxId = node.id;
          const cx = count === 1 ? x : startX + idx * (240 / Math.pow(1.8, level));
          const cy = y + 70;
          queue.push({
            node: child,
            x: cx,
            y: cy,
            level: level + 1,
            px: x,
            py: y
          });
        });
      }
    }

    steps.push({
      id: `tr-${stepIdCount++}`,
      title,
      explanation,
      values: [...values],
      compareIndices: [],
      swapIndices: [],
      sortedIndices: [],
      codeLine,
      trieState: {
        nodes,
        edges,
        searchHistory: [...searchHistory],
        lastSearchFound
      }
    });
  }

  // Initial step
  addStep("Initialize Trie (Prefix Tree)", "Created a root node '*'. Words inserted will branch off as character paths.", 1);

  // Process operations
  for (let idx = 0; idx < values.length; idx++) {
    const val = values[idx];
    const isInsert = val < 10;
    const word = isInsert ? WORD_DICTIONARY[val] : PREFIX_SEARCHES[val];
    if (!word) continue;

    if (isInsert) {
      // ----------------------------------------------------
      // Insert Word Operation
      // ----------------------------------------------------
      addStep(
        `Start Insertion: "${word}"`,
        `Requested INSERT operation for word "${word}". Begin at the root node.`,
        2
      );

      let curr = root;
      let pathNodes: string[] = ["root"];

      for (let i = 0; i < word.length; i++) {
        const char = word[i];
        const nextNodeId = `${curr.id}-${char}`;
        const childExists = char in curr.children;

        if (childExists) {
          curr = curr.children[char];
          pathNodes.push(curr.id);

          addStep(
            `Match Character: '${char}'`,
            `Character '${char}' already exists in path. Move down to existing child node.`,
            4,
            pathNodes,
            [curr.id]
          );
        } else {
          // Create new node
          const newNode: InternalTrieNode = {
            id: nextNodeId,
            char,
            isEndOfWord: false,
            children: {}
          };
          curr.children[char] = newNode;
          curr = newNode;
          pathNodes.push(curr.id);

          addStep(
            `Insert Character: '${char}'`,
            `Character '${char}' not found. Create a new branch child node for '${char}'.`,
            6,
            pathNodes,
            [],
            [curr.id]
          );
        }
      }

      // Mark end of word
      curr.isEndOfWord = true;
      addStep(
        `Mark End of Word: "${word}"`,
        `Reached the end of word "${word}". Toggle 'isEndOfWord' flag on node '${curr.char}' (represented as a filled node).`,
        7,
        pathNodes,
        [],
        [curr.id]
      );
    } else {
      // ----------------------------------------------------
      // Search Prefix Operation
      // ----------------------------------------------------
      addStep(
        `Start Search: "${word}"`,
        `Requested SEARCH prefix operation for "${word}". Begin lookup at the root node.`,
        8
      );

      let curr = root;
      let pathNodes: string[] = ["root"];
      let searchFailed = false;

      for (let i = 0; i < word.length; i++) {
        const char = word[i];
        const childExists = char in curr.children;

        if (childExists) {
          curr = curr.children[char];
          pathNodes.push(curr.id);

          addStep(
            `Locate Character: '${char}'`,
            `Prefix lookup match! Found character node '${char}' in children.`,
            9,
            pathNodes,
            [curr.id]
          );
        } else {
          searchFailed = true;
          break;
        }
      }

      if (searchFailed) {
        lastSearchFound = false;
        searchHistory.push(`"${word}" ✕ Miss`);
        addStep(
          `Search Miss: "${word}"`,
          `Could not locate child branch for prefix. Return false / null.`,
          10,
          pathNodes
        );
      } else {
        lastSearchFound = true;
        searchHistory.push(`"${word}" ✓ Found`);
        addStep(
          `Search Success: "${word}" Found!`,
          `Successfully matched entire prefix path for "${word}"! Return true.`,
          11,
          pathNodes,
          [curr.id]
        );
      }
    }
  }

  addStep(
    "Trie Simulation Completed",
    "Trie data structures provide rapid prefix lookups in O(L) time, where L is the search key length. Perfect for autocomplete engines!",
    12
  );

  return steps;
}
