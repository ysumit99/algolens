import type { AnimationStep, TreeState } from "@/lib/animation/types";
import { BinaryTreeNode, buildBST, computeTreeLayout } from "./treeHelper";

export function createTreeTraversalSteps(values: number[]): AnimationStep[] {
  if (values.length <= 1) return [];

  // Decode traversal type: values[0] is type (1 = Preorder, 2 = Inorder, 3 = Postorder)
  const traversalType = values[0] || 2;
  const bstValues = values.slice(1);

  const root = buildBST(bstValues);
  const steps: AnimationStep[] = [];
  const traversalOutput: number[] = [];

  let stepIdCount = 0;
  function addStep(
    title: string,
    explanation: string,
    codeLine: number,
    activeNodeValue: number | undefined,
    comparingNodeValue?: number
  ) {
    const layout = computeTreeLayout(root, {
      active: activeNodeValue,
      comparing: comparingNodeValue
    });

    const typeStr = traversalType === 1 ? "Preorder" : traversalType === 3 ? "Postorder" : "Inorder";

    steps.push({
      id: `traverse-${stepIdCount++}`,
      title,
      explanation,
      values: [...values],
      compareIndices: [],
      swapIndices: [],
      sortedIndices: [],
      codeLine,
      metadata: {
        "Traversal Type": typeStr,
        "Current Node": activeNodeValue !== undefined ? String(activeNodeValue) : "None",
        "Output List": traversalOutput.join(", ") || "Empty"
      },
      treeState: {
        nodes: layout.nodes,
        edges: layout.edges,
        traversalOutput: [...traversalOutput]
      }
    });
  }

  // Step 1: Initial state
  addStep(
    `Initialize ${traversalType === 1 ? "Preorder" : traversalType === 3 ? "Postorder" : "Inorder"} Traversal`,
    `We start traversing the binary tree from the Root node. Output list is empty.`,
    1,
    undefined
  );

  // Traversal recursions
  function traverse(node: BinaryTreeNode | null) {
    if (!node) return;

    // PREORDER: Visit root first
    if (traversalType === 1) {
      traversalOutput.push(node.value);
      addStep(
        `Visit Node ${node.value} (Preorder)`,
        `Preorder is Root → Left → Right. Visit Root node ${node.value} first and append it to our output.`,
        2,
        node.value
      );
    } else {
      addStep(
        `Enter Node ${node.value}`,
        `Traverse deeper into the node with value ${node.value}.`,
        2,
        node.value
      );
    }

    // Go Left
    if (node.left) {
      addStep(
        `Recurse Left from ${node.value}`,
        `Traverse down to the left subtree of node ${node.value}.`,
        3,
        node.value,
        node.left.value
      );
      traverse(node.left);
      addStep(
        `Backtrack to ${node.value}`,
        `Finished traversing the left subtree of node ${node.value}. Return to parent.`,
        3,
        node.value
      );
    } else {
      addStep(
        `No Left Child for ${node.value}`,
        `Left child of node ${node.value} is null. Nothing to traverse here.`,
        3,
        node.value
      );
    }

    // INORDER: Visit root middle
    if (traversalType === 2) {
      traversalOutput.push(node.value);
      addStep(
        `Visit Node ${node.value} (Inorder)`,
        `Inorder is Left → Root → Right. Left subtree is fully processed, so now visit Root node ${node.value} and append it to output.`,
        4,
        node.value
      );
    }

    // Go Right
    if (node.right) {
      addStep(
        `Recurse Right from ${node.value}`,
        `Traverse down to the right subtree of node ${node.value}.`,
        5,
        node.value,
        node.right.value
      );
      traverse(node.right);
      addStep(
        `Backtrack to ${node.value}`,
        `Finished traversing the right subtree of node ${node.value}. Return to parent.`,
        5,
        node.value
      );
    } else {
      addStep(
        `No Right Child for ${node.value}`,
        `Right child of node ${node.value} is null. Nothing to traverse here.`,
        5,
        node.value
      );
    }

    // POSTORDER: Visit root last
    if (traversalType === 3) {
      traversalOutput.push(node.value);
      addStep(
        `Visit Node ${node.value} (Postorder)`,
        `Postorder is Left → Right → Root. Both left and right subtrees are fully processed, so now visit Root node ${node.value} and append it to output.`,
        6,
        node.value
      );
    }
  }

  traverse(root);

  // Finished Traversal
  addStep(
    "Traversal Completed",
    `Finished visiting all nodes in the tree! Final traversal order is: ${traversalOutput.join(", ")}.`,
    7,
    undefined
  );

  return steps;
}
