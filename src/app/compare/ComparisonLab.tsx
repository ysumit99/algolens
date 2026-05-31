"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getLesson, lessons, topicGroups, type Lesson } from "@/lib/lessons";
import type { AnimationStep } from "@/lib/animation/types";
import { Footer } from "../Footer";

const DEFAULT_VALUES = [64, 28, 88, 12, 52, 96, 36, 72, 44, 8];
const INPUT_LIMIT = 12;

// Limit comparison candidates to Sorting and Searching categories
const COMPARE_ALGORITHMS = lessons.filter(
  (l) => l.category === "Sorting" || l.category === "Searching"
);

export function ComparisonLab() {
  const [algoSlugA, setAlgoSlugA] = useState("quick-sort");
  const [algoSlugB, setAlgoSlugB] = useState("bubble-sort");

  const [values, setValues] = useState(DEFAULT_VALUES);
  const [input, setInput] = useState(DEFAULT_VALUES.join(", "));
  const [inputError, setInputError] = useState("");

  const [stepIndexA, setStepIndexA] = useState(0);
  const [stepIndexB, setStepIndexB] = useState(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(700);

  // Parse URL query parameters on component mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const urlAlgoA = params.get("algoA");
    const urlAlgoB = params.get("algoB");
    const urlValues = params.get("values");
    const urlStepA = params.get("stepA");
    const urlStepB = params.get("stepB");

    if (urlAlgoA) setAlgoSlugA(urlAlgoA);
    if (urlAlgoB) setAlgoSlugB(urlAlgoB);

    if (urlValues) {
      const parsed = urlValues.split(",").map(Number).filter((v) => !isNaN(v));
      if (parsed.length > 0) {
        setValues(parsed);
        setInput(parsed.join(", "));
      }
    }

    if (urlStepA) {
      const parsedStep = parseInt(urlStepA) - 1;
      if (!isNaN(parsedStep) && parsedStep >= 0) setStepIndexA(parsedStep);
    }
    if (urlStepB) {
      const parsedStep = parseInt(urlStepB) - 1;
      if (!isNaN(parsedStep) && parsedStep >= 0) setStepIndexB(parsedStep);
    }
  }, []);

  // Synchronously update the browser URL when state changes
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    params.set("algoA", algoSlugA);
    params.set("algoB", algoSlugB);
    params.set("values", values.join(","));
    params.set("stepA", String(stepIndexA + 1));
    params.set("stepB", String(stepIndexB + 1));
    const newSearch = params.toString();
    const newPath = window.location.pathname + (newSearch ? `?${newSearch}` : "");
    window.history.replaceState(null, "", newPath);
  }, [algoSlugA, algoSlugB, values, stepIndexA, stepIndexB]);

  const lessonA = useMemo(() => getLesson(algoSlugA)!, [algoSlugA]);
  const lessonB = useMemo(() => getLesson(algoSlugB)!, [algoSlugB]);

  const stepsA = useMemo(() => {
    // For search algorithms, we inject the search key or pivot,
    // but comparison is cleanest if values is sorted for binary/interpolation search.
    // If category is Searching, we sort the array first, except for linear search!
    let arr = [...values];
    if (lessonA.category === "Searching" && lessonA.slug !== "linear-search") {
      arr.sort((x, y) => x - y);
    }
    return lessonA.createSteps(arr);
  }, [lessonA, values]);

  const stepsB = useMemo(() => {
    let arr = [...values];
    if (lessonB.category === "Searching" && lessonB.slug !== "linear-search") {
      arr.sort((x, y) => x - y);
    }
    return lessonB.createSteps(arr);
  }, [lessonB, values]);

  const currentStepA = stepsA[stepIndexA] ?? stepsA[0];
  const currentStepB = stepsB[stepIndexB] ?? stepsB[0];

  /* ---- Parallel Playback Timer -------------------------- */
  useEffect(() => {
    if (!isPlaying) return;

    const finishedA = stepIndexA >= stepsA.length - 1;
    const finishedB = stepIndexB >= stepsB.length - 1;

    if (finishedA && finishedB) {
      setIsPlaying(false);
      return;
    }

    const timeout = window.setTimeout(() => {
      setStepIndexA((curr) => Math.min(curr + 1, stepsA.length - 1));
      setStepIndexB((curr) => Math.min(curr + 1, stepsB.length - 1));
    }, 1380 - speed);

    return () => window.clearTimeout(timeout);
  }, [isPlaying, speed, stepIndexA, stepIndexB, stepsA.length, stepsB.length]);

  /* ---- Interactive Controls ---------------------------- */
  function handleReset() {
    setStepIndexA(0);
    setStepIndexB(0);
    setIsPlaying(false);
  }

  function handleRandomize() {
    const nextValues = Array.from({ length: 10 }, () =>
      Math.floor(Math.random() * 90 + 10)
    );
    setValues(nextValues);
    setInput(nextValues.join(", "));
    setInputError("");
    handleReset();
  }

  function applyInput() {
    const result = parseInput(input);
    if (!result.ok) {
      setInputError(result.message);
      setIsPlaying(false);
      return;
    }
    setInputError("");
    setValues(result.values);
    handleReset();
  }

  /* ---- Real-Time Metrics Calculations ------------------- */
  const metricsA = useMemo(() => {
    let comps = 0;
    let swaps = 0;
    for (let i = 0; i <= stepIndexA; i++) {
      const step = stepsA[i];
      if (step) {
        if (step.compareIndices.length > 0) comps++;
        if (step.swapIndices.length > 0) swaps++;
      }
    }
    return { comps, swaps };
  }, [stepsA, stepIndexA]);

  const metricsB = useMemo(() => {
    let comps = 0;
    let swaps = 0;
    for (let i = 0; i <= stepIndexB; i++) {
      const step = stepsB[i];
      if (step) {
        if (step.compareIndices.length > 0) comps++;
        if (step.swapIndices.length > 0) swaps++;
      }
    }
    return { comps, swaps };
  }, [stepsB, stepIndexB]);

  return (
    <main className="app-shell">
      <aside className="sidebar" aria-label="Topic navigation">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">⬡</span>
          <div>
            <p>AlgoLens</p>
            <span>Visual learning lab</span>
          </div>
        </Link>

        <nav className="topic-list">
          {/* Comparison prominent link */}
          <section className="topic-group">
            <div className="topic-heading">
              <h2>Dashboard</h2>
            </div>
            <Link className="topic active" href="/compare">
              Comparison View
            </Link>
          </section>

          {topicGroups.map((topic) => (
            <section key={topic.label} className="topic-group">
              <div className="topic-heading">
                <h2>{topic.label}</h2>
                <span>{topic.status}</span>
              </div>
              {topic.items.map((item) =>
                item.href === "#" ? (
                  <button className="topic" key={item.slug} type="button" disabled>
                    {item.label}
                  </button>
                ) : (
                  <Link className="topic" href={item.href} key={item.slug}>
                    {item.label}
                  </Link>
                )
              )}
            </section>
          ))}
        </nav>
      </aside>

      <section className="workspace">
        <header className="hero">
          <div>
            <p className="eyebrow">Interactive analysis lab</p>
            <h1>Algorithm Comparison Dashboard</h1>
          </div>
          <div className="controls" aria-label="Synchronized controls" style={{ width: "auto" }}>
            <button type="button" onClick={handleReset}>Reset</button>
            <button
              className="primary"
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
            >
              {isPlaying ? "Pause Both" : "Play Both"}
            </button>
            <button type="button" onClick={handleRandomize}>Shuffle</button>
          </div>
        </header>

        {/* Global Input Control Ribbon */}
        <section className="compare-input-ribbon">
          <div className="input-row">
            <input
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setInputError("");
              }}
              placeholder="e.g. 64, 28, 88"
              aria-label="Input Array values"
            />
            <button type="button" onClick={applyInput}>Run Input</button>
          </div>
          {inputError && <p className="input-error" style={{ marginTop: "4px" }}>{inputError}</p>}
          <label className="speed-control" style={{ marginTop: "10px", gridTemplateColumns: "auto 1fr", alignItems: "center", gap: "12px" }}>
            <span>Speed</span>
            <input
              type="range"
              min="180"
              max="1200"
              step="40"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            />
          </label>
        </section>

        {/* Split Visualizer Stage */}
        <section className="compare-grid">
          {/* Side A */}
          <div className="compare-panel">
            <div className="compare-panel-header">
              <select
                value={algoSlugA}
                onChange={(e) => {
                  setAlgoSlugA(e.target.value);
                  setStepIndexA(0);
                }}
                className="algo-select"
              >
                {COMPARE_ALGORITHMS.map((algo) => (
                  <option key={algo.slug} value={algo.slug}>
                    {algo.name}
                  </option>
                ))}
              </select>
              <span className="step-pill">
                Step {stepIndexA + 1} / {stepsA.length}
              </span>
            </div>

            <ArrayVisualizer
              values={currentStepA.values}
              step={currentStepA}
              showWindowBracket={lessonA.slug === "sliding-window"}
            />

            {/* Metrics scorecard A */}
            <div className="scorecard">
              <div className="scorecard-metric">
                <strong>{metricsA.comps}</strong>
                <span>Comparisons</span>
              </div>
              <div className="scorecard-metric">
                <strong>{metricsA.swaps}</strong>
                <span>Swaps / Writes</span>
              </div>
            </div>

            <aside className="compare-inspector">
              <h3>{currentStepA.title}</h3>
              <p>{currentStepA.explanation}</p>
              <CodeTrace activeLine={currentStepA.codeLine} lines={lessonA.codeLines} />
            </aside>
          </div>

          {/* Side B */}
          <div className="compare-panel">
            <div className="compare-panel-header">
              <select
                value={algoSlugB}
                onChange={(e) => {
                  setAlgoSlugB(e.target.value);
                  setStepIndexB(0);
                }}
                className="algo-select"
              >
                {COMPARE_ALGORITHMS.map((algo) => (
                  <option key={algo.slug} value={algo.slug}>
                    {algo.name}
                  </option>
                ))}
              </select>
              <span className="step-pill">
                Step {stepIndexB + 1} / {stepsB.length}
              </span>
            </div>

            <ArrayVisualizer
              values={currentStepB.values}
              step={currentStepB}
              showWindowBracket={lessonB.slug === "sliding-window"}
            />

            {/* Metrics scorecard B */}
            <div className="scorecard">
              <div className="scorecard-metric">
                <strong>{metricsB.comps}</strong>
                <span>Comparisons</span>
              </div>
              <div className="scorecard-metric">
                <strong>{metricsB.swaps}</strong>
                <span>Swaps / Writes</span>
              </div>
            </div>

            <aside className="compare-inspector">
              <h3>{currentStepB.title}</h3>
              <p>{currentStepB.explanation}</p>
              <CodeTrace activeLine={currentStepB.codeLine} lines={lessonB.codeLines} />
            </aside>
          </div>
        </section>
      </section>
      <Footer />
    </main>
  );
}

