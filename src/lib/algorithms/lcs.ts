import type { AnimationStep, DPCell, DPState } from "@/lib/animation/types";

export function createLCSSteps(values: number[]): AnimationStep[] {
  // Decode preset strings
  const presetIndex = values[0] || 1;
  let A = "STONE";
  let B = "LONGEST";

  if (presetIndex === 2) {
    A = "HERO";
    B = "HEARING";
  } else if (presetIndex === 3) {
    A = "ABCBDAB";
    B = "BDCABA";
  }

  const n = A.length;
  const m = B.length;

  const steps: AnimationStep[] = [];
  let stepIdCount = 0;

  // Rows represent string A (+1 for base case), Cols represent string B (+1)
  const rows = ["", ...A.split("")];
  const cols = ["", ...B.split("")];

  // Initialize cells list
  const initialCells: DPCell[][] = Array.from({ length: n + 1 }, (_, r) =>
    Array.from({ length: m + 1 }, (_, c) => ({
      row: r,
      col: c,
      value: "",
      state: "default"
    }))
  );

  function addStep(
    title: string,
    explanation: string,
    codeLine: number,
    cells: DPCell[][],
    metadata?: Record<string, string>
  ) {
    steps.push({
      id: `lcs-${stepIdCount++}`,
      title,
      explanation,
      values: [...values],
      compareIndices: [],
      swapIndices: [],
      sortedIndices: [],
      codeLine,
      metadata: {
        "String A": A,
        "String B": B,
        ...metadata
      },
      dpState: {
        type: "2d",
        rows,
        cols,
        cells: JSON.parse(JSON.stringify(cells)) as DPCell[][]
      }
    });
  }

  const dpCells = JSON.parse(JSON.stringify(initialCells)) as DPCell[][];

  // Step 1: Initialize table
  addStep(
    "Initialize 2D Table",
    `Create a 2D matrix of size ${n + 1}x${m + 1} to store LCS lengths for subsequences of A ("${A}") and B ("${B}").`,
    1,
    dpCells
  );

  // Step 2: Set base cases (Row 0 and Col 0 to 0)
  for (let r = 0; r <= n; r++) {
    dpCells[r][0].value = 0;
    dpCells[r][0].state = "selected";
  }
  for (let c = 0; c <= m; c++) {
    dpCells[0][c].value = 0;
    dpCells[0][c].state = "selected";
  }

  addStep(
    "Set Base Cases (0s)",
    `Fill the base cases: DP[i][0] = 0 and DP[0][j] = 0, as an empty string has LCS length of 0.`,
    2,
    dpCells
  );

  // Reset base case cell states
  for (let r = 0; r <= n; r++) dpCells[r][0].state = "default";
  for (let c = 0; c <= m; c++) dpCells[0][c].state = "default";

  // Double loop to solve DP
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const charA = A[i - 1];
      const charB = B[j - 1];
      
      dpCells[i][j].state = "active";

      if (charA === charB) {
        // Highlight matching characters & diagonal cell
        dpCells[i - 1][j - 1].state = "comparing";
        dp[i][j] = dp[i - 1][j - 1] + 1;
        dpCells[i][j].value = dp[i][j];

        addStep(
          `Characters Match: A[${i}] === B[${j}]`,
          `Character A[${i - 1}] matches B[${j - 1}]. We add 1 to the diagonal: DP[${i}][${j}] = DP[${i - 1}][${j - 1}] (${dp[i - 1][j - 1]}) + 1 = ${dp[i][j]}.`,
          4,
          dpCells,
          { "Current Check": `i=${i}, j=${j}` }
        );

        dpCells[i - 1][j - 1].state = "default";
      } else {
        // Highlight top and left cells
        dpCells[i - 1][j].state = "comparing";
        dpCells[i][j - 1].state = "comparing";
        
        const topVal = dp[i - 1][j];
        const leftVal = dp[i][j - 1];
        dp[i][j] = Math.max(topVal, leftVal);
        dpCells[i][j].value = dp[i][j];

        addStep(
          `Mismatch: A[${i}] !== B[${j}]`,
          `Character A[${i - 1}] does not match B[${j - 1}]. Take max of Top cell (${topVal}) and Left cell (${leftVal}): DP[${i}][${j}] = ${dp[i][j]}.`,
          6,
          dpCells,
          { "Current Check": `i=${i}, j=${j}` }
        );

        dpCells[i - 1][j].state = "default";
        dpCells[i][j - 1].state = "default";
      }

      dpCells[i][j].state = "default";
    }
  }

  // Table filled!
  addStep(
    "Table Fully Filled",
    `DP matrix is fully populated! The length of the Longest Common Subsequence is stored in the bottom-right cell: DP[${n}][${m}] = ${dp[n][m]}.`,
    7,
    dpCells
  );

  // ----------------------------------------------------
  // Backtracking Path Optimal Reconstruction
  // ----------------------------------------------------
  let i = n;
  let j = m;
  let lcsString = "";

  addStep(
    "Start Optimal Path Reconstruction",
    `Now we backtrack from DP[${n}][${m}] to reconstruct the actual LCS string sequence.`,
    8,
    dpCells,
    { "Reconstructed LCS": "" }
  );

  while (i > 0 && j > 0) {
    dpCells[i][j].state = "path";

    if (A[i - 1] === B[j - 1]) {
      lcsString = A[i - 1] + lcsString;
      
      addStep(
        `Match Found: Character "${A[i - 1]}"`,
        `Since character A[${i - 1}] matches B[${j - 1}], we include "${A[i - 1]}" in our LCS and traverse diagonally left-up to DP[${i - 1}][${j - 1}].`,
        9,
        dpCells,
        { "Reconstructed LCS": lcsString }
      );
      
      i--;
      j--;
    } else {
      // Reconstruct non-matching path direction
      const nextI = dp[i - 1][j] >= dp[i][j - 1] ? i - 1 : i;
      const nextJ = dp[i - 1][j] >= dp[i][j - 1] ? j : j - 1;

      addStep(
        `Traverse to larger adjacent cell`,
        `A[${i - 1}] !== B[${j - 1}]. Traverse to the larger adjacent cell: DP[${nextI}][${nextJ}].`,
        10,
        dpCells,
        { "Reconstructed LCS": lcsString }
      );

      i = nextI;
      j = nextJ;
    }
  }

  // Highlight final entry
  if (i >= 0 && j >= 0) {
    dpCells[i][j].state = "path";
  }

  addStep(
    "LCS Path Completed",
    `Reached boundary cell DP[${i}][${j}]. optimal backtracking path is complete! The Longest Common Subsequence is: "${lcsString}".`,
    11,
    dpCells,
    { "Final LCS": lcsString }
  );

  return steps;
}
