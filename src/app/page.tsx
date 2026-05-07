"use client";

import { useEffect, useMemo, useState } from "react";
import { createQuickSortSteps } from "@/lib/algorithms/quicksort";
import type { AnimationStep } from "@/lib/animation/types";

const DEFAULT_VALUES = [64, 28, 88, 12, 52, 96, 36, 72, 44, 8];

const topics = [
  {
    label: "Sorting",
    items: ["Quick Sort", "Merge Sort", "Heap Sort"],
    status: "Live"
  },
  {
    label: "Searching",
    items: ["Binary Search", "Graph Search"],
    status: "Next"
  },
  {
    label: "Trees",
    items: ["BST Insert", "Traversals", "Balancing"],
    status: "Planned"
  },
  {
    label: "System Design",
    items: ["URL Shortener", "Cache Flow", "Message Queue"],
    status: "Planned"
  }
];

export default function Home() {
  const [values, setValues] = useState(DEFAULT_VALUES);
  const [input, setInput] = useState(DEFAULT_VALUES.join(", "));
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(700);

  const steps = useMemo(() => createQuickSortSteps(values), [values]);
  const currentStep = steps[stepIndex] ?? steps[0];

  useEffect(() => {
    if (!isPlaying || stepIndex >= steps.length - 1) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setStepIndex((current) => {
        const next = Math.min(current + 1, steps.length - 1);

        if (next >= steps.length - 1) {
          setIsPlaying(false);
        }

        return next;
      });
    }, speed);

    return () => window.clearTimeout(timeout);
  }, [isPlaying, speed, stepIndex, steps.length]);

  function applyInput() {
    const parsed = input
      .split(",")
      .map((item) => Number(item.trim()))
      .filter((item) => Number.isFinite(item) && item > 0)
      .slice(0, 12);

    if (parsed.length >= 3) {
      setValues(parsed);
      setStepIndex(0);
      setIsPlaying(false);
    }
  }

  function randomize() {
    const nextValues = Array.from({ length: 10 }, () =>
      Math.floor(Math.random() * 90 + 10)
    );
    setValues(nextValues);
    setInput(nextValues.join(", "));
    setStepIndex(0);
    setIsPlaying(false);
  }

  return (
    <main className="app-shell">
      <aside className="sidebar" aria-label="Topic navigation">
        <div className="brand">
          <span className="brand-mark">A</span>
          <div>
            <p>AlgoLens</p>
            <span>Visual learning lab</span>
          </div>
        </div>

        <nav className="topic-list">
          {topics.map((topic) => (
            <section key={topic.label} className="topic-group">
              <div className="topic-heading">
                <h2>{topic.label}</h2>
                <span>{topic.status}</span>
              </div>
              {topic.items.map((item) => (
                <button
                  className={item === "Quick Sort" ? "topic active" : "topic"}
                  key={item}
                  type="button"
                >
                  {item}
                </button>
              ))}
            </section>
          ))}
        </nav>
      </aside>

      <section className="workspace">
        <header className="hero">
          <div>
            <p className="eyebrow">Interactive DSA and system design</p>
            <h1>Learn complex engineering ideas by watching them move.</h1>
          </div>
          <div className="hero-metrics" aria-label="Project metrics">
            <span>
              <strong>{steps.length}</strong>
              steps
            </span>
            <span>
              <strong>O(n log n)</strong>
              average
            </span>
            <span>
              <strong>O(log n)</strong>
              space
            </span>
          </div>
        </header>

        <section className="lab-grid">
          <div className="visualizer-panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Sorting lab</p>
                <h2>Quick Sort Partition Flow</h2>
              </div>
              <span className="step-pill">
                Step {stepIndex + 1} / {steps.length}
              </span>
            </div>

            <ArrayVisualizer step={currentStep} />

            <div className="controls" aria-label="Animation controls">
              <button
                type="button"
                onClick={() => setStepIndex(0)}
                aria-label="Reset animation"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setStepIndex((index) => Math.max(index - 1, 0))}
                aria-label="Previous step"
              >
                Prev
              </button>
              <button
                className="primary"
                type="button"
                onClick={() => setIsPlaying((current) => !current)}
                aria-label={isPlaying ? "Pause animation" : "Play animation"}
              >
                {isPlaying ? "Pause" : "Play"}
              </button>
              <button
                type="button"
                onClick={() =>
                  setStepIndex((index) => Math.min(index + 1, steps.length - 1))
                }
                aria-label="Next step"
              >
                Next
              </button>
              <button type="button" onClick={randomize}>
                Shuffle
              </button>
            </div>

            <label className="speed-control">
              <span>Animation speed</span>
              <input
                type="range"
                min="180"
                max="1200"
                step="40"
                value={speed}
                onChange={(event) => setSpeed(Number(event.target.value))}
              />
            </label>
          </div>

          <aside className="inspector">
            <section>
              <p className="eyebrow">Current operation</p>
              <h2>{currentStep.title}</h2>
              <p>{currentStep.explanation}</p>
            </section>

            <section>
              <p className="eyebrow">Try your own input</p>
              <div className="input-row">
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  aria-label="Array values"
                />
                <button type="button" onClick={applyInput}>
                  Run
                </button>
              </div>
            </section>

            <CodeTrace activeLine={currentStep.codeLine} />
          </aside>
        </section>
      </section>
    </main>
  );
}

function ArrayVisualizer({ step }: { step: AnimationStep }) {
  const max = Math.max(...step.values);
  const columns = `repeat(${step.values.length}, minmax(38px, 1fr))`;

  return (
    <div
      className="array-stage"
      style={{ gridTemplateColumns: columns }}
      aria-label="Quick Sort array visualization"
    >
      {step.values.map((value, index) => {
        const height = `${Math.max((value / max) * 100, 12)}%`;
        const state = getBarState(step, index);

        return (
          <div className="bar-slot" key={`${index}-${value}`}>
            <div className={`bar ${state}`} style={{ height }}>
              <span>{value}</span>
            </div>
            <small>{index}</small>
          </div>
        );
      })}
    </div>
  );
}

function getBarState(step: AnimationStep, index: number) {
  if (step.sortedIndices.includes(index)) return "sorted";
  if (step.pivotIndex === index) return "pivot";
  if (step.swapIndices.includes(index)) return "swap";
  if (step.compareIndices.includes(index)) return "compare";
  if (step.activeRange && index >= step.activeRange[0] && index <= step.activeRange[1]) {
    return "active-range";
  }
  return "";
}

function CodeTrace({ activeLine }: { activeLine?: number }) {
  const lines = [
    "function quickSort(arr, low, high) {",
    "  if (low >= high) return;",
    "  const pivot = partition(arr, low, high);",
    "  quickSort(arr, low, pivot - 1);",
    "  quickSort(arr, pivot + 1, high);",
    "}"
  ];

  return (
    <section>
      <p className="eyebrow">Synced code trace</p>
      <pre className="code-trace">
        {lines.map((line, index) => (
          <code className={activeLine === index + 1 ? "active-line" : ""} key={line}>
            {line}
          </code>
        ))}
      </pre>
    </section>
  );
}
