import type { AnimationStep } from "@/lib/animation/types";

export function createMergeSortSteps(input: number[]): AnimationStep[] {
  const values = [...input];
  const steps: AnimationStep[] = [];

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

  function merge(left: number, middle: number, right: number) {
    const leftValues = values.slice(left, middle + 1);
    const rightValues = values.slice(middle + 1, right + 1);
    let leftCursor = 0;
    let rightCursor = 0;
    let writeIndex = left;

    snapshot(
      "Merge ranges",
      `Merge the sorted ranges ${left}-${middle} and ${middle + 1}-${right}.`,
      {
        activeRange: [left, right],
        codeLine: 6,
        pointers: [
          { index: left, label: 'L', color: 'var(--blue)' },
          { index: middle + 1, label: 'R', color: 'var(--violet)' },
          { index: left, label: 'write', color: 'var(--green)' }
        ]
      }
    );

    while (leftCursor < leftValues.length && rightCursor < rightValues.length) {
      const leftIndex = left + leftCursor;
      const rightIndex = middle + 1 + rightCursor;

      snapshot(
        "Compare fronts",
        `Compare ${leftValues[leftCursor]} and ${rightValues[rightCursor]}. The smaller value is written back first.`,
        {
          activeRange: [left, right],
          compareIndices: [leftIndex, rightIndex],
          codeLine: 6,
          pointers: [
            { index: leftIndex, label: 'L', color: 'var(--blue)' },
            { index: rightIndex, label: 'R', color: 'var(--violet)' },
            { index: writeIndex, label: 'write', color: 'var(--green)' }
          ]
        }
      );

      if (leftValues[leftCursor] <= rightValues[rightCursor]) {
        values[writeIndex] = leftValues[leftCursor];
        leftCursor += 1;
      } else {
        values[writeIndex] = rightValues[rightCursor];
        rightCursor += 1;
      }

      snapshot("Write merged value", `Index ${writeIndex} now holds ${values[writeIndex]}.`, {
        activeRange: [left, right],
        swapIndices: [writeIndex],
        codeLine: 6,
        pointers: [
          { index: writeIndex, label: 'write', color: 'var(--green)' }
        ]
      });
      writeIndex += 1;
    }

    while (leftCursor < leftValues.length) {
      values[writeIndex] = leftValues[leftCursor];
      snapshot("Copy remainder", `Copy ${values[writeIndex]} from the left range.`, {
        activeRange: [left, right],
        swapIndices: [writeIndex],
        codeLine: 6,
        pointers: [
          { index: writeIndex, label: 'write', color: 'var(--green)' },
          { index: left + leftCursor, label: 'L', color: 'var(--blue)' }
        ]
      });
      leftCursor += 1;
      writeIndex += 1;
    }

    while (rightCursor < rightValues.length) {
      values[writeIndex] = rightValues[rightCursor];
      snapshot("Copy remainder", `Copy ${values[writeIndex]} from the right range.`, {
        activeRange: [left, right],
        swapIndices: [writeIndex],
        codeLine: 6,
        pointers: [
          { index: writeIndex, label: 'write', color: 'var(--green)' },
          { index: middle + 1 + rightCursor, label: 'R', color: 'var(--violet)' }
        ]
      });
      rightCursor += 1;
      writeIndex += 1;
    }

    snapshot("Range sorted", `The range from index ${left} to ${right} is now sorted.`, {
      activeRange: [left, right],
      sortedIndices: Array.from({ length: right - left + 1 }, (_, index) => left + index),
      codeLine: 6
    });
  }

  function mergeSort(left: number, right: number) {
    snapshot(
      "Inspect range",
      left < right
        ? `Split the range from index ${left} to ${right}.`
        : `The range at index ${left} has one item, so it is already sorted.`,
      {
        activeRange: [left, right],
        codeLine: left < right ? 2 : 1,
        pointers: [
          { index: left, label: 'L', color: 'var(--muted)' },
          ...(left !== right ? [{ index: right, label: 'R', color: 'var(--muted)' }] : [])
        ]
      }
    );

    if (left >= right) {
      return;
    }

    const middle = Math.floor((left + right) / 2);
    snapshot("Split range", `Divide at index ${middle}: left ${left}-${middle}, right ${middle + 1}-${right}.`, {
      activeRange: [left, right],
      codeLine: 2,
      pointers: [
        { index: left, label: 'L', color: 'var(--muted)' },
        { index: middle, label: 'mid', color: 'var(--yellow)' },
        { index: right, label: 'R', color: 'var(--muted)' }
      ]
    });

    mergeSort(left, middle);
    mergeSort(middle + 1, right);
    merge(left, middle, right);
  }

  snapshot("Start", "Merge Sort begins by recursively splitting the input array.", {
    activeRange: [0, values.length - 1],
    codeLine: 1
  });

  mergeSort(0, values.length - 1);

  snapshot("Complete", "Every item is now in sorted order.", {
    sortedIndices: values.map((_, index) => index),
    codeLine: 5
  });

  return steps;
}
