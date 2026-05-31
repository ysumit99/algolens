import { createBinarySearchSteps } from "@/lib/algorithms/binarysearch";
import { createBubbleSortSteps } from "@/lib/algorithms/bubblesort";
import { createCountingSortSteps } from "@/lib/algorithms/countingsort";
import { createHeapSortSteps } from "@/lib/algorithms/heapsort";
import { createInsertionSortSteps } from "@/lib/algorithms/insertionsort";
import { createInterpolationSearchSteps } from "@/lib/algorithms/interpolationsearch";
import { createLinearSearchSteps } from "@/lib/algorithms/linearsearch";
import { createMergeSortSteps } from "@/lib/algorithms/mergesort";
import { createQuickSortSteps } from "@/lib/algorithms/quicksort";
import { createRadixSortSteps } from "@/lib/algorithms/radixsort";
import { createSelectionSortSteps } from "@/lib/algorithms/selectionsort";
import { createSlidingWindowSteps } from "@/lib/algorithms/slidingwindow";
import { createTwoPointerSteps } from "@/lib/algorithms/twopointer";
import { createBFSSteps } from "@/lib/algorithms/bfs";
import { createDFSSteps } from "@/lib/algorithms/dfs";
import { createDijkstraSteps } from "@/lib/algorithms/dijkstra";
import { createBSTSteps } from "@/lib/algorithms/bst";
import { createTreeTraversalSteps } from "@/lib/algorithms/treeTraversals";
import { createFibonacciSteps } from "@/lib/algorithms/fibonacci";
import { createLCSSteps } from "@/lib/algorithms/lcs";
import { createLRUCacheSteps } from "@/lib/algorithms/lrucache";
import { createConsistentHashingSteps } from "@/lib/algorithms/consistenthashing";
import { createTrieSteps } from "@/lib/algorithms/trie";
import type { AnimationStep } from "@/lib/animation/types";

export type Lesson = {
  slug: string;
  href: string;
  name: string;
  category: string;
  status: "Live" | "Next" | "Planned";
  eyebrow: string;
  title: string;
  panelTitle: string;
  complexity: {
    average: string;
    worst: string;
    space: string;
    stable: string;
  };
  codeLines: string[];
  createSteps: (values: number[]) => AnimationStep[];
};

