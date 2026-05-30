import type { AnimationStep } from "@/lib/animation/types";

export function createQuickSortSteps(input: number[]): AnimationStep[] {
  const values = [...input];
  const steps: AnimationStep[] = [];
  const sorted = new Set<number>();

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

  function swap(left: number, right: number) {
    const temp = values[left];
    values[left] = values[right];
    values[right] = temp;
  }

  function partition(low: number, high: number) {
    const pivot = values[high];
    let boundary = low - 1;

    snapshot(
      "Choose pivot",
      `Use ${pivot} as the pivot for the active range from index ${low} to ${high}.`,
      {
        activeRange: [low, high],
        pivotIndex: high,
        codeLine: 3,
        pointers: [
          { index: low, label: 'L', color: 'var(--muted)' },
          { index: high, label: 'pivot', color: 'var(--yellow)' }
        ]
      }
    );

    for (let cursor = low; cursor < high; cursor += 1) {
      snapshot(
        "Compare with pivot",
        `${values[cursor]} is compared with pivot ${pivot}. Values smaller than the pivot move left of the boundary.`,
        {
          activeRange: [low, high],
          compareIndices: [cursor, high],
          pivotIndex: high,
          codeLine: 3,
          pointers: [
            { index: cursor, label: 'j', color: 'var(--blue)' },
            { index: high, label: 'pivot', color: 'var(--yellow)' },
            ...(boundary >= low ? [{ index: boundary, label: 'bnd', color: 'var(--green)' }] : [])
          ]
        }
      );

      if (values[cursor] < pivot) {
        boundary += 1;
        swap(boundary, cursor);
        snapshot(
          "Swap into lower partition",
          `${values[boundary]} is now inside the lower partition. The boundary advances to index ${boundary}.`,
          {
            activeRange: [low, high],
            swapIndices: [boundary, cursor],
            pivotIndex: high,
            codeLine: 3,
            pointers: [
              { index: boundary, label: 'bnd', color: 'var(--green)' },
              { index: cursor, label: 'j', color: 'var(--blue)' },
              { index: high, label: 'pivot', color: 'var(--yellow)' }
            ]
          }
        );
      }
    }

    swap(boundary + 1, high);
    sorted.add(boundary + 1);
    snapshot(
      "Place pivot",
      `The pivot ${values[boundary + 1]} is placed in its final sorted position at index ${boundary + 1}.`,
      {
        activeRange: [low, high],
        swapIndices: [boundary + 1, high],
        pivotIndex: boundary + 1,
        codeLine: 3,
        pointers: [
          { index: boundary + 1, label: 'pivot', color: 'var(--yellow)' }
        ]
      }
    );

    return boundary + 1;
  }

  function quickSort(low: number, high: number) {
    snapshot(
      "Inspect range",
      low < high
        ? `Quick Sort is working on the range from index ${low} to ${high}.`
        : `The range from index ${low} to ${high} has zero or one item, so it is already sorted.`,
      {
        activeRange: [low, high],
        codeLine: low < high ? 3 : 2,
        pointers: [
          { index: low, label: 'low', color: 'var(--muted)' },
          ...(low !== high ? [{ index: high, label: 'high', color: 'var(--muted)' }] : [])
        ]
      }
    );

    if (low >= high) {
      if (low === high) sorted.add(low);
      return;
    }

    const pivot = partition(low, high);
    quickSort(low, pivot - 1);
    quickSort(pivot + 1, high);
  }

  snapshot("Start", "Quick Sort begins with the full input array.", {
    activeRange: [0, values.length - 1],
    codeLine: 1
  });

  quickSort(0, values.length - 1);

  values.forEach((_, index) => sorted.add(index));
  snapshot("Complete", "Every item is now in sorted order.", {
    sortedIndices: values.map((_, index) => index),
    codeLine: 6
  });

  return steps;
}
