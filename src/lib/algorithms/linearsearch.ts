import type { AnimationStep } from "@/lib/animation/types";

export function createLinearSearchSteps(input: number[]): AnimationStep[] {
  const values = [...input];
  const steps: AnimationStep[] = [];
  const n = values.length;

  // Pick a target at roughly 2/3 position for a multi-step search
  const targetIndex = Math.min(Math.floor(n * 2 / 3), n - 1);
  const target = values[targetIndex];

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

  snapshot("Start", `Linear Search begins. Scan every element from left to right looking for target value ${target}.`, {
    activeRange: [0, n - 1],
    codeLine: 1
  });

  for (let i = 0; i < n; i++) {
    snapshot("Check element", `Compare arr[${i}] = ${values[i]} with target ${target}.`, {
      activeRange: [0, n - 1],
      compareIndices: [i],
      codeLine: 3
    });

    if (values[i] === target) {
      snapshot("Target found", `arr[${i}] = ${values[i]} matches the target ${target}! Found at index ${i}.`, {
        activeRange: [0, n - 1],
        sortedIndices: [i],
        pivotIndex: i,
        codeLine: 4
      });
      break;
    } else {
      snapshot("No match", `${values[i]} ≠ ${target}. Move to the next element.`, {
        activeRange: [0, n - 1],
        swapIndices: [i],
        codeLine: 3
      });
    }
  }

  snapshot("Complete", `Linear Search finished. Target ${target} was found after scanning ${Math.min(targetIndex + 1, n)} element${targetIndex > 0 ? "s" : ""}.`, {
    sortedIndices: values.map((_, i) => i),
    codeLine: 6
  });

  return steps;
}