export const lessons: Lesson[] = [
  {
    slug: "quick-sort",
    href: "/sorting/quick-sort",
    name: "Quick Sort",
    category: "Sorting",
    status: "Live",
    eyebrow: "Sorting lab",
    title: "Quick Sort Partition Flow",
    panelTitle: "Quick Sort",
    complexity: {
      average: "O(n log n)",
      worst: "O(n²)",
      space: "O(log n)",
      stable: "No"
    },
    codeLines: [
      "function quickSort(arr, low, high) {",
      "  if (low >= high) return;",
      "  const pivot = partition(arr, low, high);",
      "  quickSort(arr, low, pivot - 1);",
      "  quickSort(arr, pivot + 1, high);",
      "}"
    ],
    createSteps: createQuickSortSteps
  },
  {
    slug: "merge-sort",
    href: "/sorting/merge-sort",
    name: "Merge Sort",
    category: "Sorting",
    status: "Live",
    eyebrow: "Sorting lab",
    title: "Merge Sort Divide and Merge Flow",
    panelTitle: "Merge Sort",
    complexity: {
      average: "O(n log n)",
      worst: "O(n log n)",
      space: "O(n)",
      stable: "Yes"
    },
    codeLines: [
      "function mergeSort(arr, left, right) {",
      "  if (left >= right) return;",
      "  const mid = Math.floor((left + right) / 2);",
      "  mergeSort(arr, left, mid);",
      "  mergeSort(arr, mid + 1, right);",
      "  merge(arr, left, mid, right);",
      "}"
    ],
    createSteps: createMergeSortSteps
  },
  {
    slug: "bubble-sort",
    href: "/sorting/bubble-sort",
    name: "Bubble Sort",
    category: "Sorting",
    status: "Live",
    eyebrow: "Sorting lab",
    title: "Bubble Sort Adjacent Swap Flow",
    panelTitle: "Bubble Sort",
    complexity: {
      average: "O(n²)",
      worst: "O(n²)",
      space: "O(1)",
      stable: "Yes"
    },
    codeLines: [
      "function bubbleSort(arr) {",
      "  for (let i = 0; i < n - 1; i++) {",
      "    for (let j = 0; j < n - 1 - i; j++) {",
      "      if (arr[j] > arr[j + 1])",
      "        swap(arr, j, j + 1);",
      "    }",
      "    if (!swapped) break;",
      "  }",
      "}"
    ],
    createSteps: createBubbleSortSteps
  },
  {
    slug: "insertion-sort",
    href: "/sorting/insertion-sort",
    name: "Insertion Sort",
    category: "Sorting",
    status: "Live",
    eyebrow: "Sorting lab",
    title: "Insertion Sort Shift and Place Flow",
    panelTitle: "Insertion Sort",
    complexity: {
      average: "O(n²)",
      worst: "O(n²)",
      space: "O(1)",
      stable: "Yes"
    },
    codeLines: [
      "function insertionSort(arr) {",
      "  for (let i = 1; i < n; i++) {",
      "    const key = arr[i];",
      "    let j = i - 1;",
      "    while (j >= 0 && arr[j] > key)",
      "      arr[j + 1] = arr[j--];",
      "    arr[j + 1] = key;",
      "  }",
      "}"
    ],
    createSteps: createInsertionSortSteps
  },
  {
    slug: "selection-sort",
    href: "/sorting/selection-sort",
    name: "Selection Sort",
    category: "Sorting",
    status: "Live",
    eyebrow: "Sorting lab",
    title: "Selection Sort Find-Min and Swap Flow",
    panelTitle: "Selection Sort",
    complexity: {
      average: "O(n²)",
      worst: "O(n²)",
      space: "O(1)",
      stable: "No"
    },
    codeLines: [
      "function selectionSort(arr) {",
      "  for (let i = 0; i < n - 1; i++) {",
      "    let min = i;",
      "    for (let j = i + 1; j < n; j++)",
      "      if (arr[j] < arr[min]) min = j;",
      "    swap(arr, i, min);",
      "  }",
      "}"
    ],
    createSteps: createSelectionSortSteps
  },
  {
    slug: "heap-sort",
    href: "/sorting/heap-sort",
    name: "Heap Sort",
    category: "Sorting",
    status: "Live",
    eyebrow: "Sorting lab",
    title: "Heap Sort Build and Extract Flow",
    panelTitle: "Heap Sort",
    complexity: {
      average: "O(n log n)",
      worst: "O(n log n)",
      space: "O(1)",
      stable: "No"
    },
    codeLines: [
      "function heapSort(arr) {",
      "  buildMaxHeap(arr);",
      "  for (let i = n - 1; i > 0; i--) {",
      "    swap(arr, 0, i);",
      "    heapify(arr, 0, i);",
      "  }",
      "}",
      "function heapify(arr, root, size) {",
      "  let largest = root;",
      "  // compare children, swap if needed",
      "  if (largest !== root) heapify(arr, largest, size);",
      "}"
    ],
    createSteps: createHeapSortSteps
  },
  {
    slug: "radix-sort",
    href: "/sorting/radix-sort",
    name: "Radix Sort",
    category: "Sorting",
    status: "Live",
    eyebrow: "Sorting lab",
    title: "Radix Sort Digit-by-Digit Flow",
    panelTitle: "Radix Sort",
    complexity: {
      average: "O(nk)",
      worst: "O(nk)",
      space: "O(n + k)",
      stable: "Yes"
    },
    codeLines: [
      "function radixSort(arr) {",
      "  for (let exp = 1; max/exp >= 1; exp *= 10) {",
      "    countingSortByDigit(arr, exp);",
      "  }",
      "}",
      "function countingSortByDigit(arr, exp) {",
      "  // count, cumulate, place, copy back",
      "}"
    ],
    createSteps: createRadixSortSteps
  },
  {
    slug: "counting-sort",
    href: "/sorting/counting-sort",
    name: "Counting Sort",
    category: "Sorting",
    status: "Live",
    eyebrow: "Sorting lab",
    title: "Counting Sort Frequency and Place Flow",
    panelTitle: "Counting Sort",
    complexity: {
      average: "O(n + k)",
      worst: "O(n + k)",
      space: "O(n + k)",
      stable: "Yes"
    },
    codeLines: [
      "function countingSort(arr) {",
      "  count occurrences of each value;",
      "  compute cumulative counts;",
      "  for (let i = n - 1; i >= 0; i--)",
      "    output[--count[arr[i]]] = arr[i];",
      "  copy output back to arr;",
      "}"
    ],
    createSteps: createCountingSortSteps
  },
  {
    slug: "linear-search",
    href: "/searching/linear-search",
    name: "Linear Search",
    category: "Searching",
    status: "Live",
    eyebrow: "Searching lab",
    title: "Linear Search Sequential Scan",
    panelTitle: "Linear Search",
    complexity: {
      average: "O(n)",
      worst: "O(n)",
      space: "O(1)",
      stable: "N/A"
    },
    codeLines: [
      "function linearSearch(arr, target) {",
      "  for (let i = 0; i < arr.length; i++) {",
      "    if (arr[i] === target)",
      "      return i;",
      "  }",
      "  return -1;",
      "}"
    ],
    createSteps: createLinearSearchSteps
  },
  {
    slug: "binary-search",
    href: "/searching/binary-search",
    name: "Binary Search",
    category: "Searching",
    status: "Live",
    eyebrow: "Searching lab",
    title: "Binary Search Divide and Conquer",
    panelTitle: "Binary Search",
    complexity: {
      average: "O(log n)",
      worst: "O(log n)",
      space: "O(1)",
      stable: "N/A"
    },
    codeLines: [
      "function binarySearch(arr, target) {",
      "  let low = 0, high = arr.length - 1;",
      "  while (low <= high) {",
      "    const mid = Math.floor((low + high) / 2);",
      "    if (arr[mid] === target) return mid;",
      "    else if (arr[mid] < target) low = mid + 1;",
      "    else high = mid - 1;",
      "  }",
      "  return -1;",
      "}"
    ],
    createSteps: createBinarySearchSteps
  },
  {
    slug: "interpolation-search",
    href: "/searching/interpolation-search",
    name: "Interpolation Search",
    category: "Searching",
    status: "Live",
    eyebrow: "Searching lab",
    title: "Interpolation Search Probe Flow",
    panelTitle: "Interpolation Search",
    complexity: {
      average: "O(log log n)",
      worst: "O(n)",
      space: "O(1)",
      stable: "N/A"
    },
    codeLines: [
      "function interpolationSearch(arr, target) {",
      "  let low = 0, high = arr.length - 1;",
      "  while (low <= high && target >= arr[low] && target <= arr[high]) {",
      "    const pos = low + Math.floor(",
      "      ((target - arr[low]) * (high - low)) / (arr[high] - arr[low])",
      "    );",
      "    if (arr[pos] === target) return pos;",
      "    else if (arr[pos] < target) low = pos + 1;",
      "    else high = pos - 1;",
      "  }",
      "  return -1;",
      "}"
    ],
    createSteps: createInterpolationSearchSteps
  },
  {
    slug: "two-pointer",
    href: "/searching/two-pointer",
    name: "Two Pointer",
    category: "Searching",
    status: "Live",
    eyebrow: "Techniques lab",
    title: "Two Pointer Converging Sum",
    panelTitle: "Two Pointer",
    complexity: {
      average: "O(n)",
      worst: "O(n)",
      space: "O(1)",
      stable: "N/A"
    },
    codeLines: [
      "function twoPointer(arr, target) {",
      "  let left = 0, right = arr.length - 1;",
      "  while (left < right) {",
      "    const sum = arr[left] + arr[right];",
      "    if (sum === target) return [left, right];",
      "    else if (sum < target) left++;",
      "    else right--;",
      "  }",
      "  return null;",
      "}"
    ],
    createSteps: createTwoPointerSteps
  },
  {
    slug: "sliding-window",
    href: "/searching/sliding-window",
    name: "Sliding Window",
    category: "Searching",
    status: "Live",
    eyebrow: "Techniques lab",
    title: "Sliding Window Max Subarray Sum",
    panelTitle: "Sliding Window",
    complexity: {
      average: "O(n)",
      worst: "O(n)",
      space: "O(1)",
      stable: "N/A"
    },
    codeLines: [
      "function slidingWindow(arr, k) {",
      "  let windowSum = sum(arr[0..k-1]);",
      "  let maxSum = windowSum;",
      "  for (let i = k; i < arr.length; i++) {",
      "    windowSum += arr[i] - arr[i - k];",
      "    maxSum = Math.max(maxSum, windowSum);",
      "  }",
      "  return maxSum;",
      "}"
    ],
    createSteps: createSlidingWindowSteps
  },
  {
    slug: "bfs",
    href: "/graphs/bfs",
    name: "Breadth-First Search (BFS)",
    category: "Graphs",
    status: "Live",
    eyebrow: "Graphs lab",
    title: "BFS Level-Order Graph Traversal",
    panelTitle: "BFS",
    complexity: {
      average: "O(V + E)",
      worst: "O(V + E)",
      space: "O(V)",
      stable: "Yes"
    },
    codeLines: [
      "function BFS(graph, start) {",
      "  const queue = [start], visited = new Set([start]);",
      "  while (queue.length > 0) {",
      "    const curr = queue.shift();",
      "    for (const neighbor of graph[curr]) {",
      "      if (!visited.has(neighbor)) {",
      "        visited.add(neighbor);",
      "        queue.push(neighbor);",
      "      }",
      "    }",
      "  }",
      "}"
    ],
    createSteps: createBFSSteps
  },
  {
    slug: "dfs",
    href: "/graphs/dfs",
    name: "Depth-First Search (DFS)",
    category: "Graphs",
    status: "Live",
    eyebrow: "Graphs lab",
    title: "DFS Backtracking Graph Traversal",
    panelTitle: "DFS",
    complexity: {
      average: "O(V + E)",
      worst: "O(V + E)",
      space: "O(V)",
      stable: "No"
    },
    codeLines: [
      "function DFS(graph, start) {",
      "  const visited = new Set();",
      "  function explore(node) {",
      "    visited.add(node);",
      "    for (const neighbor of graph[node]) {",
      "      if (!visited.has(neighbor))",
      "        explore(neighbor);",
      "    }",
      "  }",
      "  explore(start);",
      "}"
    ],
    createSteps: createDFSSteps
  },
  {
    slug: "dijkstra",
    href: "/graphs/dijkstra",
    name: "Dijkstra's Algorithm",
    category: "Graphs",
    status: "Live",
    eyebrow: "Graphs lab",
    title: "Dijkstra Shortest Path Tree (SPT)",
    panelTitle: "Dijkstra",
    complexity: {
      average: "O((V + E) log V)",
      worst: "O(V²)",
      space: "O(V)",
      stable: "No"
    },
    codeLines: [
      "function Dijkstra(graph, start) {",
      "  const dist = {}, pq = new MinPriorityQueue();",
      "  dist[start] = 0;",
      "  pq.insert(start, 0);",
      "  while (!pq.isEmpty()) {",
      "    const u = pq.extractMin();",
      "    for (const { v, weight } of graph[u]) {",
      "      const alt = dist[u] + weight;",
      "      if (alt < dist[v]) {",
      "        dist[v] = alt;",
      "        pq.decreaseKey(v, alt);",
      "      }",
      "    }",
      "  }",
      "}"
    ],
    createSteps: createDijkstraSteps
  },
  {
    slug: "bst-insert",
    href: "/trees/bst",
    name: "BST Insertion & Search",
    category: "Trees",
    status: "Live",
    eyebrow: "Trees lab",
    title: "BST Node Insertion Flow",
    panelTitle: "BST Insert",
    complexity: {
      average: "O(log n)",
      worst: "O(n)",
      space: "O(h)",
      stable: "No"
    },
    codeLines: [
      "function insert(node, key) {",
      "  if (node === null) return new Node(key);",
      "  if (key < node.value)",
      "    node.left = insert(node.left, key);",
      "  else if (key > node.value)",
      "    node.right = insert(node.right, key);",
      "  return node;",
      "}"
    ],
    createSteps: createBSTSteps
  },
  {
    slug: "traversals",
    href: "/trees/traversals",
    name: "Binary Tree Traversals",
    category: "Trees",
    status: "Live",
    eyebrow: "Trees lab",
    title: "DFS Pre/In/Postorder Traversals",
    panelTitle: "Traversals",
    complexity: {
      average: "O(n)",
      worst: "O(n)",
      space: "O(h)",
      stable: "N/A"
    },
    codeLines: [
      "function traverse(node) {",
      "  if (node === null) return;",
      "  // Preorder: visit(node)",
      "  traverse(node.left);",
      "  // Inorder: visit(node)",
      "  traverse(node.right);",
      "  // Postorder: visit(node)",
      "}"
    ],
    createSteps: createTreeTraversalSteps
  },
  {
    slug: "fibonacci",
    href: "/dp/fibonacci",
    name: "Fibonacci Number",
    category: "Dynamic Programming",
    status: "Live",
    eyebrow: "DP lab",
    title: "Fibonacci 1D Table Memo vs Tab Flow",
    panelTitle: "Fibonacci",
    complexity: {
      average: "O(n)",
      worst: "O(n)",
      space: "O(n)",
      stable: "N/A"
    },
    codeLines: [
      "function fib(n) {",
      "  if (n <= 1) return n;",
      "  if (memo[n]) return memo[n];",
      "  dp[i] = dp[i-1] + dp[i-2];",
      "  memo[n] = fib(n-1) + fib(n-2);",
      "  return memo[n];",
      "}"
    ],
    createSteps: createFibonacciSteps
  },
  {
    slug: "lcs",
    href: "/dp/lcs",
    name: "Longest Common Subsequence",
    category: "Dynamic Programming",
    status: "Live",
    eyebrow: "DP lab",
    title: "LCS 2D Matrix Optimal Trace Flow",
    panelTitle: "LCS",
    complexity: {
      average: "O(n*m)",
      worst: "O(n*m)",
      space: "O(n*m)",
      stable: "N/A"
    },
    codeLines: [
      "function LCS(A, B) {",
      "  const dp = Array(n+1).fill(0);",
      "  if (A[i-1] === B[j-1])",
      "    dp[i][j] = dp[i-1][j-1] + 1;",
      "  else",
      "    dp[i][j] = max(dp[i-1][j], dp[i][j-1]);",
      "  return backtrack(dp, n, m);",
      "}"
    ],
    createSteps: createLCSSteps
  },
  {
    slug: "cache-flow",
    href: "/system-design/cache-flow",
    name: "LRU Cache",
    category: "System Design",
    status: "Live",
    eyebrow: "System Design lab",
    title: "LRU Cache HashMap + DLL Flow",
    panelTitle: "LRU Cache",
    complexity: {
      average: "O(1)",
      worst: "O(1)",
      space: "O(capacity)",
      stable: "N/A"
    },
    codeLines: [
      "function get(key) {",
      "  if (!map.has(key)) return null;",
      "  const node = map.get(key);",
      "  moveToHead(node);",
      "  return node.value;",
      "}",
      "function put(key, value) {",
      "  if (map.has(key)) {",
      "    const node = map.get(key);",
      "    node.value = value;",
      "    moveToHead(node);",
      "  } else {",
      "    if (map.size >= capacity) {",
      "      const tail = popTail();",
      "      map.delete(tail.key);",
      "    }",
      "    const newNode = new Node(key, value);",
      "    addToHead(newNode);",
      "    map.put(key, newNode);",
      "  }",
      "}"
    ],
    createSteps: createLRUCacheSteps
  },
  {
    slug: "consistent-hashing",
    href: "/system-design/consistent-hashing",
    name: "Consistent Hashing",
    category: "System Design",
    status: "Live",
    eyebrow: "System Design lab",
    title: "Consistent Hashing Ring Flow",
    panelTitle: "Consistent Hashing",
    complexity: {
      average: "O(log N)",
      worst: "O(log N)",
      space: "O(N)",
      stable: "N/A"
    },
    codeLines: [
      "function addServer(server) {",
      "  const angle = hash(server.id);",
      "  ring.put(angle, server);",
      "  remapKeysForServer(server);",
      "}",
      "function routeKey(key) {",
      "  const angle = hash(key.id);",
      "  const serverAngle = ring.ceilingKey(angle);",
      "  return ring.get(serverAngle ?? ring.firstKey());",
      "}"
    ],
    createSteps: createConsistentHashingSteps
  },
  {
    slug: "trie",
    href: "/trees/trie",
    name: "Trie (Prefix Tree)",
    category: "Trees",
    status: "Live",
    eyebrow: "Trees lab",
    title: "Trie Character Branching Flow",
    panelTitle: "Trie Prefix Tree",
    complexity: {
      average: "O(L)",
      worst: "O(L)",
      space: "O(AL * N)",
      stable: "N/A"
    },
    codeLines: [
      "function insert(word) {",
      "  let curr = root;",
      "  for (const char of word) {",
      "    if (!curr.children[char])",
      "      curr.children[char] = new Node(char);",
      "    curr = curr.children[char];",
      "  }",
      "  curr.isEndOfWord = true;",
      "}"
    ],
    createSteps: createTrieSteps
  }
];

