import type { AnimationStep } from "@/lib/animation/types";

export function createInterpolationSearchSteps(input: number[]): AnimationStep[] {
  const values = [...input].sort((a, b) => a - b);
  const steps: AnimationStep[] = [];
  const n = values.length;

  const targetIndex = Math.max(0, Math.floor(n / 3));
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

  snapshot("Start", `Interpolation Search begins on the sorted array. Target value is ${target}. Unlike binary search, the probe position is estimated using value distribution.`, {
    activeRange: [0, n - 1],
    codeLine: 1,
    metadata: { "Target": `${target}`, "Low": "0", "High": `${n - 1}` },
    pointers: [
      { index: 0, label: "low", color: "var(--muted)" },
      { index: n - 1, label: "high", color: "var(--muted)" }
    ]
  });

  let low = 0;
  let high = n - 1;

  while (low <= high && target >= values[low] && target <= values[high]) {
    let pos: number;
    if (values[high] === values[low]) {
      pos = low;
    } else {
      pos = low + Math.floor(((target - values[low]) * (high - low)) / (values[high] - values[low]));
    }
    pos = Math.min(Math.max(pos, low), high);

    snapshot("Calculate probe", `Probe = ${low} + ⌊((${target} − ${values[low]}) × (${high} − ${low})) / (${values[high]} − ${values[low]})⌋ = ${pos}. Check arr[${pos}] = ${values[pos]}.`, {
      activeRange: [low, high],
      pivotIndex: pos,
      codeLine: 4,
      metadata: {
        "Target": `${target}`,
        "Low": `${low} → ${values[low]}`,
        "High": `${high} → ${values[high]}`,
        "Probe": `${pos} → ${values[pos]}`
      },
      pointers: [
        { index: low, label: "low", color: "var(--muted)" },
        { index: pos, label: "probe", color: "var(--yellow)" },
        { index: high, label: "high", color: "var(--muted)" }
      ]
    });

    if (values[pos] === target) {
      snapshot("Target found", `arr[${pos}] = ${values[pos]} matches the target ${target}! Found at index ${pos}.`, {
        activeRange: [low, high],
        sortedIndices: [pos],
        pivotIndex: pos,
        codeLine: 5,
        metadata: { "Target": `${target}`, "Found At": `index ${pos}`, "Result": "Found ✨" },
        pointers: [{ index: pos, label: "found", color: "var(--green)" }]
      });
      break;
    } else if (values[pos] < target) {
      snapshot("Search right", `arr[${pos}] = ${values[pos]} < ${target}. Narrow range to [${pos + 1}..${high}].`, {
        activeRange: [low, high],
        compareIndices: [pos],
        codeLine: 6,
        metadata: {
          "Target": `${target}`,
          "arr[probe]": `${values[pos]} < ${target}`,
          "New Low": `${pos + 1}`
        },
        pointers: [
          { index: low, label: "low", color: "var(--muted)" },
          { index: pos, label: "probe", color: "var(--red)" },
          { index: high, label: "high", color: "var(--muted)" }
        ]
      });
      low = pos + 1;
    } else {
      snapshot("Search left", `arr[${pos}] = ${values[pos]} > ${target}. Narrow range to [${low}..${pos - 1}].`, {
        activeRange: [low, high],
        compareIndices: [pos],
        codeLine: 7,
        metadata: {
          "Target": `${target}`,
          "arr[probe]": `${values[pos]} > ${target}`,
          "New High": `${pos - 1}`
        },
        pointers: [
          { index: low, label: "low", color: "var(--muted)" },
          { index: pos, label: "probe", color: "var(--red)" },
          { index: high, label: "high", color: "var(--muted)" }
        ]
      });
      high = pos - 1;
    }
  }

  snapshot("Complete", `Interpolation Search finished. Target ${target} was located using value-based probing in O(log log n) average time.`, {
    sortedIndices: values.map((_, i) => i),
    codeLine: 9,
    metadata: { "Target": `${target}`, "Time": "O(log log n)" }
  });

  return steps;
}
