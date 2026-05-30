import type { AnimationStep } from "@/lib/animation/types";

export function createRadixSortSteps(input: number[]): AnimationStep[] {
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
  const digitCount = max.toString().length;

  snapshot("Start", `Radix Sort begins. The largest value is ${max} which has ${digitCount} digit${digitCount > 1 ? "s" : ""}. We will do ${digitCount} counting-sort pass${digitCount > 1 ? "es" : ""} (LSD first).`, {
    activeRange: [0, n - 1],
    codeLine: 1
  });

  let exp = 1;

  for (let d = 0; d < digitCount; d++) {
    const digitLabel = d === 0 ? "ones" : d === 1 ? "tens" : d === 2 ? "hundreds" : `10^${d}`;

    snapshot("New digit pass", `Pass ${d + 1}: Sort by the ${digitLabel} digit.`, {
      activeRange: [0, n - 1],
      codeLine: 2
    });

    // Counting sort by digit
    const count = new Array(10).fill(0);
    const output = new Array(n).fill(0);

    // Count occurrences
    for (let i = 0; i < n; i++) {
      const digit = Math.floor(values[i] / exp) % 10;
      count[digit]++;

      snapshot("Extract digit", `Element ${values[i]}: ${digitLabel} digit is ${digit}.`, {
        activeRange: [0, n - 1],
        compareIndices: [i],
        codeLine: 3,
        pointers: [
          { index: i, label: 'curr', color: 'var(--blue)' }
        ]
      });
    }

    // Cumulative count
    for (let i = 1; i < 10; i++) {
      count[i] += count[i - 1];
    }

    snapshot("Compute positions", `Cumulative counts computed. Elements will be placed in their stable sorted positions for the ${digitLabel} digit.`, {
      activeRange: [0, n - 1],
      codeLine: 4
    });

    // Build output (stable — iterate right to left)
    for (let i = n - 1; i >= 0; i--) {
      const digit = Math.floor(values[i] / exp) % 10;
      const pos = count[digit] - 1;
      output[pos] = values[i];
      count[digit]--;

      snapshot("Place element", `Place ${values[i]} (${digitLabel} digit ${digit}) at output position ${pos}.`, {
        activeRange: [0, n - 1],
        swapIndices: [i],
        codeLine: 5,
        pointers: [
          { index: i, label: 'place', color: 'var(--green)' }
        ]
      });
    }

    // Copy output back
    for (let i = 0; i < n; i++) {
      values[i] = output[i];
    }

    snapshot("Pass complete", `Pass ${d + 1} complete. Array is now sorted by the ${d === 0 ? "last" : `last ${d + 1}`} digit${d > 0 ? "s" : ""}.`, {
      activeRange: [0, n - 1],
      sortedIndices: values.map((_, i) => i),
      codeLine: 6
    });

    exp *= 10;
  }

  snapshot("Complete", "Radix Sort finished. Every element is in sorted order.", {
    sortedIndices: values.map((_, i) => i),
    codeLine: 7
  });

  return steps;
}
