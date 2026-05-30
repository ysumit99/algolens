import type { AnimationStep } from "@/lib/animation/types";

export function createSelectionSortSteps(input: number[]): AnimationStep[] {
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

  snapshot("Start", "Selection Sort begins. It repeatedly finds the minimum element from the unsorted portion and places it at the front.", {
    activeRange: [0, n - 1],
    codeLine: 1
  });

  for (let i = 0; i < n - 1; i++) {
    let minIndex = i;

    snapshot("Scan for minimum", `Starting from index ${i}, scan the unsorted range [${i}..${n - 1}] for the smallest element.`, {
      activeRange: [i, n - 1],
      pivotIndex: i,
      codeLine: 2,
      pointers: [
        { index: i, label: 'i', color: 'var(--green)' },
        { index: minIndex, label: 'min', color: 'var(--yellow)' }
      ]
    });

    for (let j = i + 1; j < n; j++) {
      snapshot("Compare", `Compare ${values[j]} with current minimum ${values[minIndex]} at index ${minIndex}.`, {
        activeRange: [i, n - 1],
        compareIndices: [j, minIndex],
        pivotIndex: minIndex,
        codeLine: 4,
        pointers: [
          { index: j, label: 'scan', color: 'var(--blue)' },
          { index: minIndex, label: 'min', color: 'var(--yellow)' }
        ]
      });

      if (values[j] < values[minIndex]) {
        minIndex = j;
        snapshot("New minimum", `${values[minIndex]} is the new minimum found at index ${minIndex}.`, {
          activeRange: [i, n - 1],
          pivotIndex: minIndex,
          codeLine: 4,
          pointers: [
            { index: i, label: 'i', color: 'var(--green)' },
            { index: minIndex, label: 'min', color: 'var(--yellow)' }
          ]
        });
      }
    }

    if (minIndex !== i) {
      const temp = values[i];
      values[i] = values[minIndex];
      values[minIndex] = temp;

      snapshot("Swap to front", `Swap minimum ${values[i]} from index ${minIndex} to index ${i}.`, {
        activeRange: [i, n - 1],
        swapIndices: [i, minIndex],
        codeLine: 5,
        pointers: [
          { index: i, label: 'i', color: 'var(--green)' },
          { index: minIndex, label: 'min', color: 'var(--yellow)' }
        ]
      });
    }

    sorted.add(i);
    snapshot("Position locked", `${values[i]} is now in its final sorted position at index ${i}.`, {
      activeRange: [i + 1, n - 1],
      codeLine: 6,
      pointers: [
        { index: i, label: 'i', color: 'var(--green)' }
      ]
    });
  }

  for (let i = 0; i < n; i++) sorted.add(i);
  snapshot("Complete", "Selection Sort finished. Every element is in sorted order.", {
    sortedIndices: values.map((_, i) => i),
    codeLine: 7
  });

  return steps;
}
