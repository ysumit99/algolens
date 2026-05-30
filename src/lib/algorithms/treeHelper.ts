import type { TreeNode, TreeEdge, TreeState } from "@/lib/animation/types";

export class BinaryTreeNode {
  value: number;
  left: BinaryTreeNode | null = null;
  right: BinaryTreeNode | null = null;

  constructor(val: number) {
    this.value = val;
  }
}

export function buildBST(values: number[]): BinaryTreeNode | null {
  if (values.length === 0) return null;
  const root = new BinaryTreeNode(values[0]);
  for (let i = 1; i < values.length; i++) {
    insertIntoBST(root, values[i]);
  }
  return root;
}

function insertIntoBST(root: BinaryTreeNode, val: number) {
  if (val < root.value) {
    if (root.left === null) {
      root.left = new BinaryTreeNode(val);
    } else {
      insertIntoBST(root.left, val);
    }
  } else if (val > root.value) {
    if (root.right === null) {
      root.right = new BinaryTreeNode(val);
    } else {
      insertIntoBST(root.right, val);
    }
  }
}

export function computeTreeLayout(
  root: BinaryTreeNode | null,
  highlightedValues?: {
    active?: number;
    comparing?: number;
    inserted?: number;
    matched?: number;
  }
): { nodes: TreeNode[]; edges: TreeEdge[] } {
  const nodes: TreeNode[] = [];
  const edges: TreeEdge[] = [];

  const activeVal = highlightedValues?.active;
  const comparingVal = highlightedValues?.comparing;
  const insertedVal = highlightedValues?.inserted;
  const matchedVal = highlightedValues?.matched;

  function traverse(node: BinaryTreeNode | null, x: number, y: number, depth: number, parentId: string | null) {
    if (!node) return;

    const id = `node-${node.value}`;
    
    let state: TreeNode["state"] = "default";
    if (node.value === matchedVal) {
      state = "matched";
    } else if (node.value === insertedVal) {
      state = "inserted";
    } else if (node.value === activeVal) {
      state = "active";
    } else if (node.value === comparingVal) {
      state = "comparing";
    }

    nodes.push({
      id,
      value: node.value,
      x,
      y,
      state
    });

    if (parentId) {
      // Highlight edge if either node is active/comparing/inserted/matched during operations
      const isActiveEdge = 
        (node.value === activeVal || node.value === comparingVal || node.value === insertedVal || node.value === matchedVal) &&
        (parentId === `node-${activeVal}` || parentId === `node-${comparingVal}` || parentId === `node-${insertedVal}` || parentId === `node-${matchedVal}`);

      edges.push({
        from: parentId,
        to: id,
        state: isActiveEdge ? "active" : "default"
      });
    }

    const hOffset = 160 / Math.pow(2, depth);
    const vOffset = 64;

    if (node.left) {
      traverse(node.left, x - hOffset, y + vOffset, depth + 1, id);
    }
    if (node.right) {
      traverse(node.right, x + hOffset, y + vOffset, depth + 1, id);
    }
  }

  traverse(root, 320, 50, 0, null);

  return { nodes, edges };
}
