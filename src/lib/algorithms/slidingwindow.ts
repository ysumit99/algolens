import type { AnimationStep } from "@/lib/animation/types";

export function createSlidingWindowSteps(input: number[]): AnimationStep[] {
  const values = [...input];
  const steps: AnimationStep[] = [];
  const n = values.length;
  const k = Math.min(3, n);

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

  snapshot("Start", `Find the maximum sum of any ${k} consecutive elements. The window slides from left to right, adding one element and removing one each step.`, {
    activeRange: [0, n - 1],
    codeLine: 1,
    metadata: { "Window Size": `${k}`, "Window Sum": "—", "Max Sum": "—" }
  });

  // Build initial window
  let windowSum = 0;
  for (let i = 0; i < k; i++) {
    windowSum += values[i];
    snapshot("Building initial window", `Adding arr[${i}] = ${values[i]} into the first window. Running sum = ${windowSum}.`, {
      activeRange: [0, i],
      compareIndices: [i],
      codeLine: 2,
      metadata: {
        "Window": `[${0}..${i}]`,
        "Window Sum": `${windowSum}`,
        "Max Sum": "—"
      },
      pointers: [{ index: i, label: "+", color: "var(--green)" }]
    });
  }

  let maxSum = windowSum;
  let maxStart = 0;

  snapshot("Initial window ready", `First window [0..${k - 1}] has sum ${windowSum}. This is our initial maximum.`, {
    activeRange: [0, k - 1],
    sortedIndices: Array.from({ length: k }, (_, i) => i),
    codeLine: 3,
    metadata: {
      "Window": `[0..${k - 1}]`,
      "Window Sum": `${windowSum}`,
      "Max Sum": `${maxSum}`,
      "Max Window": `[0..${k - 1}]`
    }
  });

  // Slide the window
  for (let i = k; i < n; i++) {
    const removed = values[i - k];
    const added = values[i];
    const prevSum = windowSum;
    windowSum = windowSum - removed + added;
    const windowStart = i - k + 1;
    const windowEnd = i;

    snapshot("Slide window →", `Remove arr[${i - k}] = ${removed} from the left. Add arr[${i}] = ${added} from the right. Sum: ${prevSum} − ${removed} + ${added} = ${windowSum}.`, {
      activeRange: [windowStart, windowEnd],
      swapIndices: [i - k],
      compareIndices: [i],
      codeLine: 5,
      metadata: {
        "Removing": `arr[${i - k}] = ${removed}`,
        "Adding": `arr[${i}] = ${added}`,
        "Window": `[${windowStart}..${windowEnd}]`,
        "Window Sum": `${windowSum}`,
        "Max Sum": `${maxSum}`
      },
      pointers: [
        { index: i - k, label: "−", color: "var(--red)" },
        { index: i, label: "+", color: "var(--green)" }
      ]
    });

    if (windowSum > maxSum) {
      maxSum = windowSum;
      maxStart = windowStart;

      snapshot("✨ New maximum found!", `Window sum ${windowSum} beats the previous maximum of ${maxSum - (windowSum - prevSum)}. New best window is [${maxStart}..${windowEnd}].`, {
        activeRange: [maxStart, windowEnd],
        sortedIndices: Array.from({ length: k }, (_, j) => maxStart + j),
        codeLine: 6,
        metadata: {
          "Window": `[${maxStart}..${windowEnd}]`,
          "Window Sum": `${windowSum}`,
          "Max Sum": `${maxSum} ✨`,
          "Max Window": `[${maxStart}..${windowEnd}]`
        }
      });
    } else {
      snapshot("Not a new maximum", `Window sum ${windowSum} ≤ current max ${maxSum}. Keep sliding.`, {
        activeRange: [windowStart, windowEnd],
        codeLine: 5,
        metadata: {
          "Window": `[${windowStart}..${windowEnd}]`,
          "Window Sum": `${windowSum}`,
          "Max Sum": `${maxSum}`,
          "Max Window": `[${maxStart}..${maxStart + k - 1}]`
        }
      });
    }
  }

  snapshot("Complete", `Maximum sum of ${k} consecutive elements is ${maxSum}, found at window [${maxStart}..${maxStart + k - 1}].`, {
    sortedIndices: Array.from({ length: k }, (_, i) => maxStart + i),
    codeLine: 7,
    metadata: {
      "Window Size": `${k}`,
      "Max Sum": `${maxSum}`,
      "Best Window": `[${maxStart}..${maxStart + k - 1}]`,
      "Elements": values.slice(maxStart, maxStart + k).join(" + ")
    }
  });

  return steps;
}
