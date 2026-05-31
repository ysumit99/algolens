<p align="center">
  <strong>⬡ AlgoLens</strong>
</p>

<p align="center">
  <em>Watch algorithms come alive — interactive step-by-step visualizations for DSA and system design.</em>
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#getting-started">Getting Started</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#roadmap">Roadmap</a> ·
  <a href="#contributing">Contributing</a>
</p>

---

## Why AlgoLens?

Reading pseudocode isn't enough. AlgoLens lets you **watch** algorithms execute — every comparison, swap, partition, and merge rendered as a fluid animation with synced code traces and plain-English explanations. It's the visual debugger you wished you had when learning DSA.

---

**[🚀 See AlgoLens in Action →](https://algolens-cyan.vercel.app/)**

---

## Features

### Live Modules (25+ Interactive Labs)

| Category                | Modules                                                                                                   | Highlights                                                                       |
| ----------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Sorting**             | Quick Sort, Merge Sort, Bubble Sort, Insertion Sort, Selection Sort, Heap Sort, Radix Sort, Counting Sort | Partition flows, recursive merges, sifting, bucketing, and digit counting        |
| **Searching**           | Binary Search, Linear Search, Interpolation Search, Two Pointer, Sliding Window                           | Boundary convergence, probing calculations, expansion/contraction, and intervals |
| **Graphs**              | BFS, DFS, Dijkstra's Algorithm                                                                            | Queue boundaries, stack backtracking, priority queues, and shortest paths        |
| **Trees**               | BST Operations, Tree Traversals, Trie                                                                     | Root branching, Pre/In/Post traversals, character prefixes, and match logs       |
| **Dynamic Programming** | Fibonacci (Memo/Tab), Longest Common Subsequence                                                          | Call tree branches, 1D/2D table fills, backtracking optimal paths                |
| **System Design**       | LRU Cache, Consistent Hashing                                                                             | DLL recency, O(1) HashMap pointers, circular hashing ring, and clockwise routes  |

### Core Capabilities

- **Playback controls** — Play, Pause, Next, Previous, Reset, Shuffle
- **Keyboard shortcuts** — `Space` (play/pause), `←`/`→` (step), `R` (reset)
- **Speed slider** — Adjust animation pacing from 180ms to 1200ms per step
- **Custom input** — Enter your own array (3–12 positive integers)
- **Synced code trace** — Active pseudocode line highlighted per step
- **Explanation panel** — Plain-English narration of each operation
- **Complexity notes** — Average, worst, space, and stability at a glance
- **Progress bar** — Visual progress through the algorithm steps
- **Step annotations** — User-added custom persistent notes per step (saves to `localStorage`)
- **Shareable lesson URLs** — Dynamically sync values, steps, and split compared algorithms in the browser URL

### Design

- Premium dark UI with glassmorphism panels and backdrop blur
- Custom theme visual palettes — Classic Obsidian, Emerald Glass, and Amethyst Space
- Sensory Sound system — synthesized sound effects for compare, swap, success, and LRU eviction
- Glowing bar states — blue (compare), yellow (pivot), red (swap), green (sorted)
- Staggered bar entrance animations with spring easing
- Fully responsive — desktop, tablet, and mobile layouts with collapsible sidebars

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9

### Install & Run

```bash
git clone https://github.com/ysumit99/algolens.git
cd algolens
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and start exploring.

### Production Build

```bash
npm run build
npm start
```

---

## Tech Stack

| Layer     | Technology                                                 |
| --------- | ---------------------------------------------------------- |
| Framework | [Next.js 16](https://nextjs.org/) (App Router, Turbopack)  |
| Language  | TypeScript 6                                               |
| UI        | React 19                                                   |
| Styling   | Vanilla CSS (custom properties, animations, glassmorphism) |
| Fonts     | Google Fonts — Inter                                       |
| Linting   | ESLint 9                                                   |

No external animation libraries, charting frameworks, or CSS preprocessors — everything is built from scratch for full control and zero bloat.

---

## Architecture

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── layout.tsx            # Root layout, fonts, meta
│   ├── globals.css           # Design system & all styles
│   ├── LessonLab.tsx         # Shared visualizer shell (controls, inspector, keyboard)
│   ├── sorting/
│   │   ├── quick-sort/page.tsx
│   │   └── merge-sort/page.tsx
│   └── searching/
│       └── binary-search/page.tsx
└── lib/
    ├── lessons.ts            # Lesson registry & topic groups
    ├── animation/
    │   └── types.ts          # AnimationStep type definition
    └── algorithms/
        ├── quicksort.ts      # Quick Sort step generator
        ├── mergesort.ts      # Merge Sort step generator
        └── binarysearch.ts   # Binary Search step generator
```

### How It Works

1. Each algorithm exports a `createSteps(values)` function that returns an `AnimationStep[]`
2. `LessonLab` consumes steps and drives playback with `useState` + `setTimeout`
3. The `AnimationStep` type is the universal contract — every algorithm produces the same shape:
   - `values` — current array state
   - `compareIndices`, `swapIndices`, `sortedIndices`, `pivotIndex` — bar states
   - `activeRange` — highlighted sub-array
   - `codeLine` — synced pseudocode line
   - `title` + `explanation` — human-readable narration

Adding a new algorithm = write one `createSteps` function + register it in `lessons.ts` + create a one-line route page.

---

## Roadmap

### Phase 1 — More Sorting Algorithms

- [x] **Bubble Sort** — Simple swaps with pass-by-pass visualization
- [x] **Insertion Sort** — Shifting elements into their sorted position
- [x] **Selection Sort** — Finding minimums and placing them
- [x] **Heap Sort** — Heap construction + extract-max visualization
- [x] **Radix Sort** — Digit-by-digit bucketing animation
- [x] **Counting Sort** — Frequency array and cumulative placement

### Phase 2 — Searching & Divide-and-Conquer

- [x] **Linear Search** — Sequential scan with element highlighting
- [x] **Interpolation Search** — Probe position calculation visualization
- [x] **Two Pointer Technique** — Converging pointers on sorted arrays
- [x] **Sliding Window** — Window expansion/contraction on subarrays

### Phase 3 — Graph Algorithms

- [x] **BFS** — Level-order traversal with queue visualization
- [x] **DFS** — Stack-based exploration with backtracking
- [x] **Dijkstra's Algorithm** — Shortest path with priority queue and edge relaxation
- [ ] **Bellman-Ford** — Negative weight edge handling
- [ ] **Kruskal's MST** — Union-Find with edge sorting
- [ ] **Prim's MST** — Greedy vertex addition
- [ ] **Topological Sort** — DAG ordering with in-degree tracking
- [ ] **A\* Search** — Heuristic-guided pathfinding on a grid

### Phase 4 — Tree Visualizers

- [x] **BST Insert / Delete / Search** — Node traversal with rotations
- [x] **Tree Traversals** — Inorder, Preorder, Postorder, Level-order side by side
- [ ] **AVL Tree** — Self-balancing with rotation animations (LL, RR, LR, RL)
- [ ] **Red-Black Tree** — Color flips and rotations
- [x] **Trie** — Prefix insertion and search character by character
- [ ] **Segment Tree** — Range queries and lazy propagation
- [ ] **Binary Heap** — Heapify-up / heapify-down with array ↔ tree dual view

### Phase 5 — Dynamic Programming

- [x] **Fibonacci (memoized vs tabulated)** — Call tree vs table fill comparison
- [x] **Longest Common Subsequence** — 2D table fill with backtracking
- [ ] **0/1 Knapsack** — Weight/value table with item selection trace
- [ ] **Coin Change** — Minimum coins table with solution reconstruction
- [ ] **Edit Distance** — Character-by-character transformation matrix
- [ ] **Longest Increasing Subsequence** — Patience sorting visualization

### Phase 6 — System Design Flows

- [ ] **URL Shortener** — Hashing, base62 encoding, redirect flow
- [x] **LRU Cache** — Doubly-linked list + hashmap with eviction animation
- [ ] **Message Queue** — Producer → broker → consumer pipeline
- [x] **Load Balancer** — Consistent hashing scaling ring visualization
- [ ] **Rate Limiter** — Token bucket and sliding window counters
- [ ] **Distributed ID Generator** — Snowflake ID bit layout
- [ ] **CDN** — Origin → edge cache → client flow
- [ ] **Database Sharding** — Hash-based and range-based partition routing

### Phase 7 — UX & Learning Features

- [ ] **Interview Mode** — Timed prompts, hints, complexity checks, and scoring
- [x] **Comparison View** — Run two algorithms side by side on the same input
- [x] **Step annotations** — User-added notes that persist per session
- [x] **Dark / Light theme toggle** — Full theme system with CSS visual palettes
- [x] **Shareable lesson URLs** — Encode input + step index in the URL for sharing
- [ ] **Bookmarks** — Save favorite configurations for later review
- [ ] **Quiz Mode** — "What happens next?" prediction questions between steps
- [ ] **Complexity Playground** — Input size slider showing O(n), O(n log n), O(n²) growth curves

### Phase 8 — Platform & Infrastructure

- [ ] **PWA support** — Offline-capable with service worker and manifest
- [ ] **i18n** — Multi-language support for explanations
- [ ] **Embed mode** — Compact iframe-friendly view for blogs and courses
- [ ] **API** — Headless step generation endpoint for third-party integrations
- [ ] **Accessibility audit** — Full WCAG 2.1 AA compliance with screen reader testing
- [ ] **Performance** — Code splitting per algorithm, lazy-loaded routes
- [ ] **Testing** — Unit tests for step generators, Playwright E2E for all visualizers
- [x] **CI/CD** — Vercel production deployment and static prerendering build pipeline

---

## Contributing

Contributions are welcome! The easiest way to add a new algorithm:

1. Create `src/lib/algorithms/youralgo.ts` exporting a `createYourAlgoSteps(values: number[]): AnimationStep[]` function
2. Add the lesson entry in `src/lib/lessons.ts`
3. Create the route page at `src/app/<category>/<slug>/page.tsx`
4. Run `npm run build` to verify

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

_Designed and engineered by [Sumit Yadav](https://ysumit99.github.io/) · [Blog](https://sumityadav-dev.vercel.app) · [LinkedIn](https://www.linkedin.com/in/sumityadav-dev/) · [GitHub](https://github.com/ysumit99/) © 2026_
