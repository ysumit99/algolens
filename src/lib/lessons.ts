import { createBinarySearchSteps } from "@/lib/algorithms/binarysearch";
import { createMergeSortSteps } from "@/lib/algorithms/mergesort";
import { createQuickSortSteps } from "@/lib/algorithms/quicksort";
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
  }
];

const sortingLessons = lessons.filter((l) => l.category === "Sorting");
const searchingLessons = lessons.filter((l) => l.category === "Searching");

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
    label: "Searching",
    status: "Live",
    items: [
      ...searchingLessons.map((lesson) => ({
        label: lesson.name,
        href: lesson.href,
        slug: lesson.slug
      })),
      { label: "Graph Search", href: "#", slug: "graph-search" }
    ]
  },
  {
    label: "Trees",
    status: "Planned",
    items: [
      { label: "BST Insert", href: "#", slug: "bst-insert" },
      { label: "Traversals", href: "#", slug: "traversals" },
      { label: "Balancing", href: "#", slug: "balancing" }
    ]
  },
  {
    label: "System Design",
    status: "Planned",
    items: [
      { label: "URL Shortener", href: "#", slug: "url-shortener" },
      { label: "Cache Flow", href: "#", slug: "cache-flow" },
      { label: "Message Queue", href: "#", slug: "message-queue" }
    ]
  }
];

export function getLesson(slug: string) {
  return lessons.find((lesson) => lesson.slug === slug);
}
