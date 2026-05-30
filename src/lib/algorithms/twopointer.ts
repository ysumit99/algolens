import type { AnimationStep } from "@/lib/animation/types";

export function createTwoPointerSteps(input: number[]): AnimationStep[] {
  const values = [...input].sort((a, b) => a - b);
  const steps: AnimationStep[] = [];
  const n = values.length;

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

  snapshot("Start", `Find two numbers in the sorted array that sum to ${target}. Place one pointer at the start and one at the end, then converge.`, {
    activeRange: [0, n - 1],
    codeLine: 1,
    metadata: { "Target Sum": `${target}`, "Left →": `idx 0 = ${values[0]}`, "← Right": `idx ${n - 1} = ${values[n - 1]}` },
    pointers: [
      { index: 0, label: "L →", color: "var(--blue)" },
      { index: n - 1, label: "← R", color: "var(--violet)" }
    ]
  });

  let left = 0;
  let right = n - 1;

  while (left < right) {
    const sum = values[left] + values[right];

    snapshot("Compute sum", `Left (${values[left]}) + Right (${values[right]}) = ${sum}. Target is ${target}.`, {
      activeRange: [left, right],
      compareIndices: [left, right],
      codeLine: 3,
      metadata: {
        "Left →": `idx ${left} = ${values[left]}`,
        "← Right": `idx ${right} = ${values[right]}`,
        "Current Sum": `${sum}`,
        "Target Sum": `${target}`,
        "Comparison": sum === target ? "= ✓" : sum < target ? `${sum} < ${target}` : `${sum} > ${target}`
      },
      pointers: [
        { index: left, label: "L →", color: "var(--blue)" },
        { index: right, label: "← R", color: "var(--violet)" }
      ]
    });

    if (sum === target) {
      snapshot("✨ Pair found!", `${values[left]} + ${values[right]} = ${target}. Found the pair at indices ${left} and ${right}!`, {
        activeRange: [left, right],
        sortedIndices: [left, right],
        codeLine: 4,
        metadata: {
          "Left →": `idx ${left} = ${values[left]}`,
          "← Right": `idx ${right} = ${values[right]}`,
          "Sum": `${values[left]} + ${values[right]} = ${target} ✨`
        },
        pointers: [
          { index: left, label: "L ✓", color: "var(--green)" },
          { index: right, label: "R ✓", color: "var(--green)" }
        ]
      });
      break;
    } else if (sum < target) {
      snapshot("Sum too small → move left", `${sum} < ${target}. Need a larger sum, so advance the left pointer to the next larger value.`, {
        activeRange: [left, right],
        swapIndices: [left],
        codeLine: 5,
        metadata: {
          "Left →": `idx ${left} → ${left + 1}`,
          "← Right": `idx ${right} = ${values[right]}`,
          "Why": `${sum} < ${target}, need larger`
        },
        pointers: [
          { index: left, label: "L →→", color: "var(--red)" },
          { index: right, label: "← R", color: "var(--violet)" }
        ]
      });
      left++;
    } else {
      snapshot("Sum too large ← move right", `${sum} > ${target}. Need a smaller sum, so move the right pointer to the next smaller value.`, {
        activeRange: [left, right],
        swapIndices: [right],
        codeLine: 6,
        metadata: {
          "Left →": `idx ${left} = ${values[left]}`,
          "← Right": `idx ${right} → ${right - 1}`,
          "Why": `${sum} > ${target}, need smaller`
        },
        pointers: [
          { index: left, label: "L →", color: "var(--blue)" },
          { index: right, label: "←← R", color: "var(--red)" }
        ]
      });
      right--;
    }
  }

  snapshot("Complete", `Two Pointer search finished. The pair summing to ${target} was found in O(n) time.`, {
    sortedIndices: values.map((_, i) => i),
    codeLine: 8,
    metadata: { "Result": `${values[leftTarget]} + ${values[rightTarget]} = ${target}`, "Time": "O(n)", "Space": "O(1)" }
  });

  return steps;
}
