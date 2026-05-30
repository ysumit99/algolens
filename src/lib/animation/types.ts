export type AnimationStep = {
  id: string;
  title: string;
  explanation: string;
  values: number[];
  activeRange?: [number, number];
  compareIndices: number[];
  swapIndices: number[];
  sortedIndices: number[];
  pivotIndex?: number;
  codeLine?: number;
  metadata?: Record<string, string>;
  pointers?: Array<{ index: number; label: string; color?: string }>;
};
