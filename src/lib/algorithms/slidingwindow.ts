import type { AnimationStep } from "@/lib/animation/types";

export function createSlidingWindowSteps(input: number[]): AnimationStep[] {
  const values = [...input];
  const steps: AnimationStep[] = [];
  const n = values.length;
  const k = Math.min(3, n); // window size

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

  snapshot("Start", `Sliding Window begins. Find the maximum sum of any ${k} consecutive elements. Window size k = ${k}.`, {
    activeRange: [0, n - 1],
    codeLine: 1
  });

  // Build initial window
  let windowSum = 0;
  for (let i = 0; i < k; i++) {
    windowSum += values[i];
    snapshot("Build initial window", `Add arr[${i}] = ${values[i]} to the window. Current window sum = ${windowSum}.`, {
      activeRange: [0, i],
      compareIndices: [i],
      codeLine: 2
    });
  }

  let maxSum = windowSum;
  let maxStart = 0;

  snapshot("Initial window complete", `First window [0..${k - 1}] has sum ${windowSum}. This is the current maximum.`, {
    activeRange: [0, k - 1],
    sortedIndices: Array.from({ length: k }, (_, i) => i),
    codeLine: 3
  });

  // Slide the window
  for (let i = k; i < n; i++) {
    const removed = values[i - k];
    const added = values[i];
    windowSum = windowSum - removed + added;

    snapshot("Slide window", `Remove arr[${i - k}] = ${removed} from the left, add arr[${i}] = ${added} from the right. New window sum = ${windowSum}.`, {
      activeRange: [i - k + 1, i],
      swapIndices: [i - k],
      compareIndices: [i],
      codeLine: 5
    });

    if (windowSum > maxSum) {
      maxSum = windowSum;
      maxStart = i - k + 1;

      snapshot("New maximum", `Window sum ${windowSum} > previous maximum ${maxSum - (added - removed)}. New max = ${maxSum} at window [${maxStart}..${i}].`, {
        activeRange: [maxStart, i],
        sortedIndices: Array.from({ length: k }, (_, j) => maxStart + j),
        codeLine: 6
      });
    } else {
      snapshot("Not a maximum", `Window sum ${windowSum} ≤ current maximum ${maxSum}. Continue sliding.`, {
        activeRange: [i - k + 1, i],
        codeLine: 5
      });
    }
  }

  snapshot("Complete", `Sliding Window finished. Maximum sum of ${k} consecutive elements is ${maxSum} at window [${maxStart}..${maxStart + k - 1}].`, {
    sortedIndices: Array.from({ length: k }, (_, i) => maxStart + i),
    codeLine: 7
  });

  return steps;
}
