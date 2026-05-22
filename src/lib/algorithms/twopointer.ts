import type { AnimationStep } from "@/lib/animation/types";

export function createTwoPointerSteps(input: number[]): AnimationStep[] {
  const values = [...input].sort((a, b) => a - b);
  const steps: AnimationStep[] = [];
  const n = values.length;

  // Pick a target sum that is guaranteed to have a pair
  const leftTarget = Math.floor(n / 3);
  const rightTarget = Math.floor(n * 2 / 3);
  const target = values[leftTarget] + values[rightTarget];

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

  snapshot("Start", `Two Pointer technique begins on the sorted array. Find two numbers that sum to ${target}. Left pointer starts at index 0, right pointer at index ${n - 1}.`, {
    activeRange: [0, n - 1],
    codeLine: 1
  });

  let left = 0;
  let right = n - 1;

  while (left < right) {
    const sum = values[left] + values[right];

    snapshot("Compute sum", `Left pointer at index ${left} (${values[left]}) + Right pointer at index ${right} (${values[right]}) = ${sum}. Target is ${target}.`, {
      activeRange: [left, right],
      compareIndices: [left, right],
      codeLine: 3
    });

    if (sum === target) {
      snapshot("Pair found", `${values[left]} + ${values[right]} = ${target}. Found the target pair at indices ${left} and ${right}!`, {
        activeRange: [left, right],
        sortedIndices: [left, right],
        codeLine: 4
      });
      break;
    } else if (sum < target) {
      snapshot("Move left pointer →", `Sum ${sum} < ${target}. We need a larger sum, so move the left pointer right to index ${left + 1}.`, {
        activeRange: [left, right],
        swapIndices: [left],
        codeLine: 5
      });
      left++;
    } else {
      snapshot("Move right pointer ←", `Sum ${sum} > ${target}. We need a smaller sum, so move the right pointer left to index ${right - 1}.`, {
        activeRange: [left, right],
        swapIndices: [right],
        codeLine: 6
      });
      right--;
    }
  }

  snapshot("Complete", `Two Pointer search finished. The pair summing to ${target} was found in O(n) time with O(1) space.`, {
    sortedIndices: values.map((_, i) => i),
    codeLine: 8
  });

  return steps;
}
