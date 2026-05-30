import type { AnimationStep, TreeState } from "@/lib/animation/types";
import { BinaryTreeNode, buildBST, computeTreeLayout } from "./treeHelper";

export function createBSTSteps(values: number[]): AnimationStep[] {
  const steps: AnimationStep[] = [];
  if (values.length === 0) return [];

  // The latest element in values is the key we want to insert.
  // We build a tree using all elements except the last one,
  // then animate the insertion of the last element!
  const initialValues = values.slice(0, -1);
  const insertKey = values[values.length - 1];

  let stepIdCount = 0;
  function addStep(
    title: string,
    explanation: string,
    codeLine: number,
    layoutArgs: { active?: number; comparing?: number; inserted?: number; matched?: number },
    metadata?: Record<string, string>
  ) {
    // Rebuild the current active tree: initialValues + optionally the inserted node
    const treeRoot = buildBST(initialValues);
    const layout = computeTreeLayout(treeRoot, layoutArgs);

    // If node is finalized as inserted, we rebuild the tree with the new key included in the layout!
    if (layoutArgs.inserted !== undefined) {
      const fullTreeRoot = buildBST(values);
      const fullLayout = computeTreeLayout(fullTreeRoot, { inserted: insertKey });
      layout.nodes = fullLayout.nodes;
      layout.edges = fullLayout.edges;
    }

    steps.push({
      id: `bst-${stepIdCount++}`,
      title,
      explanation,
      values: [...values],
      compareIndices: [],
      swapIndices: [],
      sortedIndices: [],
      codeLine,
      metadata: {
        "Key to Insert": String(insertKey),
        ...metadata
      },
      treeState: {
        nodes: layout.nodes,
        edges: layout.edges
      }
    });
  }

  // Step 1: Initial state
  addStep(
    "Start Insertion Process",
    `We want to insert key ${insertKey} into the Binary Search Tree. We always begin our traversal from the Root node.`,
    1,
    {}
  );

  // If there was only 1 element, it is immediately the root
  if (values.length === 1) {
    addStep(
      "Insert Root Node",
      `The tree is empty. Create a new root node with value ${insertKey}.`,
      3,
      { inserted: insertKey }
    );
    return steps;
  }

  // Animate search/traversal path for insertion
  const root = buildBST(initialValues);
  let curr = root;
  let parent: BinaryTreeNode | null = null;
  let isLeftChild = false;

  while (curr !== null) {
    if (insertKey === curr.value) {
      // Duplicate found, stop
      addStep(
        "Duplicate Key Found",
        `Key ${insertKey} is already present in the BST. Duplicate nodes are not allowed in a standard BST.`,
        2,
        { matched: curr.value }
      );
      return steps;
    }

    addStep(
      `Compare ${insertKey} with ${curr.value}`,
      `Compare insert key ${insertKey} with current node ${curr.value}. Since ${insertKey} ${insertKey < curr.value ? "<" : ">"} ${curr.value}, we go to the ${insertKey < curr.value ? "Left" : "Right"} child.`,
      3,
      { comparing: curr.value }
    );

    parent = curr;
    if (insertKey < curr.value) {
      curr = curr.left!;
      isLeftChild = true;
    } else {
      curr = curr.right!;
      isLeftChild = false;
    }
  }

  // Found insertion point!
  addStep(
    "Insertion Point Found",
    `We reached a null pointer under node ${parent!.value}. This is the correct position to insert key ${insertKey}.`,
    5,
    { active: parent!.value }
  );

  // Insert the element and finalize step
  addStep(
    `Inserted Key ${insertKey}`,
    `Create a new node with value ${insertKey} and link it as the ${isLeftChild ? "Left" : "Right"} child of parent node ${parent!.value}.`,
    6,
    { inserted: insertKey }
  );

  return steps;
}
