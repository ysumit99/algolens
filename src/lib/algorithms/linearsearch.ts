import type { AnimationStep } from "@/lib/animation/types";

export function createLinearSearchSteps(input: number[]): AnimationStep[] {
  const values = [...input];
  const steps: AnimationStep[] = [];
  const n = values.length;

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
    codeLine: 1,
    metadata: { "Target": `${target}`, "Scanned": "0" }
  });

  for (let i = 0; i < n; i++) {
    snapshot("Check element", `Compare arr[${i}] = ${values[i]} with target ${target}.`, {
      activeRange: [0, n - 1],
      compareIndices: [i],
      codeLine: 3,
      metadata: { "Target": `${target}`, "Checking": `arr[${i}] = ${values[i]}`, "Scanned": `${i + 1}` },
      pointers: [{ index: i, label: "i →", color: "var(--blue)" }]
    });

    if (values[i] === target) {
      snapshot("Target found", `arr[${i}] = ${values[i]} matches the target ${target}! Found at index ${i}.`, {
        activeRange: [0, n - 1],
        sortedIndices: [i],
        pivotIndex: i,
        codeLine: 4,
        metadata: { "Target": `${target}`, "Found At": `index ${i}`, "Scanned": `${i + 1}` },
        pointers: [{ index: i, label: "found", color: "var(--green)" }]
      });
      break;
    } else {
      snapshot("No match", `${values[i]} ≠ ${target}. Move to the next element.`, {
        activeRange: [0, n - 1],
        swapIndices: [i],
        codeLine: 3,
        metadata: { "Target": `${target}`, "Result": `${values[i]} ≠ ${target}`, "Scanned": `${i + 1}` },
        pointers: [{ index: i, label: "✗", color: "var(--red)" }]
      });
    }
  }

  snapshot("Complete", `Linear Search finished. Target ${target} was found after scanning ${Math.min(targetIndex + 1, n)} element${targetIndex > 0 ? "s" : ""}.`, {
    sortedIndices: values.map((_, i) => i),
    codeLine: 6,
    metadata: { "Target": `${target}`, "Time": "O(n)" }
  });

  return steps;
}
