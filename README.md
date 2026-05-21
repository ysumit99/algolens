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

## Features

### Live Modules

| Module | Route | Highlights |
|--------|-------|------------|
| **Quick Sort** | `/sorting/quick-sort` | Partition flow, pivot selection, boundary swaps |
| **Merge Sort** | `/sorting/merge-sort` | Recursive splitting, merge-front comparison, write-back |
| **Binary Search** | `/searching/binary-search` | Sorted input, mid calculation, half elimination |

### Core Capabilities

- **Playback controls** — Play, Pause, Next, Previous, Reset, Shuffle
- **Keyboard shortcuts** — `Space` (play/pause), `←`/`→` (step), `R` (reset)
- **Speed slider** — Adjust animation pacing from 180ms to 1200ms per step
- **Custom input** — Enter your own array (3–12 positive integers)
- **Synced code trace** — Active pseudocode line highlighted per step
- **Explanation panel** — Plain-English narration of each operation
- **Complexity notes** — Average, worst, space, and stability at a glance
- **Progress bar** — Visual progress through the algorithm steps

### Design

- Premium dark UI with glassmorphism panels and backdrop blur
- Animated gradient hero text and dot-grid landing page
- Glowing bar states — blue (compare), yellow (pivot), red (swap), green (sorted)
- Staggered bar entrance animations with spring easing
- Fully responsive — desktop, tablet, and mobile layouts
- Google Fonts (Inter) with custom scrollbar styling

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

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js 16](https://nextjs.org/) (App Router, Turbopack) |
| Language | TypeScript 6 |
| UI | React 19 |
| Styling | Vanilla CSS (custom properties, animations, glassmorphism) |
| Fonts | Google Fonts — Inter |
| Linting | ESLint 9 |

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

- [ ] **Bubble Sort** — Simple swaps with pass-by-pass visualization
- [ ] **Insertion Sort** — Shifting elements into their sorted position
- [ ] **Selection Sort** — Finding minimums and placing them
- [ ] **Heap Sort** — Heap construction + extract-max visualization
- [ ] **Radix Sort** — Digit-by-digit bucketing animation
- [ ] **Counting Sort** — Frequency array and cumulative placement

### Phase 2 — Searching & Divide-and-Conquer

- [ ] **Linear Search** — Sequential scan with element highlighting
- [ ] **Interpolation Search** — Probe position calculation visualization
- [ ] **Two Pointer Technique** — Converging pointers on sorted arrays
- [ ] **Sliding Window** — Window expansion/contraction on subarrays

### Phase 3 — Graph Algorithms

- [ ] **BFS** — Level-order traversal with queue visualization
- [ ] **DFS** — Stack-based exploration with backtracking
- [ ] **Dijkstra's Algorithm** — Shortest path with priority queue and edge relaxation
- [ ] **Bellman-Ford** — Negative weight edge handling
- [ ] **Kruskal's MST** — Union-Find with edge sorting
- [ ] **Prim's MST** — Greedy vertex addition
- [ ] **Topological Sort** — DAG ordering with in-degree tracking
- [ ] **A\* Search** — Heuristic-guided pathfinding on a grid

### Phase 4 — Tree Visualizers

- [ ] **BST Insert / Delete / Search** — Node traversal with rotations
- [ ] **Tree Traversals** — Inorder, Preorder, Postorder, Level-order side by side
- [ ] **AVL Tree** — Self-balancing with rotation animations (LL, RR, LR, RL)
- [ ] **Red-Black Tree** — Color flips and rotations
- [ ] **Trie** — Prefix insertion and search character by character
- [ ] **Segment Tree** — Range queries and lazy propagation
- [ ] **Binary Heap** — Heapify-up / heapify-down with array ↔ tree dual view

### Phase 5 — Dynamic Programming

- [ ] **Fibonacci (memoized vs tabulated)** — Call tree vs table fill comparison
- [ ] **Longest Common Subsequence** — 2D table fill with backtracking
- [ ] **0/1 Knapsack** — Weight/value table with item selection trace
- [ ] **Coin Change** — Minimum coins table with solution reconstruction
- [ ] **Edit Distance** — Character-by-character transformation matrix
- [ ] **Longest Increasing Subsequence** — Patience sorting visualization

### Phase 6 — System Design Flows

- [ ] **URL Shortener** — Hashing, base62 encoding, redirect flow
- [ ] **LRU Cache** — Doubly-linked list + hashmap with eviction animation
- [ ] **Message Queue** — Producer → broker → consumer pipeline
- [ ] **Load Balancer** — Round-robin, weighted, consistent hashing
- [ ] **Rate Limiter** — Token bucket and sliding window counters
- [ ] **Distributed ID Generator** — Snowflake ID bit layout
- [ ] **CDN** — Origin → edge cache → client flow
- [ ] **Database Sharding** — Hash-based and range-based partition routing

### Phase 7 — UX & Learning Features

- [ ] **Interview Mode** — Timed prompts, hints, complexity checks, and scoring
- [ ] **Comparison View** — Run two algorithms side by side on the same input
- [ ] **Step annotations** — User-added notes that persist per session
- [ ] **Dark / Light theme toggle** — Full theme system with CSS custom properties
- [ ] **Shareable lesson URLs** — Encode input + step index in the URL for sharing
- [ ] **Bookmarks** — Save favorite configurations for later review
- [ ] **Quiz Mode** — "What happens next?" prediction questions between steps
- [ ] **Complexity Playground** — Input size slider showing O(n), O(n log n), O(n²) growth curves

### Phase 8 — Platform & Infrastructure

- [ ] **PWA support** — Offline-capable with service worker and manifest
- [ ] **i18n** — Multi-language support for explanations
- [ ] **Analytics** — Track which modules and steps users spend time on
- [ ] **Embed mode** — Compact iframe-friendly view for blogs and courses
- [ ] **API** — Headless step generation endpoint for third-party integrations
- [ ] **Accessibility audit** — Full WCAG 2.1 AA compliance with screen reader testing
- [ ] **Performance** — Code splitting per algorithm, lazy-loaded routes
- [ ] **Testing** — Unit tests for step generators, Playwright E2E for all visualizers
- [ ] **CI/CD** — GitHub Actions for lint, type-check, build, and deploy to Vercel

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
