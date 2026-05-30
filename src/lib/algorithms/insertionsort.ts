import type { AnimationStep } from "@/lib/animation/types";

export function createInsertionSortSteps(input: number[]): AnimationStep[] {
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

  sorted.add(0);
  snapshot("Start", "Insertion Sort begins. The first element is considered sorted. Each remaining element is inserted into its correct position.", {
    activeRange: [0, n - 1],
    codeLine: 1
  });

  for (let i = 1; i < n; i++) {
    const key = values[i];

    snapshot("Pick key", `Pick element ${key} at index ${i}. Find its correct position in the sorted portion [0..${i - 1}].`, {
      activeRange: [0, i],
      pivotIndex: i,
      codeLine: 2,
      pointers: [
        { index: i, label: 'key', color: 'var(--yellow)' }
      ]
    });

    let j = i - 1;

    while (j >= 0 && values[j] > key) {
      snapshot("Compare and shift", `${values[j]} > ${key}, shift ${values[j]} one position right.`, {
        activeRange: [0, i],
        compareIndices: [j, j + 1],
        pivotIndex: j + 1,
        codeLine: 4,
        pointers: [
          { index: j, label: 'j', color: 'var(--blue)' },
          { index: j + 1, label: 'key', color: 'var(--yellow)' }
        ]
      });

      values[j + 1] = values[j];

      snapshot("Shifted", `${values[j]} moved from index ${j} to ${j + 1}.`, {
        activeRange: [0, i],
        swapIndices: [j + 1],
        pivotIndex: j,
        codeLine: 4,
        pointers: [
          { index: j + 1, label: 'j+1', color: 'var(--red)' },
          { index: j, label: 'j', color: 'var(--blue)' }
        ]
      });

      j--;
    }

    values[j + 1] = key;
    sorted.add(i);

    snapshot("Insert key", `Place ${key} at index ${j + 1}. The sorted portion now spans [0..${i}].`, {
      activeRange: [0, i],
      swapIndices: [j + 1],
      codeLine: 5,
      pointers: [
        { index: j + 1, label: 'insert', color: 'var(--green)' }
      ]
    });
  }

  for (let i = 0; i < n; i++) sorted.add(i);
  snapshot("Complete", "Insertion Sort finished. Every element is in sorted order.", {
    sortedIndices: values.map((_, i) => i),
    codeLine: 6
  });

  return steps;
}
