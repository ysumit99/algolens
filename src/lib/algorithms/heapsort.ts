import type { AnimationStep } from "@/lib/animation/types";

export function createHeapSortSteps(input: number[]): AnimationStep[] {
  const values = [...input];
  const steps: AnimationStep[] = [];
  const sorted = new Set<number>();
  const n = values.length;

  function snapshot(
    title: string,
    explanation: string,
    options: Partial<AnimationStep> = {}
  ) {
    steps.push({
      id: `${steps.length + 1}-${title.toLowerCase().replaceAll(" ", "-")}`,
      title,
      explanation,
      values: [...values],
      compareIndices: [],
      swapIndices: [],
      sortedIndices: [...sorted],
      ...options
    });
  }

  function swap(a: number, b: number) {
    const temp = values[a];
    values[a] = values[b];
    values[b] = temp;
  }

  function heapify(heapSize: number, root: number, phase: string) {
    let largest = root;
    const left = 2 * root + 1;
    const right = 2 * root + 2;

    if (left < heapSize) {
      snapshot("Compare child", `${phase}: Compare left child ${values[left]} (index ${left}) with parent ${values[largest]} (index ${largest}).`, {
        activeRange: [0, heapSize - 1],
        compareIndices: [left, largest],
        pivotIndex: root,
        codeLine: 5,
        pointers: [
          { index: root, label: 'root', color: 'var(--yellow)' },
          { index: left, label: 'child', color: 'var(--blue)' }
        ]
      });

      if (values[left] > values[largest]) {
        largest = left;
      }
    }

    if (right < heapSize) {
      snapshot("Compare child", `${phase}: Compare right child ${values[right]} (index ${right}) with current largest ${values[largest]} (index ${largest}).`, {
        activeRange: [0, heapSize - 1],
        compareIndices: [right, largest],
        pivotIndex: root,
        codeLine: 5,
        pointers: [
          { index: root, label: 'root', color: 'var(--yellow)' },
          { index: right, label: 'child', color: 'var(--blue)' }
        ]
      });

      if (values[right] > values[largest]) {
        largest = right;
      }
    }

    if (largest !== root) {
      swap(root, largest);
      snapshot("Sift down", `${phase}: Swap ${values[largest]} and ${values[root]}. The larger value moves up to maintain the max-heap property.`, {
        activeRange: [0, heapSize - 1],
        swapIndices: [root, largest],
        pivotIndex: root,
        codeLine: 6,
        pointers: [
          { index: root, label: 'root', color: 'var(--yellow)' },
          { index: largest, label: 'swap', color: 'var(--red)' }
        ]
      });
      heapify(heapSize, largest, phase);
    }
  }

  snapshot("Start", "Heap Sort begins by building a max-heap from the unsorted array.", {
    activeRange: [0, n - 1],
    codeLine: 1
  });

  // Build max heap
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    snapshot("Heapify node", `Build phase: Heapify subtree rooted at index ${i} (value ${values[i]}).`, {
      activeRange: [0, n - 1],
      pivotIndex: i,
      codeLine: 2,
      pointers: [
        { index: i, label: 'node', color: 'var(--yellow)' }
      ]
    });
    heapify(n, i, "Build");
  }

  snapshot("Heap built", "Max-heap is built. The largest element is now at index 0.", {
    activeRange: [0, n - 1],
    pivotIndex: 0,
    codeLine: 3,
    pointers: [
      { index: 0, label: 'max', color: 'var(--yellow)' }
    ]
  });

  // Extract elements
  for (let end = n - 1; end > 0; end--) {
    swap(0, end);
    sorted.add(end);

    snapshot("Extract max", `Swap root ${values[end]} with ${values[0]} at index ${end}. ${values[end]} is now in its final position.`, {
      activeRange: [0, end - 1],
      swapIndices: [0, end],
      codeLine: 4,
      pointers: [
        { index: 0, label: 'max', color: 'var(--yellow)' },
        { index: end, label: 'end', color: 'var(--green)' }
      ]
    });

    heapify(end, 0, "Extract");
  }

  sorted.add(0);
  snapshot("Complete", "Heap Sort finished. Every element is in sorted order.", {
    sortedIndices: values.map((_, i) => i),
    codeLine: 7
  });

  return steps;
}