function parseInput(input: string):
  | { ok: true; values: number[] }
  | { ok: false; message: string } {
  const rawItems = input
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (rawItems.length < 3) {
    return { ok: false, message: "Enter at least 3 numbers to visualize." };
  }

  if (rawItems.length > INPUT_LIMIT) {
    return { ok: false, message: `Use ${INPUT_LIMIT} numbers or fewer.` };
  }

  const values = rawItems.map((item) => Number(item));

  if (values.some((value) => !Number.isFinite(value))) {
    return { ok: false, message: "Only comma-separated numbers are supported." };
  }

  if (values.some((value) => value <= 0)) {
    return { ok: false, message: "Use positive numbers so every bar has height." };
  }

  if (values.some((value) => !Number.isInteger(value))) {
    return { ok: false, message: "Use whole numbers." };
  }

  return { ok: true, values };
}

function ArrayVisualizer({
  values,
  step,
  showWindowBracket = false
}: {
  values: number[];
  step: AnimationStep;
  showWindowBracket?: boolean;
}) {
  const max = Math.max(...values);
  const n = values.length;
  const columns = `repeat(${n}, minmax(28px, 1fr))`;

  const bracket =
    showWindowBracket && step.activeRange
      ? {
          left: `${(step.activeRange[0] / n) * 100}%`,
          width: `${((step.activeRange[1] - step.activeRange[0] + 1) / n) * 100}%`
        }
      : null;

  return (
    <div
      className="array-stage"
      style={{ gridTemplateColumns: columns, minHeight: "180px", height: "180px", padding: "10px" }}
      aria-label="Array visualization"
    >
      {bracket && (
        <div
          className="window-bracket"
          style={{ left: bracket.left, width: bracket.width, bottom: "24px" }}
          aria-hidden="true"
        >
          <span className="window-bracket-label">Window</span>
        </div>
      )}
      {values.map((value, index) => {
        const height = `${Math.max((value / max) * 100, 15)}%`;
        const state = getBarState(step, index);
        const pointers = step.pointers?.filter((p) => p.index === index) ?? [];

        return (
          <div className="bar-slot" key={`${index}-${value}`} style={{ gridTemplateRows: "1fr auto auto" }}>
            <div
              className={`bar ${state}`}
              style={{
                height,
                animationDelay: `${index * 20}ms`
              }}
            >
              <span>{value}</span>
            </div>
            <small style={{ fontSize: "9px" }}>{index}</small>
            <div className="pointer-zone" style={{ minHeight: "14px" }}>
              {pointers.map((p) => (
                <span
                  className="pointer-tag"
                  key={p.label}
                  style={{
                    borderColor: p.color || "var(--blue)",
                    color: p.color || "var(--blue)",
                    fontSize: "7px",
                    padding: "1px 3px"
                  }}
                >
                  {p.label}
                </span>
              ))}
            </div>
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

function CodeTrace({ activeLine, lines }: { activeLine?: number; lines: string[] }) {
  return (
    <pre className="code-trace" style={{ padding: "8px", fontSize: "11px" }}>
      {lines.map((line, index) => (
        <code
          className={activeLine === index + 1 ? "active-line" : ""}
          key={line}
          style={{ padding: "3px 6px" }}
        >
          {line}
        </code>
      ))}
    </pre>
  );
}
