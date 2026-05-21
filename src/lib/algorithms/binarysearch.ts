import type { AnimationStep } from "@/lib/animation/types";

export function createBinarySearchSteps(input: number[]): AnimationStep[] {
  const values = [...input].sort((a, b) => a - b);
  const steps: AnimationStep[] = [];
  const found: number[] = [];

  // Pick target at roughly 1/3 to give the search several interesting steps
  const targetIndex = Math.max(0, Math.floor(values.length / 3));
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
      sortedIndices: [...found],
      ...options
    });
  }

  snapshot(
    "Start",
    `Binary Search begins on the sorted array. Target value is ${target}.`,
    { activeRange: [0, values.length - 1], codeLine: 1 }
  );

  let low = 0;
  let high = values.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);

    snapshot(
      "Calculate mid",
      `mid = floor((${low} + ${high}) / 2) = ${mid}. Inspecting arr[${mid}] = ${values[mid]}.`,
      { activeRange: [low, high], pivotIndex: mid, codeLine: 3 }
    );

    if (values[mid] === target) {
      found.push(mid);
      snapshot(
        "Target found",
        `arr[${mid}] = ${values[mid]} matches the target ${target}. Search complete!`,
        { activeRange: [low, high], pivotIndex: mid, codeLine: 4 }
      );
      break;
    } else if (values[mid] < target) {
      snapshot(
        "Discard left half",
        `arr[${mid}] = ${values[mid]} < ${target}. The target must be to the right. Move low to ${mid + 1}.`,
        { activeRange: [low, high], compareIndices: [mid], codeLine: 5 }
      );
      low = mid + 1;
    } else {
      snapshot(
        "Discard right half",
        `arr[${mid}] = ${values[mid]} > ${target}. The target must be to the left. Move high to ${mid - 1}.`,
        { activeRange: [low, high], compareIndices: [mid], codeLine: 6 }
      );
      high = mid - 1;
    }
  }

  if (low > high) {
    snapshot(
      "Not found",
      `The search range is empty. Target ${target} was not found in the array.`,
      { codeLine: 7 }
    );
  }

  snapshot(
    "Complete",
    `Binary Search finished. Target ${target} was located in O(log n) time.`,
    {
      sortedIndices: values.map((_, index) => index),
      codeLine: 8
    }
  );

  return steps;
}
