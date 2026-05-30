import type { AnimationStep } from "@/lib/animation/types";

export function createCountingSortSteps(input: number[]): AnimationStep[] {
  const values = [...input];
  const steps: AnimationStep[] = [];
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
      sortedIndices: [],
      ...options
    });
  }

  const max = Math.max(...values);

  snapshot("Start", `Counting Sort begins. The maximum value is ${max}. A count array of size ${max + 1} will be created.`, {
    activeRange: [0, n - 1],
    codeLine: 1
  });

  // Count occurrences
  const count = new Array(max + 1).fill(0);

  for (let i = 0; i < n; i++) {
    count[values[i]]++;

    snapshot("Count element", `Increment count for value ${values[i]}. count[${values[i]}] is now ${count[values[i]]}.`, {
      activeRange: [0, n - 1],
      compareIndices: [i],
      codeLine: 2,
      pointers: [
        { index: i, label: 'count', color: 'var(--blue)' }
      ]
    });
  }

  snapshot("Counting done", `All elements counted. Building the cumulative count array for stable placement.`, {
    activeRange: [0, n - 1],
    codeLine: 3
  });

  // Cumulative count
  for (let i = 1; i <= max; i++) {
    count[i] += count[i - 1];
  }

  snapshot("Cumulative counts", `Cumulative counts computed. Each count[v] now holds the position after the last occurrence of v.`, {
    activeRange: [0, n - 1],
    codeLine: 4
  });

  // Build output (stable — iterate right to left)
  const output = new Array(n).fill(0);

  for (let i = n - 1; i >= 0; i--) {
    const val = values[i];
    const pos = count[val] - 1;
    output[pos] = val;
    count[val]--;

    snapshot("Place element", `Place ${val} at output position ${pos}. Remaining positions for value ${val}: ${count[val]}.`, {
      activeRange: [0, n - 1],
      swapIndices: [i],
      pivotIndex: i,
      codeLine: 5,
      pointers: [
        { index: i, label: 'place', color: 'var(--green)' },
        { index: i, label: 'curr', color: 'var(--yellow)' }
      ]
    });
  }

  // Copy back
  for (let i = 0; i < n; i++) {
    values[i] = output[i];
  }

  snapshot("Complete", "Counting Sort finished. Every element is in sorted order.", {
    sortedIndices: values.map((_, i) => i),
    codeLine: 6
  });

  return steps;
}