const sortingLessons = lessons.filter((l) => l.category === "Sorting");
const searchingLessons = lessons.filter((l) => l.category === "Searching");
const graphLessons = lessons.filter((l) => l.category === "Graphs");
const treeLessons = lessons.filter((l) => l.category === "Trees");
const dpLessons = lessons.filter((l) => l.category === "Dynamic Programming");
const sysDesignLessons = lessons.filter((l) => l.category === "System Design");

export const topicGroups = [
  {
    label: "Sorting",
    status: "Live",
    items: sortingLessons.map((lesson) => ({
      label: lesson.name,
      href: lesson.href,
      slug: lesson.slug
    }))
  },
  {
    label: "Searching & Techniques",
    status: "Live",
    items: searchingLessons.map((lesson) => ({
      label: lesson.name,
      href: lesson.href,
      slug: lesson.slug
    }))
  },
  {
    label: "Graphs",
    status: "Live",
    items: graphLessons.map((lesson) => ({
      label: lesson.name,
      href: lesson.href,
      slug: lesson.slug
    }))
  },
  {
    label: "Trees",
    status: "Live",
    items: treeLessons.map((lesson) => ({
      label: lesson.name,
      href: lesson.href,
      slug: lesson.slug
    }))
  },
  {
    label: "Dynamic Programming",
    status: "Live",
    items: dpLessons.map((lesson) => ({
      label: lesson.name,
      href: lesson.href,
      slug: lesson.slug
    }))
  },
  {
    label: "System Design",
    status: "Live",
    items: sysDesignLessons.map((lesson) => ({
      label: lesson.name,
      href: lesson.href,
      slug: lesson.slug
    }))
  }
];

export function getLesson(slug: string) {
  return lessons.find((lesson) => lesson.slug === slug);
}
