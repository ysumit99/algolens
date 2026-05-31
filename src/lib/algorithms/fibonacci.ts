import type { AnimationStep, DPCell, DPState } from "@/lib/animation/types";

export function createFibonacciSteps(values: number[]): AnimationStep[] {
  const isMemo = values[0] === 2; // 1 = Tabulation, 2 = Memoization
  const n = values[1] || 6; // N value (default 6)

  const steps: AnimationStep[] = [];
  let stepIdCount = 0;

  function addStep(
    title: string,
    explanation: string,
    codeLine: number,
    cells: DPCell[][],
    memoMap?: Record<number, number>,
    metadata?: Record<string, string>
  ) {
    steps.push({
      id: `fib-${stepIdCount++}`,
      title,
      explanation,
      values: [...values],
      compareIndices: [],
      swapIndices: [],
      sortedIndices: [],
      codeLine,
      metadata: {
        "N": String(n),
        "Method": isMemo ? "Memoization (Top-Down)" : "Tabulation (Bottom-Up)",
        ...metadata
      },
      dpState: {
        type: "1d",
        rows: ["dp"],
        cols: Array.from({ length: n + 1 }, (_, i) => String(i)),
        cells,
        memoMap
      }
    });
  }

  // Initialize cells list
  const cols = n + 1;
  const initialCells: DPCell[][] = [
    Array.from({ length: cols }, (_, c) => ({
      row: 0,
      col: c,
      value: "",
      state: "default"
    }))
  ];

  if (!isMemo) {
    // ----------------------------------------------------
    // Tabulation Method (Bottom-Up)
    // ----------------------------------------------------
    const dpCells = JSON.parse(JSON.stringify(initialCells)) as DPCell[][];
    
    // Step 1: Initialize
    addStep(
      "Initialize DP Table",
      `Initialize a 1D DP table of size ${n + 1} to store computed Fibonacci numbers.`,
      1,
      JSON.parse(JSON.stringify(dpCells))
    );

    // Step 2: Base cases
    dpCells[0][0].value = 0;
    dpCells[0][0].state = "selected";
    addStep(
      "Set Base Case: dp[0]",
      "Define the first base case: dp[0] = 0.",
      2,
      JSON.parse(JSON.stringify(dpCells))
    );
    dpCells[0][0].state = "default";

    dpCells[0][1].value = 1;
    dpCells[0][1].state = "selected";
    addStep(
      "Set Base Case: dp[1]",
      "Define the second base case: dp[1] = 1.",
      3,
      JSON.parse(JSON.stringify(dpCells))
    );
    dpCells[0][1].state = "default";

    // Step 3: Loop fill
    const dpValues = [0, 1];
    for (let i = 2; i <= n; i++) {
      // Highlight referencing/comparing cells
      dpCells[0][i - 1].state = "comparing";
      dpCells[0][i - 2].state = "comparing";
      dpCells[0][i].state = "active";
      
      const val = dpValues[i - 1] + dpValues[i - 2];
      dpValues.push(val);
      dpCells[0][i].value = val;

      addStep(
        `Compute dp[${i}]`,
        `Calculate dp[${i}] = dp[${i - 1}] (${dpValues[i - 1]}) + dp[${i - 2}] (${dpValues[i - 2]}) = ${val}.`,
        5,
        JSON.parse(JSON.stringify(dpCells)),
        undefined,
        { "Current Step": `i = ${i}` }
      );

      // Revert states
      dpCells[0][i - 1].state = "default";
      dpCells[0][i - 2].state = "default";
      dpCells[0][i].state = "default";
    }

    // Finalize
    dpCells[0][n].state = "path";
    addStep(
      "Tabulation Completed",
      `The tabulation is complete! The ${n}th Fibonacci number is stored in dp[${n}] = ${dpValues[n]}.`,
      7,
      JSON.parse(JSON.stringify(dpCells))
    );
  } else {
    // ----------------------------------------------------
    // Memoization Method (Top-Down)
    // ----------------------------------------------------
    const memo: Record<number, number> = {};
    const dpCells = JSON.parse(JSON.stringify(initialCells)) as DPCell[][];

    // Helper to clone state
    function getCellsCopy() {
      return JSON.parse(JSON.stringify(dpCells)) as DPCell[][];
    }

    addStep(
      "Initialize Memoization Cache",
      `Initialize recursion call stack and an empty memoization map to cache intermediate results.`,
      1,
      getCellsCopy(),
      { ...memo }
    );

    function fib(k: number): number {
      // Update cell state to active
      dpCells[0][k].state = "active";

      // If cached
      if (k in memo) {
        dpCells[0][k].state = "path";
        addStep(
          `Cache Hit: fib(${k})`,
          `fib(${k}) is already present in our memoization cache. Return cached value ${memo[k]} directly without recursion.`,
          3,
          getCellsCopy(),
          { ...memo },
          { Stack: `fib(${k})` }
        );
        dpCells[0][k].state = "default";
        return memo[k];
      }

      addStep(
        `Call fib(${k})`,
        `Entering recursive call for fib(${k}). Check if base cases apply or value is cached.`,
        2,
        getCellsCopy(),
        { ...memo },
        { Stack: `fib(${k})` }
      );

      // Base cases
      if (k === 0) {
        dpCells[0][0].value = 0;
        dpCells[0][0].state = "selected";
        memo[0] = 0;
        addStep(
          "Base Case: fib(0)",
          "Reached base case: fib(0) = 0. Return 0.",
          4,
          getCellsCopy(),
          { ...memo },
          { Stack: "fib(0)" }
        );
        dpCells[0][0].state = "default";
        return 0;
      }
      if (k === 1) {
        dpCells[0][1].value = 1;
        dpCells[0][1].state = "selected";
        memo[1] = 1;
        addStep(
          "Base Case: fib(1)",
          "Reached base case: fib(1) = 1. Return 1.",
          5,
          getCellsCopy(),
          { ...memo },
          { Stack: "fib(1)" }
        );
        dpCells[0][1].state = "default";
        return 1;
      }

      // Recursive step
      addStep(
        `Recurse: fib(${k - 1}) + fib(${k - 2})`,
        `Value not cached. Recurse deeper to compute fib(${k - 1}) and fib(${k - 2}).`,
        6,
        getCellsCopy(),
        { ...memo },
        { Stack: `fib(${k}) → fib(${k - 1})` }
      );

      const res1 = fib(k - 1);
      
      // Update cell state to show right side recursion
      dpCells[0][k].state = "active";
      addStep(
        `Returned to fib(${k})`,
        `fib(${k - 1}) returned ${res1}. Now recurse right to compute fib(${k - 2}).`,
        6,
        getCellsCopy(),
        { ...memo },
        { Stack: `fib(${k}) → fib(${k - 2})` }
      );

      const res2 = fib(k - 2);

      // Relax / Solve
      const ans = res1 + res2;
      memo[k] = ans;
      dpCells[0][k].value = ans;
      dpCells[0][k].state = "selected";

      addStep(
        `Cache Result: fib(${k}) = ${ans}`,
        `Combine recursive results: fib(${k - 1}) (${res1}) + fib(${k - 2}) (${res2}) = ${ans}. Cache this value in our memo map.`,
        7,
        getCellsCopy(),
        { ...memo },
        { Stack: `fib(${k})` }
      );

      dpCells[0][k].state = "default";
      return ans;
    }

    fib(n);

    // Finalize
    dpCells[0][n].state = "path";
    addStep(
      "Memoization Completed",
      `The top-down recursion trace is complete! Cached result at fib(${n}) = ${memo[n]}.`,
      8,
      getCellsCopy(),
      { ...memo }
    );
  }

  return steps;
}
