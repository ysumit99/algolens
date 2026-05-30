import type { AnimationStep } from "@/lib/animation/types";

export function createBubbleSortSteps(input: number[]): AnimationStep[] {
  const values = [...input];
  const steps: AnimationStep[] = [];
  const sorted = new Set<number>();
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
      sortedIndices: [...sorted],
      ...options
    });
  }

  snapshot("Start", "Bubble Sort begins. It repeatedly steps through the list, comparing adjacent elements and swapping them if they are in the wrong order.", {
    activeRange: [0, n - 1],
    codeLine: 1
  });

  for (let pass = 0; pass < n - 1; pass++) {
    let swapped = false;
    const end = n - 1 - pass;

    snapshot("New pass", `Starting pass ${pass + 1}. Compare adjacent pairs from index 0 to ${end}.`, {
      activeRange: [0, end],
      codeLine: 2,
      pointers: [
        { index: 0, label: 'j', color: 'var(--blue)' },
        { index: end, label: 'end', color: 'var(--muted)' }
      ]
    });

    for (let j = 0; j < end; j++) {
      snapshot("Compare adjacent", `Compare ${values[j]} and ${values[j + 1]}.`, {
        activeRange: [0, end],
        compareIndices: [j, j + 1],
        codeLine: 3,
        pointers: [
          { index: j, label: 'j', color: 'var(--blue)' },
          { index: j + 1, label: 'j+1', color: 'var(--violet)' }
        ]
      });

      if (values[j] > values[j + 1]) {
        const temp = values[j];
        values[j] = values[j + 1];
        values[j + 1] = temp;
        swapped = true;

        snapshot("Swap", `${values[j + 1]} > ${values[j]}, so swap them.`, {
          activeRange: [0, end],
          swapIndices: [j, j + 1],
          codeLine: 4,
          pointers: [
            { index: j, label: 'j', color: 'var(--blue)' },
            { index: j + 1, label: 'j+1', color: 'var(--violet)' }
          ]
        });
      }
    }

    sorted.add(end);
    snapshot("Pass complete", `Pass ${pass + 1} finished. ${values[end]} is now in its final position at index ${end}.`, {
      activeRange: [0, end - 1],
      codeLine: 5,
      pointers: [
        { index: end, label: 'sorted', color: 'var(--green)' }
      ]
    });

    if (!swapped) {
      snapshot("Early exit", "No swaps occurred in this pass — the array is already sorted.", {
        codeLine: 6
      });
      break;
    }
  }

  for (let i = 0; i < n; i++) sorted.add(i);
  snapshot("Complete", "Bubble Sort finished. Every element is in sorted order.", {
    sortedIndices: values.map((_, i) => i),
    codeLine: 7
  });

  return steps;
}
