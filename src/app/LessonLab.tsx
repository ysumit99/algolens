"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getLesson, topicGroups, type Lesson } from "@/lib/lessons";
import type { AnimationStep } from "@/lib/animation/types";

const DEFAULT_VALUES = [64, 28, 88, 12, 52, 96, 36, 72, 44, 8];
const INPUT_LIMIT = 12;

export function LessonLab({ slug }: { slug: string }) {
  const lesson = getLesson(slug);
  const [values, setValues] = useState(DEFAULT_VALUES);
  const [input, setInput] = useState(DEFAULT_VALUES.join(", "));
  const [inputError, setInputError] = useState("");
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(700);
  const [treeInput, setTreeInput] = useState("");

  if (!lesson) {
    throw new Error(`Unknown lesson: ${slug}`);
  }

  // Reset values when switching lessons to match the category structure
  useEffect(() => {
    const nextValues = 
      lesson.category === "Graphs" 
        ? [65] 
        : lesson.slug === "bst-insert" 
        ? [28, 14, 42, 7, 21, 35] 
        : lesson.slug === "traversals" 
        ? [2, 32, 16, 48, 8, 24, 40, 56]
        : lesson.slug === "fibonacci"
        ? [1, 6]
        : lesson.slug === "lcs"
        ? [1]
        : DEFAULT_VALUES;
    setValues(nextValues);
    setInput(nextValues.join(", "));
    setInputError("");
    setStepIndex(0);
    setIsPlaying(false);
  }, [lesson]);

  function handleTreeInsert() {
    const val = parseInt(treeInput.trim());
    if (isNaN(val) || val <= 0 || val > 99) {
      setInputError("Enter a number between 1 and 99.");
      return;
    }
    if (values.includes(val)) {
      setInputError("This key is already in the BST.");
      return;
    }
    if (values.length >= 10) {
      setInputError("Tree size limit reached (max 10 elements).");
      return;
    }
    setInputError("");
    setValues([...values, val]);
    setStepIndex(0);
    setIsPlaying(true);
    setTreeInput("");
  }

  const steps = useMemo(() => lesson.createSteps(values), [lesson, values]);
  const currentStep = steps[stepIndex] ?? steps[0];

  /* ---- Playback timer ----------------------------------- */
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
    }, 1380 - speed);

    return () => window.clearTimeout(timeout);
  }, [isPlaying, speed, stepIndex, steps.length]);

  /* ---- Keyboard shortcuts ------------------------------- */
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Don't capture when typing in an input
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      switch (event.key) {
        case " ":
          event.preventDefault();
          setIsPlaying((current) => !current);
          break;
        case "ArrowLeft":
          event.preventDefault();
          setStepIndex((index) => Math.max(index - 1, 0));
          break;
        case "ArrowRight":
          event.preventDefault();
          setStepIndex((index) => Math.min(index + 1, steps.length - 1));
          break;
        case "r":
        case "R":
          event.preventDefault();
          setStepIndex(0);
          setIsPlaying(false);
          break;
      }
    },
    [steps.length]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  /* ---- Input handlers ----------------------------------- */
  function applyInput() {
    const result = parseInput(input);

    if (!result.ok) {
      setInputError(result.message);
      setIsPlaying(false);
      return;
    }

    setInputError("");
    setValues(result.values);
    setStepIndex(0);
    setIsPlaying(false);
  }

  function randomize() {
    const nextValues = Array.from({ length: 10 }, () =>
      Math.floor(Math.random() * 90 + 10)
    );
    setValues(nextValues);
    setInput(nextValues.join(", "));
    setInputError("");
    setStepIndex(0);
    setIsPlaying(false);
  }

  const progressPercent = steps.length > 1 ? (stepIndex / (steps.length - 1)) * 100 : 100;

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
          <section className="topic-group">
            <div className="topic-heading">
              <h2>Dashboard</h2>
            </div>
            <Link className="topic" href="/compare">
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
                  <Link
                    className={item.slug === lesson.slug ? "topic active" : "topic"}
                    href={item.href}
                    key={item.slug}
                  >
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
            <p className="eyebrow">Interactive DSA and system design</p>
            <h1>Learn complex engineering ideas by watching them move.</h1>
          </div>
          <div className="hero-metrics" aria-label={`${lesson.panelTitle} metrics`}>
            <span>
              <strong>{steps.length}</strong>
              steps
            </span>
            <span>
              <strong>{lesson.complexity.average}</strong>
              average
            </span>
            <span>
              <strong>{lesson.complexity.space}</strong>
              space
            </span>
          </div>
        </header>

        <section className="lab-grid">
          <div className="visualizer-panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">{lesson.eyebrow}</p>
                <h2>{lesson.title}</h2>
              </div>
              <span className="step-pill">
                Step {stepIndex + 1} / {steps.length}
              </span>
            </div>

            <div className="progress-wrap" role="progressbar" aria-valuenow={stepIndex + 1} aria-valuemin={1} aria-valuemax={steps.length}>
              <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
            </div>

            {lesson.category === "Graphs" ? (
              <GraphVisualizer step={currentStep} />
            ) : lesson.category === "Trees" ? (
              <TreeVisualizer step={currentStep} />
            ) : lesson.category === "Dynamic Programming" ? (
              <DPVisualizer step={currentStep} />
            ) : (
              <ArrayVisualizer step={currentStep} showWindowBracket={lesson.slug === "sliding-window"} />
            )}

            {lesson.category === "Graphs" ? (
              <div className="bar-legend" aria-label="Color legend">
                <span className="legend-item"><span className="legend-dot compare" /> Visiting</span>
                <span className="legend-item"><span className="legend-dot pivot" /> Active Node</span>
                <span className="legend-item"><span className="legend-dot sorted" /> Visited</span>
                <span className="legend-item"><span className="legend-dot path" /> Shortest Path</span>
              </div>
            ) : lesson.category === "Trees" ? (
              <div className="bar-legend" aria-label="Color legend">
                <span className="legend-item"><span className="legend-dot compare" /> Comparing Node</span>
                <span className="legend-item"><span className="legend-dot pivot" /> Active / Traversed</span>
                <span className="legend-item"><span className="legend-dot sorted" /> Node Inserted</span>
                <span className="legend-item"><span className="legend-dot matched" /> Duplicate / Match</span>
              </div>
            ) : lesson.category === "Dynamic Programming" ? (
              <div className="bar-legend" aria-label="Color legend">
                <span className="legend-item"><span className="legend-dot compare" /> Referencing Cell</span>
                <span className="legend-item"><span className="legend-dot pivot" /> Active Cell</span>
                <span className="legend-item"><span className="legend-dot sorted" /> Selected Base</span>
                <span className="legend-item"><span className="legend-dot path" /> Optimal Path</span>
              </div>
            ) : (
              <div className="bar-legend" aria-label="Color legend">
                <span className="legend-item"><span className="legend-dot compare" /> Comparing</span>
                <span className="legend-item"><span className="legend-dot pivot" /> Pivot / Mid</span>
                <span className="legend-item"><span className="legend-dot swap" /> Swapping</span>
                <span className="legend-item"><span className="legend-dot sorted" /> Sorted / Found</span>
                <span className="legend-item"><span className="legend-dot active-range" /> Active Range</span>
              </div>
            )}

            <div className="controls" aria-label="Animation controls">
              <button
                type="button"
                onClick={() => {
                  setStepIndex(0);
                  setIsPlaying(false);
                }}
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

            <div className="kbd-hints" aria-label="Keyboard shortcuts">
              <span><kbd>Space</kbd> play / pause</span>
              <span><kbd>←</kbd><kbd>→</kbd> step</span>
              <span><kbd>R</kbd> reset</span>
            </div>
          </div>

          <aside className="inspector">
            <section>
              <p className="eyebrow">Current operation</p>
              <h2>{currentStep.title}</h2>
              <p>{currentStep.explanation}</p>
            </section>

            {currentStep.metadata && Object.keys(currentStep.metadata).length > 0 && (
              <section>
                <p className="eyebrow">Algorithm state</p>
                <div className="state-grid">
                  {Object.entries(currentStep.metadata).map(([key, value]) => (
                    <span key={key}>
                      <strong>{value}</strong>
                      {key}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {lesson.category === "Graphs" ? (
              <section>
                <p className="eyebrow">Select Start Node</p>
                <div className="node-selector-row">
                  {["A", "B", "C", "D", "E", "F"].map((node) => {
                    const isSelected = values[0] === node.charCodeAt(0);
                    return (
                      <button
                        key={node}
                        type="button"
                        className={`node-select-btn ${isSelected ? "selected" : ""}`}
                        onClick={() => {
                          setValues([node.charCodeAt(0)]);
                          setStepIndex(0);
                          setIsPlaying(false);
                        }}
                      >
                        {node}
                      </button>
                    );
                  })}
                </div>
                <p className="input-hint">
                  Click a node to restart the graph traversal from that starting point.
                </p>
              </section>
            ) : lesson.category === "Trees" ? (
              lesson.slug === "bst-insert" ? (
                <section>
                  <p className="eyebrow">Interactive Node Insertion</p>
                  <div className="input-row">
                    <input
                      value={treeInput}
                      onChange={(event) => {
                        setTreeInput(event.target.value);
                        setInputError("");
                      }}
                      placeholder="e.g. 15"
                      aria-label="Tree node value"
                    />
                    <button type="button" onClick={handleTreeInsert}>
                      Insert
                    </button>
                  </div>
                  {inputError ? (
                    <p className="input-error">{inputError}</p>
                  ) : (
                    <p className="input-hint">
                      Insert a positive integer (1-99) to animate its placement in the tree.
                    </p>
                  )}
                </section>
              ) : (
                <section>
                  <p className="eyebrow">Select Traversal Type</p>
                  <div className="node-selector-row">
                    {[
                      { label: "Preorder", val: 1 },
                      { label: "Inorder", val: 2 },
                      { label: "Postorder", val: 3 }
                    ].map((type) => {
                      const isSelected = values[0] === type.val;
                      return (
                        <button
                          key={type.val}
                          type="button"
                          className={`node-select-btn traversal-btn ${isSelected ? "selected" : ""}`}
                          onClick={() => {
                            const bstPart = values.slice(1);
                            setValues([type.val, ...bstPart]);
                            setStepIndex(0);
                            setIsPlaying(false);
                          }}
                        >
                          {type.label[0]}
                        </button>
                      );
                    })}
                  </div>
                  <p className="input-hint">
                    Choose Preorder (Root-L-R), Inorder (L-Root-R), or Postorder (L-R-Root).
                  </p>
                </section>
              )
            ) : lesson.category === "Dynamic Programming" ? (
              lesson.slug === "fibonacci" ? (
                <section>
                  <p className="eyebrow">Fibonacci Controls</p>
                  <div className="node-selector-row">
                    {[
                      { label: "Tabulation", val: 1 },
                      { label: "Memoization", val: 2 }
                    ].map((type) => {
                      const isSelected = values[0] === type.val;
                      return (
                        <button
                          key={type.val}
                          type="button"
                          className={`node-select-btn traversal-btn ${isSelected ? "selected" : ""}`}
                          onClick={() => {
                            setValues([type.val, values[1] || 6]);
                            setStepIndex(0);
                            setIsPlaying(false);
                          }}
                        >
                          {type.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="speed-control" style={{ marginTop: "14px" }}>
                    <span>Set N: {values[1] || 6}</span>
                    <input
                      type="range"
                      min="2"
                      max="8"
                      step="1"
                      value={values[1] || 6}
                      onChange={(event) => {
                        const val = parseInt(event.target.value);
                        setValues([values[0] || 1, val]);
                        setStepIndex(0);
                        setIsPlaying(false);
                      }}
                    />
                  </div>
                </section>
              ) : (
                <section>
                  <p className="eyebrow">LCS String Presets</p>
                  <div className="node-selector-row">
                    {[
                      { label: "Preset 1", val: 1, desc: "STONE / LONGEST" },
                      { label: "Preset 2", val: 2, desc: "HERO / HEARING" },
                      { label: "Preset 3", val: 3, desc: "ABCBDAB / BDCABA" }
                    ].map((preset) => {
                      const isSelected = values[0] === preset.val;
                      return (
                        <button
                          key={preset.val}
                          type="button"
                          className={`node-select-btn traversal-btn ${isSelected ? "selected" : ""}`}
                          style={{ width: "100%", justifyContent: "flex-start", height: "auto", padding: "8px 12px", borderRadius: "8px" }}
                          onClick={() => {
                            setValues([preset.val]);
                            setStepIndex(0);
                            setIsPlaying(false);
                          }}
                        >
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                            <strong>{preset.label}</strong>
                            <small style={{ fontSize: "9px", opacity: 0.7 }}>{preset.desc}</small>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )
            ) : (
              <section>
                <p className="eyebrow">Try your own input</p>
                <div className="input-row">
                  <input
                    value={input}
                    onChange={(event) => {
                      setInput(event.target.value);
                      setInputError("");
                    }}
                    aria-describedby={inputError ? "input-error" : undefined}
                    aria-invalid={Boolean(inputError)}
                    aria-label="Array values"
                  />
                  <button type="button" onClick={applyInput}>
                    Run
                  </button>
                </div>
                {inputError ? (
                  <p className="input-error" id="input-error">
                    {inputError}
                  </p>
                ) : (
                  <p className="input-hint">
                    Use 3-{INPUT_LIMIT} positive numbers separated by commas.
                  </p>
                )}
              </section>
            )}

            <ComplexityPanel lesson={lesson} />
            <CodeTrace activeLine={currentStep.codeLine} lines={lesson.codeLines} />
          </aside>
        </section>
      </section>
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
    return { ok: false, message: "Enter at least 3 numbers to visualize the sort." };
  }

  if (rawItems.length > INPUT_LIMIT) {
    return { ok: false, message: `Use ${INPUT_LIMIT} numbers or fewer so the bars stay readable.` };
  }

  const values = rawItems.map((item) => Number(item));

  if (values.some((value) => !Number.isFinite(value))) {
    return { ok: false, message: "Only comma-separated numbers are supported." };
  }

  if (values.some((value) => value <= 0)) {
    return { ok: false, message: "Use positive numbers so every bar has visible height." };
  }

  if (values.some((value) => !Number.isInteger(value))) {
    return { ok: false, message: "Use whole numbers for the clearest step-by-step animation." };
  }

  return { ok: true, values };
}

function ArrayVisualizer({ step, showWindowBracket = false }: { step: AnimationStep; showWindowBracket?: boolean }) {
  const max = Math.max(...step.values);
  const n = step.values.length;
  const columns = `repeat(${n}, minmax(38px, 1fr))`;

  // Calculate window bracket position as percentage
  const bracket = showWindowBracket && step.activeRange
    ? {
        left: `${(step.activeRange[0] / n) * 100}%`,
        width: `${((step.activeRange[1] - step.activeRange[0] + 1) / n) * 100}%`
      }
    : null;

  return (
    <div
      className="array-stage"
      style={{ gridTemplateColumns: columns }}
      aria-label="Array visualization"
    >
      {bracket && (
        <div
          className="window-bracket"
          style={{ left: bracket.left, width: bracket.width }}
          aria-hidden="true"
        >
          <span className="window-bracket-label">Window</span>
        </div>
      )}
      {step.values.map((value, index) => {
        const height = `${Math.max((value / max) * 100, 12)}%`;
        const state = getBarState(step, index);
        const pointers = step.pointers?.filter((p) => p.index === index) ?? [];

        return (
          <div className="bar-slot" key={`${index}-${value}`}>
            <div
              className={`bar ${state}`}
              style={{
                height,
                animationDelay: `${index * 40}ms`
              }}
            >
              <span>{value}</span>
            </div>
            <small>{index}</small>
            <div className="pointer-zone">
              {pointers.map((p) => (
                <span
                  className="pointer-tag"
                  key={p.label}
                  style={{
                    borderColor: p.color || "var(--blue)",
                    color: p.color || "var(--blue)"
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

function ComplexityPanel({ lesson }: { lesson: Lesson }) {
  return (
    <section>
      <p className="eyebrow">Complexity notes</p>
      <div className="complexity-grid">
        <span>
          <strong>{lesson.complexity.average}</strong>
          average
        </span>
        <span>
          <strong>{lesson.complexity.worst}</strong>
          worst
        </span>
        <span>
          <strong>{lesson.complexity.space}</strong>
          space
        </span>
        <span>
          <strong>{lesson.complexity.stable}</strong>
          stable
        </span>
      </div>
    </section>
  );
}

function CodeTrace({ activeLine, lines }: { activeLine?: number; lines: string[] }) {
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

function GraphVisualizer({ step }: { step: AnimationStep }) {
  const state = step.graphState;
  if (!state) return null;

  return (
    <div className="graph-stage">
      <svg className="graph-svg" viewBox="0 0 640 360" width="100%" height="100%">
        <defs>
          <marker
            id="arrow"
            viewBox="0 0 10 10"
            refX="20"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--muted)" />
          </marker>
        </defs>
        
        {/* Draw Edges */}
        {state.edges.map((edge, idx) => {
          const fromNode = state.nodes.find((n) => n.id === edge.from);
          const toNode = state.nodes.find((n) => n.id === edge.to);
          if (!fromNode || !toNode) return null;

          const midX = (fromNode.x + toNode.x) / 2;
          const midY = (fromNode.y + toNode.y) / 2;

          return (
            <g key={`edge-${idx}`}>
              <line
                x1={fromNode.x}
                y1={fromNode.y}
                x2={toNode.x}
                y2={toNode.y}
                className={`graph-edge ${edge.state}`}
              />
              {edge.weight !== undefined && (
                <g className="edge-weight-group">
                  <rect
                    x={midX - 12}
                    y={midY - 9}
                    width="24"
                    height="18"
                    rx="4"
                    className="edge-weight-bg"
                  />
                  <text
                    x={midX}
                    y={midY + 4}
                    textAnchor="middle"
                    className="edge-weight-text"
                  >
                    {edge.weight}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Draw Nodes */}
        {state.nodes.map((node) => {
          return (
            <g key={node.id} className="graph-node-group">
              {node.distance !== undefined && (
                <g className="node-dist-badge">
                  <rect
                    x={node.x - 18}
                    y={node.y - 38}
                    width="36"
                    height="14"
                    rx="3"
                    className="node-dist-bg"
                  />
                  <text
                    x={node.x}
                    y={node.y - 28}
                    textAnchor="middle"
                    className="node-dist-text"
                  >
                    {node.distance === 0 ? "0" : node.distance}
                  </text>
                </g>
              )}
              <circle
                cx={node.x}
                cy={node.y}
                r="20"
                className={`graph-node ${node.state}`}
              />
              <text
                x={node.x}
                y={node.y + 5}
                textAnchor="middle"
                className="graph-node-label"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Auxiliary Memory Visualizer Tracker Panels */}
      <div className="structure-trackers">
        {state.queue && (
          <div className="structure-tracker">
            <span className="tracker-label">FIFO Queue</span>
            <div className="tracker-items queue-items">
              <span className="queue-boundary">Front</span>
              {state.queue.length === 0 ? (
                <span className="empty-placeholder">Empty</span>
              ) : (
                state.queue.map((item, idx) => (
                  <span key={`${item}-${idx}`} className="tracker-item queue-item">
                    {item}
                  </span>
                ))
              )}
              <span className="queue-boundary">Back</span>
            </div>
          </div>
        )}

        {state.stack && (
          <div className="structure-tracker">
            <span className="tracker-label">Recursion Stack</span>
            <div className="tracker-items stack-items">
              {state.stack.length === 0 ? (
                <span className="empty-placeholder">Empty</span>
              ) : (
                state.stack.map((item, idx) => (
                  <span key={`${item}-${idx}`} className="tracker-item stack-item">
                    {item}
                  </span>
                ))
              )}
            </div>
          </div>
        )}

        {state.priorityQueue && (
          <div className="structure-tracker">
            <span className="tracker-label">Min-Priority Queue</span>
            <div className="tracker-items pq-items">
              {state.priorityQueue.length === 0 ? (
                <span className="empty-placeholder">Empty</span>
              ) : (
                state.priorityQueue.map((item, idx) => (
                  <span key={`${item.node}-${idx}`} className="tracker-item pq-item">
                    <strong>{item.node}</strong>
                    <small>dist: {item.priority}</small>
                  </span>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TreeVisualizer({ step }: { step: AnimationStep }) {
  const state = step.treeState;
  if (!state) return null;

  return (
    <div className="tree-stage">
      <svg className="tree-svg" viewBox="0 0 640 360" width="100%" height="100%">
        {/* Draw Edges */}
        {state.edges.map((edge, idx) => {
          const fromNode = state.nodes.find((n) => n.id === edge.from);
          const toNode = state.nodes.find((n) => n.id === edge.to);
          if (!fromNode || !toNode) return null;

          return (
            <line
              key={`edge-${idx}`}
              x1={fromNode.x}
              y1={fromNode.y}
              x2={toNode.x}
              y2={toNode.y}
              className={`tree-edge ${edge.state}`}
            />
          );
        })}

        {/* Draw Nodes */}
        {state.nodes.map((node) => {
          return (
            <g key={node.id} className="tree-node-group">
              <circle
                cx={node.x}
                cy={node.y}
                r="18"
                className={`tree-node ${node.state}`}
              />
              <text
                x={node.x}
                y={node.y + 4}
                textAnchor="middle"
                className="tree-node-label"
              >
                {node.value}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Traversal Output Tracker */}
      {state.traversalOutput !== undefined && (
        <div className="traversal-output-panel">
          <span className="traversal-output-label">Traversal Output Trace</span>
          <div className="traversal-output-list">
            {state.traversalOutput.length === 0 ? (
              <span className="empty-placeholder">Empty</span>
            ) : (
              state.traversalOutput.map((item, idx) => (
                <span key={`${item}-${idx}`} className="traversal-output-item">
                  {item}
                </span>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function DPVisualizer({ step }: { step: AnimationStep }) {
  const state = step.dpState;
  if (!state) return null;

  return (
    <div className="dp-stage">
      <div className="dp-grid-scroll">
        <table className="dp-grid-table">
          <thead>
            <tr>
              <th className="dp-header-cell empty-corner"></th>
              {state.cols.map((col, cIdx) => (
                <th key={`col-${cIdx}`} className="dp-header-cell col-header">
                  {col || "∅"}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {state.rows.map((row, rIdx) => (
              <tr key={`row-${rIdx}`}>
                <td className="dp-header-cell row-header">{row || "∅"}</td>
                {state.cells[rIdx].map((cell, cIdx) => {
                  return (
                    <td
                      key={`cell-${rIdx}-${cIdx}`}
                      className={`dp-cell ${cell.state}`}
                    >
                      <span>{cell.value}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Auxiliary cache map display for Fibonacci Memoization */}
      {state.memoMap && Object.keys(state.memoMap).length > 0 && (
        <div className="traversal-output-panel">
          <span className="traversal-output-label">Memoization Cache Map</span>
          <div className="traversal-output-list">
            {Object.entries(state.memoMap).map(([key, val]) => (
              <span key={key} className="traversal-output-item" style={{ border: "1px solid var(--yellow-dim)", color: "var(--yellow)", background: "rgba(255, 209, 102, 0.05)" }}>
                <strong>fib({key}): {val}</strong>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
