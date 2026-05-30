import type { AnimationStep } from "@/lib/animation/types";

export function createBinarySearchSteps(input: number[]): AnimationStep[] {
  const values = [...input].sort((a, b) => a - b);
  const steps: AnimationStep[] = [];
  const found: number[] = [];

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

  snapshot("Start", `Search for target ${target} in the sorted array. Each step halves the search range.`, {
    activeRange: [0, values.length - 1],
    codeLine: 1,
    metadata: { "Target": `${target}`, "Low": "0", "High": `${values.length - 1}`, "Range Size": `${values.length}` },
    pointers: [
      { index: 0, label: "low", color: "var(--muted)" },
      { index: values.length - 1, label: "high", color: "var(--muted)" }
    ]
  });

  let low = 0;
  let high = values.length - 1;
  let iteration = 0;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    iteration++;

    snapshot("Calculate mid", `Iteration ${iteration}: mid = ⌊(${low} + ${high}) / 2⌋ = ${mid}. Checking arr[${mid}] = ${values[mid]}.`, {
      activeRange: [low, high],
      pivotIndex: mid,
      codeLine: 3,
      metadata: {
        "Target": `${target}`,
        "Low": `${low}`,
        "High": `${high}`,
        "Mid": `${mid} → ${values[mid]}`,
        "Range Size": `${high - low + 1}`
      },
      pointers: [
        { index: low, label: "low", color: "var(--muted)" },
        { index: mid, label: "mid", color: "var(--yellow)" },
        { index: high, label: "high", color: "var(--muted)" }
      ]
    });

    if (values[mid] === target) {
      found.push(mid);
      snapshot("✨ Target found!", `arr[${mid}] = ${values[mid]} matches target ${target}. Found in ${iteration} iteration${iteration > 1 ? "s" : ""}!`, {
        activeRange: [low, high],
        pivotIndex: mid,
        codeLine: 4,
        metadata: {
          "Target": `${target}`,
          "Found At": `index ${mid}`,
          "Iterations": `${iteration}`,
          "Result": "Found ✨"
        },
        pointers: [{ index: mid, label: "found", color: "var(--green)" }]
      });
      break;
    } else if (values[mid] < target) {
      snapshot("Discard left half →", `${values[mid]} < ${target}. Target is in the right half. Move low to ${mid + 1}. Eliminated ${mid - low + 1} element${mid - low > 0 ? "s" : ""}.`, {
        activeRange: [low, high],
        compareIndices: [mid],
        codeLine: 5,
        metadata: {
          "Target": `${target}`,
          "arr[mid]": `${values[mid]} < ${target}`,
          "New Low": `${mid + 1}`,
          "Eliminated": `${mid - low + 1} elements`
        },
        pointers: [
          { index: low, label: "low", color: "var(--muted)" },
          { index: mid, label: "mid", color: "var(--red)" },
          { index: high, label: "high", color: "var(--muted)" }
        ]
      });
      low = mid + 1;
    } else {
      snapshot("Discard right half ←", `${values[mid]} > ${target}. Target is in the left half. Move high to ${mid - 1}. Eliminated ${high - mid + 1} element${high - mid > 0 ? "s" : ""}.`, {
        activeRange: [low, high],
        compareIndices: [mid],
        codeLine: 6,
        metadata: {
          "Target": `${target}`,
          "arr[mid]": `${values[mid]} > ${target}`,
          "New High": `${mid - 1}`,
          "Eliminated": `${high - mid + 1} elements`
        },
        pointers: [
          { index: low, label: "low", color: "var(--muted)" },
          { index: mid, label: "mid", color: "var(--red)" },
          { index: high, label: "high", color: "var(--muted)" }
        ]
      });
      high = mid - 1;
    }
  }

  if (low > high) {
    snapshot("Not found", `Search range is empty (low ${low} > high ${high}). Target ${target} not in the array.`, {
      codeLine: 7,
      metadata: { "Target": `${target}`, "Result": "Not Found", "Iterations": `${iteration}` }
    });
  }

  snapshot("Complete", `Binary Search finished in ${iteration} iteration${iteration > 1 ? "s" : ""}. O(log n) time.`, {
    sortedIndices: values.map((_, index) => index),
    codeLine: 8,
    metadata: { "Target": `${target}`, "Iterations": `${iteration}`, "Time": "O(log n)" }
  });

  return steps;
}
