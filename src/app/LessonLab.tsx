"use client";
 
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getLesson, topicGroups, type Lesson } from "@/lib/lessons";
import type { AnimationStep } from "@/lib/animation/types";
import { playTick, playSwipe, playSuccess, playEviction, setAudioMuted } from "@/lib/audio";
import { Footer } from "./Footer";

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

  const [lruKey, setLruKey] = useState("A");
  const [lruVal, setLruVal] = useState("1");
  const [lruOp, setLruOp] = useState<"PUT" | "GET">("PUT");

  const [hashServerInput, setHashServerInput] = useState("10"); // 10, 20, 30, 40
  const [hashKeyAngle, setHashKeyAngle] = useState(120);
  const [trieWordInput, setTrieWordInput] = useState("0"); // 0-5 presets
  const [trieOp, setTrieOp] = useState<"INSERT" | "SEARCH">("INSERT");

  const [isMuted, setIsMuted] = useState(false);
  const [theme, setTheme] = useState("obsidian");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Load sound and theme preferences on mount
  useEffect(() => {
    const savedMute = localStorage.getItem("algolens-muted") === "true";
    setIsMuted(savedMute);
    setAudioMuted(savedMute);

    const savedTheme = localStorage.getItem("algolens-theme") || "obsidian";
    setTheme(savedTheme);
    if (savedTheme === "obsidian") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", savedTheme);
    }
  }, []);

  function handleThemeChange(newTheme: string) {
    setTheme(newTheme);
    localStorage.setItem("algolens-theme", newTheme);
    if (newTheme === "obsidian") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", newTheme);
    }
  }

  function handleMuteToggle() {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    setAudioMuted(nextMuted);
    localStorage.setItem("algolens-muted", String(nextMuted));
  }

  if (!lesson) {
    throw new Error(`Unknown lesson: ${slug}`);
  }

  // Reset values when switching lessons to match the category structure
  useEffect(() => {
    let nextValues = 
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
        : lesson.slug === "cache-flow"
        ? [6501, 6602, 6703, -6500, 6804, -6600]
        : lesson.slug === "consistent-hashing"
        ? [10, 20, 30, 1120, 1220, 1020]
        : lesson.slug === "trie"
        ? [0, 1, 2, 10, 14]
        : DEFAULT_VALUES;

    let nextStep = 0;

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlValues = params.get("values");
      const urlStep = params.get("step");

      if (urlValues) {
        const parsed = urlValues.split(",").map((v) => {
          const n = Number(v.trim());
          return isNaN(n) ? v.charCodeAt(0) : n;
        }).filter((v) => !isNaN(v));
        
        if (parsed.length > 0) {
          nextValues = parsed;
        }
      }

      if (urlStep) {
        const parsedStep = parseInt(urlStep) - 1;
        if (!isNaN(parsedStep) && parsedStep >= 0) {
          nextStep = parsedStep;
        }
      }
    }

    setValues(nextValues);
    setInput(nextValues.join(", "));
    setInputError("");
    setStepIndex(nextStep);
    setIsPlaying(false);
  }, [lesson]);

  // Sync state to URL params dynamically
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    params.set("values", values.join(","));
    params.set("step", String(stepIndex + 1));
    const newSearch = params.toString();
    const newPath = window.location.pathname + (newSearch ? `?${newSearch}` : "");
    window.history.replaceState(null, "", newPath);
  }, [values, stepIndex]);

  // Persistent user step annotations
  const [note, setNote] = useState("");
  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedNote = localStorage.getItem(`algolens-note-${slug}-${stepIndex}`) || "";
    setNote(savedNote);
  }, [slug, stepIndex]);

  function handleNoteChange(newVal: string) {
    setNote(newVal);
    localStorage.setItem(`algolens-note-${slug}-${stepIndex}`, newVal);
  }

  function handleLruAdd() {
    if (values.length >= 8) {
      setInputError("Queue limit reached (max 8 operations).");
      return;
    }
    const key = lruKey.toUpperCase().trim();
    if (!key || key.length !== 1 || key < "A" || key > "Z") {
      setInputError("Key must be a single letter A-Z.");
      return;
    }
    let encoded = 0;
    if (lruOp === "PUT") {
      const val = parseInt(lruVal);
      if (isNaN(val) || val < 1 || val > 99) {
        setInputError("Value must be a number 1-99.");
        return;
      }
      encoded = key.charCodeAt(0) * 100 + val;
    } else {
      encoded = -100 * key.charCodeAt(0);
    }
    
    setInputError("");
    setValues([...values, encoded]);
    setStepIndex(0);
    setIsPlaying(true);
  }

  function handleLruClear() {
    setValues([]);
    setStepIndex(0);
    setIsPlaying(false);
    setInputError("");
  }

  function handleLruReset() {
    const nextValues = [6501, 6602, 6703, -6500, 6804, -6600];
    setValues(nextValues);
    setStepIndex(0);
    setIsPlaying(false);
    setInputError("");
  }

  // Consistent Hashing Handlers
  function handleHashAddServer() {
    if (values.length >= 8) {
      setInputError("Ring capacity reached (max 8 operations).");
      return;
    }
    const sId = parseInt(hashServerInput);
    if (values.includes(sId)) {
      setInputError("Server node is already active on the ring.");
      return;
    }
    setInputError("");
    setValues([...values, sId]);
    setStepIndex(0);
    setIsPlaying(true);
  }

  function handleHashRemoveServer() {
    if (values.length >= 8) {
      setInputError("Ring capacity reached (max 8 operations).");
      return;
    }
    const sId = parseInt(hashServerInput);
    if (values.includes(-sId)) {
      setInputError("Server node removal operation already queued.");
      return;
    }
    setInputError("");
    setValues([...values, -sId]);
    setStepIndex(0);
    setIsPlaying(true);
  }

  function handleHashAddKey() {
    if (values.length >= 8) {
      setInputError("Ring capacity reached (max 8 operations).");
      return;
    }
    const kAngle = hashKeyAngle;
    const encoded = 1000 + kAngle;
    setInputError("");
    setValues([...values, encoded]);
    setStepIndex(0);
    setIsPlaying(true);
  }

  function handleHashClear() {
    setValues([]);
    setStepIndex(0);
    setIsPlaying(false);
    setInputError("");
  }

  function handleHashReset() {
    const nextValues = [10, 20, 30, 1120, 1220, 1020];
    setValues(nextValues);
    setStepIndex(0);
    setIsPlaying(false);
    setInputError("");
  }

  // Trie Handlers
  function handleTrieAdd() {
    if (values.length >= 8) {
      setInputError("Trie queue reached limit (max 8 operations).");
      return;
    }
    const wVal = parseInt(trieWordInput);
    const encoded = trieOp === "INSERT" ? wVal : wVal + 10;
    
    if (values.includes(encoded)) {
      setInputError("This operation is already queued.");
      return;
    }
    setInputError("");
    setValues([...values, encoded]);
    setStepIndex(0);
    setIsPlaying(true);
  }

  function handleTrieClear() {
    setValues([]);
    setStepIndex(0);
    setIsPlaying(false);
    setInputError("");
  }

  // Resets to default simulation operations
  function handleTrieReset() {
    const nextValues = [0, 1, 2, 10, 14];
    setValues(nextValues);
    setStepIndex(0);
    setIsPlaying(false);
    setInputError("");
  }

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

  // Trigger synthesized audio effects on step change
  useEffect(() => {
    if (stepIndex === 0) return; // Don't beep on initial load / resets

    const step = steps[stepIndex];
    if (!step) return;

    if (lesson.slug === "cache-flow") {
      const lru = step.lruState;
      if (lru) {
        if (lru.hitOrMiss === "hit") {
          playSuccess();
        } else if (lru.hitOrMiss === "eviction") {
          playEviction();
        } else {
          playTick();
        }
      } else {
        playTick();
      }
      return;
    }

    if (step.swapIndices && step.swapIndices.length > 0) {
      playSwipe();
    } else if (step.sortedIndices && step.sortedIndices.length === values.length) {
      playSuccess(); // Sort completion chime!
    } else {
      playTick();
    }
  }, [stepIndex, lesson.slug, steps, values.length]);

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
        <div className="sidebar-header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
          <Link className="brand" href="/">
            <span className="brand-mark" aria-hidden="true">⬡</span>
            <div>
              <p>AlgoLens</p>
              <span>Visual learning lab</span>
            </div>
          </Link>
          <button
            type="button"
            className="menu-toggle-btn"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            style={{
              display: "none",
              height: "36px",
              minHeight: "36px",
              padding: "0 12px",
              borderRadius: "6px",
              fontSize: "13px",
              fontWeight: 800
            }}
          >
            {isMenuOpen ? "✕ Close" : "☰ Menu"}
          </button>
        </div>

        <div className={`sidebar-collapsible ${isMenuOpen ? "open" : ""}`} style={{ width: "100%", display: "flex", flexDirection: "column" }}>
          <div className="sidebar-settings" style={{ borderBottom: "1px solid var(--line)", paddingBottom: "16px", marginTop: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div>
              <label style={{ display: "block", fontSize: "10px", color: "var(--muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: "6px" }}>Visual Palette</label>
              <select
                className="algo-select"
                style={{ width: "100%", height: "36px", padding: "0 10px", fontSize: "13px" }}
                value={theme}
                onChange={(e) => handleThemeChange(e.target.value)}
                aria-label="Select theme"
              >
                <option value="obsidian">Classic Obsidian</option>
                <option value="emerald">Emerald Glass</option>
                <option value="amethyst">Amethyst Space</option>
              </select>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: "12px", color: "var(--soft)", fontWeight: 600 }}>Sensory Sound</span>
              <button
                type="button"
                onClick={handleMuteToggle}
                style={{
                  height: "32px",
                  minHeight: "32px",
                  padding: "0 12px",
                  fontSize: "11px",
                  fontWeight: 700,
                  borderColor: isMuted ? "rgba(255,107,107,0.3)" : "rgba(61,232,160,0.3)",
                  color: isMuted ? "var(--red)" : "var(--green)",
                  background: isMuted ? "var(--red-dim)" : "var(--green-dim)"
                }}
                aria-label={isMuted ? "Unmute sound effects" : "Mute sound effects"}
              >
                {isMuted ? "🔇 Muted" : "🔊 Sound On"}
              </button>
            </div>
          </div>

          <nav className="topic-list" style={{ marginTop: "16px" }}>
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
        </div>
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
            ) : lesson.slug === "trie" ? (
              <TrieVisualizer step={currentStep} />
            ) : lesson.category === "Trees" ? (
              <TreeVisualizer step={currentStep} />
            ) : lesson.category === "Dynamic Programming" ? (
              <DPVisualizer step={currentStep} />
            ) : lesson.slug === "consistent-hashing" ? (
              <HashRingVisualizer step={currentStep} />
            ) : lesson.category === "System Design" ? (
              <LRUVisualizer step={currentStep} />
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
            ) : lesson.slug === "trie" ? (
              <div className="bar-legend" aria-label="Color legend">
                <span className="legend-item"><span className="legend-dot compare" style={{ background: "var(--blue)" }} /> Match / Prefix Path</span>
                <span className="legend-item"><span className="legend-dot pivot" style={{ background: "var(--yellow)" }} /> Active Character</span>
                <span className="legend-item"><span className="legend-dot sorted" style={{ background: "var(--green)" }} /> End of Word Node</span>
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
            ) : lesson.slug === "consistent-hashing" ? (
              <div className="bar-legend" aria-label="Color legend">
                <span className="legend-item"><span className="legend-dot compare" style={{ background: "var(--blue)" }} /> Server Node</span>
                <span className="legend-item"><span className="legend-dot pivot" style={{ background: "var(--yellow)" }} /> Key Node</span>
                <span className="legend-item"><span className="legend-dot path" style={{ background: "var(--green)" }} /> Mapped clockwise route</span>
              </div>
            ) : lesson.category === "System Design" ? (
              <div className="bar-legend" aria-label="Color legend">
                <span className="legend-item"><span className="legend-dot compare" style={{ background: "var(--blue)" }} /> HashMap Reference</span>
                <span className="legend-item"><span className="legend-dot pivot" style={{ background: "var(--yellow)" }} /> Access / Hit (Active)</span>
                <span className="legend-item"><span className="legend-dot sorted" style={{ background: "var(--green)" }} /> Prepend (Head / MRU)</span>
                <span className="legend-item"><span className="legend-dot path" style={{ background: "var(--red)" }} /> Evicted Node (Tail / LRU)</span>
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
            ) : lesson.slug === "cache-flow" ? (
              <section>
                <p className="eyebrow">Interactive LRU Console</p>
                <div className="lru-console-tabs" style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
                  <button
                    type="button"
                    className={`tab-btn ${lruOp === "PUT" ? "active" : ""}`}
                    style={{ flex: 1, height: "36px", minHeight: "36px", background: lruOp === "PUT" ? "var(--blue)" : "var(--panel-strong)", color: lruOp === "PUT" ? "var(--bg)" : "var(--text)", border: "1px solid var(--line-strong)", fontWeight: 800, borderRadius: "6px" }}
                    onClick={() => setLruOp("PUT")}
                  >
                    PUT
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${lruOp === "GET" ? "active" : ""}`}
                    style={{ flex: 1, height: "36px", minHeight: "36px", background: lruOp === "GET" ? "var(--blue)" : "var(--panel-strong)", color: lruOp === "GET" ? "var(--bg)" : "var(--text)", border: "1px solid var(--line-strong)", fontWeight: 800, borderRadius: "6px" }}
                    onClick={() => setLruOp("GET")}
                  >
                    GET
                  </button>
                </div>
                
                <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "12px" }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: "block", fontSize: "10px", color: "var(--muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: "4px" }}>Key</label>
                    <select
                      className="algo-select"
                      style={{ width: "100%", height: "38px", padding: "0 10px", fontSize: "14px" }}
                      value={lruKey}
                      onChange={(e) => setLruKey(e.target.value)}
                    >
                      {["A", "B", "C", "D", "E", "F"].map((k) => (
                        <option key={k} value={k}>{k}</option>
                      ))}
                    </select>
                  </div>
                  
                  {lruOp === "PUT" && (
                    <div style={{ flex: 1 }}>
                      <label style={{ display: "block", fontSize: "10px", color: "var(--muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: "4px" }}>Value</label>
                      <select
                        className="algo-select"
                        style={{ width: "100%", height: "38px", padding: "0 10px", fontSize: "14px" }}
                        value={lruVal}
                        onChange={(e) => setLruVal(e.target.value)}
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((v) => (
                          <option key={v} value={v}>{v}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
                  <button
                    type="button"
                    className="primary"
                    style={{ flex: 2, height: "38px", minHeight: "38px" }}
                    onClick={handleLruAdd}
                  >
                    + Add Operation
                  </button>
                  <button
                    type="button"
                    style={{ flex: 1, height: "38px", minHeight: "38px", borderColor: "rgba(255, 107, 107, 0.4)", color: "var(--red)" }}
                    onClick={handleLruClear}
                  >
                    Clear
                  </button>
                </div>

                {inputError && (
                  <p className="input-error" style={{ marginBottom: "12px" }}>{inputError}</p>
                )}

                <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid var(--line)", padding: "12px", borderRadius: "8px" }}>
                  <p style={{ margin: "0 0 8px 0", fontSize: "11px", color: "var(--muted)", textTransform: "uppercase", fontWeight: 700 }}>Operation Queue</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {values.length === 0 ? (
                      <span style={{ fontSize: "12px", color: "var(--muted)", fontStyle: "italic" }}>No operations queued.</span>
                    ) : (
                      values.map((encoded, idx) => {
                        const isPut = encoded > 0;
                        const k = String.fromCharCode(Math.abs(Math.floor(encoded / 100)));
                        const v = isPut ? String(encoded % 100) : "";
                        return (
                          <span
                            key={idx}
                            style={{
                              fontSize: "11px",
                              fontFamily: "monospace",
                              padding: "4px 8px",
                              borderRadius: "4px",
                              background: isPut ? "var(--blue-dim)" : "var(--yellow-dim)",
                              color: isPut ? "var(--blue)" : "var(--yellow)",
                              border: `1px solid ${isPut ? "rgba(94, 170, 255, 0.2)" : "rgba(255, 209, 102, 0.2)"}`
                            }}
                          >
                            {isPut ? `PUT(${k},${v})` : `GET(${k})`}
                          </span>
                        );
                      })
                    )}
                  </div>
                  {values.length > 0 && (
                    <button
                      type="button"
                      style={{ width: "100%", height: "28px", minHeight: "28px", marginTop: "10px", fontSize: "11px", padding: 0 }}
                      onClick={handleLruReset}
                    >
                      Reset to Default Queue
                    </button>
                  )}
                </div>
              </section>
            ) : lesson.slug === "consistent-hashing" ? (
              <section>
                <p className="eyebrow">Consistent Hashing Console</p>
                <div style={{ background: "rgba(255, 255, 255, 0.01)", border: "1px solid var(--line)", padding: "12px", borderRadius: "8px", marginBottom: "16px" }}>
                  <p style={{ margin: "0 0 6px 0", fontSize: "11px", color: "var(--muted)", textTransform: "uppercase", fontWeight: 700 }}>Nodes Scaling</p>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <select
                      className="algo-select"
                      style={{ flex: 1, height: "36px", padding: "0 10px", fontSize: "13px" }}
                      value={hashServerInput}
                      onChange={(e) => setHashServerInput(e.target.value)}
                    >
                      <option value="10">Server A (60°)</option>
                      <option value="40">Server D (120°)</option>
                      <option value="20">Server B (180°)</option>
                      <option value="30">Server C (300°)</option>
                    </select>
                    <button
                      type="button"
                      style={{ padding: "0 10px", height: "36px", minHeight: "36px", borderColor: "rgba(61, 232, 160, 0.3)", color: "var(--green)" }}
                      onClick={handleHashAddServer}
                    >
                      + Add
                    </button>
                    <button
                      type="button"
                      style={{ padding: "0 10px", height: "36px", minHeight: "36px", borderColor: "rgba(255, 107, 107, 0.3)", color: "var(--red)" }}
                      onClick={handleHashRemoveServer}
                    >
                      - Rem
                    </button>
                  </div>
                </div>

                <div style={{ background: "rgba(255, 255, 255, 0.01)", border: "1px solid var(--line)", padding: "12px", borderRadius: "8px", marginBottom: "16px" }}>
                  <p style={{ margin: "0 0 6px 0", fontSize: "11px", color: "var(--muted)", textTransform: "uppercase", fontWeight: 700 }}>Route Key request</p>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                      <span style={{ fontSize: "10px", color: "var(--muted)" }}>Angle: {hashKeyAngle}°</span>
                      <input
                        type="range"
                        min="0"
                        max="350"
                        step="10"
                        value={hashKeyAngle}
                        onChange={(e) => setHashKeyAngle(Number(e.target.value))}
                        style={{ width: "100%" }}
                      />
                    </div>
                    <button
                      type="button"
                      className="primary"
                      style={{ height: "36px", minHeight: "36px", padding: "0 14px" }}
                      onClick={handleHashAddKey}
                    >
                      + Route
                    </button>
                  </div>
                </div>

                {inputError && (
                  <p className="input-error" style={{ marginBottom: "12px" }}>{inputError}</p>
                )}

                <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid var(--line)", padding: "12px", borderRadius: "8px" }}>
                  <p style={{ margin: "0 0 8px 0", fontSize: "11px", color: "var(--muted)", textTransform: "uppercase", fontWeight: 700 }}>Operation Queue</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {values.length === 0 ? (
                      <span style={{ fontSize: "12px", color: "var(--muted)", fontStyle: "italic" }}>No operations queued.</span>
                    ) : (
                      values.map((encoded, idx) => {
                        const isServer = Math.abs(encoded) < 1000;
                        const isAdd = encoded > 0;
                        if (isServer) {
                          const sLabel = encoded > 0 ? `+ S${Math.abs(encoded) / 10}` : `- S${Math.abs(encoded) / 10}`;
                          return (
                            <span
                              key={idx}
                              style={{
                                fontSize: "10px",
                                fontFamily: "monospace",
                                padding: "4px 8px",
                                borderRadius: "4px",
                                background: isAdd ? "var(--green-dim)" : "var(--red-dim)",
                                color: isAdd ? "var(--green)" : "var(--red)",
                                border: `1px solid ${isAdd ? "rgba(61, 232, 160, 0.2)" : "rgba(255, 107, 107, 0.2)"}`
                              }}
                            >
                              {sLabel}
                            </span>
                          );
                        } else {
                          const angle = encoded % 1000;
                          return (
                            <span
                              key={idx}
                              style={{
                                fontSize: "10px",
                                fontFamily: "monospace",
                                padding: "4px 8px",
                                borderRadius: "4px",
                                background: "var(--blue-dim)",
                                color: "var(--blue)",
                                border: "1px solid rgba(94, 170, 255, 0.2)"
                              }}
                            >
                              Key ({angle}°)
                            </span>
                          );
                        }
                      })
                    )}
                  </div>
                  <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                    <button
                      type="button"
                      style={{ flex: 1, height: "28px", minHeight: "28px", fontSize: "11px", padding: 0 }}
                      onClick={handleHashReset}
                    >
                      Reset Ring
                    </button>
                    <button
                      type="button"
                      style={{ flex: 1, height: "28px", minHeight: "28px", fontSize: "11px", padding: 0, borderColor: "rgba(255, 107, 107, 0.4)", color: "var(--red)" }}
                      onClick={handleHashClear}
                    >
                      Clear All
                    </button>
                  </div>
                </div>
              </section>
            ) : lesson.slug === "trie" ? (
              <section>
                <p className="eyebrow">Trie Prefix Tree Console</p>
                <div className="lru-console-tabs" style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
                  <button
                    type="button"
                    className={`tab-btn ${trieOp === "INSERT" ? "active" : ""}`}
                    style={{ flex: 1, height: "36px", minHeight: "36px", background: trieOp === "INSERT" ? "var(--blue)" : "var(--panel-strong)", color: trieOp === "INSERT" ? "var(--bg)" : "var(--text)", border: "1px solid var(--line-strong)", fontWeight: 800, borderRadius: "6px" }}
                    onClick={() => setTrieOp("INSERT")}
                  >
                    INSERT
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${trieOp === "SEARCH" ? "active" : ""}`}
                    style={{ flex: 1, height: "36px", minHeight: "36px", background: trieOp === "SEARCH" ? "var(--blue)" : "var(--panel-strong)", color: trieOp === "SEARCH" ? "var(--bg)" : "var(--text)", border: "1px solid var(--line-strong)", fontWeight: 800, borderRadius: "6px" }}
                    onClick={() => setTrieOp("SEARCH")}
                  >
                    SEARCH
                  </button>
                </div>

                <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "16px" }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: "block", fontSize: "10px", color: "var(--muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: "4px" }}>Word preset</label>
                    <select
                      className="algo-select"
                      style={{ width: "100%", height: "38px", padding: "0 10px", fontSize: "14px" }}
                      value={trieWordInput}
                      onChange={(e) => setTrieWordInput(e.target.value)}
                    >
                      {trieOp === "INSERT" ? (
                        <>
                          <option value="0">"cat"</option>
                          <option value="1">"car"</option>
                          <option value="2">"cart"</option>
                          <option value="3">"dog"</option>
                          <option value="4">"dot"</option>
                          <option value="5">"done"</option>
                        </>
                      ) : (
                        <>
                          <option value="0">"ca" (prefix)</option>
                          <option value="1">"car" (word)</option>
                          <option value="2">"do" (prefix)</option>
                          <option value="3">"done" (word)</option>
                          <option value="4">"cx" (miss)</option>
                        </>
                      )}
                    </select>
                  </div>
                  <button
                    type="button"
                    className="primary"
                    style={{ height: "38px", minHeight: "38px", padding: "0 14px", marginTop: "18px" }}
                    onClick={handleTrieAdd}
                  >
                    {trieOp === "INSERT" ? "+ Insert" : "🔍 Search"}
                  </button>
                </div>

                {inputError && (
                  <p className="input-error" style={{ marginBottom: "12px" }}>{inputError}</p>
                )}

                <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid var(--line)", padding: "12px", borderRadius: "8px" }}>
                  <p style={{ margin: "0 0 8px 0", fontSize: "11px", color: "var(--muted)", textTransform: "uppercase", fontWeight: 700 }}>Operation Queue</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {values.length === 0 ? (
                      <span style={{ fontSize: "12px", color: "var(--muted)", fontStyle: "italic" }}>No operations queued.</span>
                    ) : (
                      values.map((encoded, idx) => {
                        const isIns = encoded < 10;
                        const wDict: Record<number, string> = { 0: "cat", 1: "car", 2: "cart", 3: "dog", 4: "dot", 5: "done" };
                        const pDict: Record<number, string> = { 10: "ca", 11: "car", 12: "do", 13: "done", 14: "cx" };
                        const label = isIns
                          ? `ADD "${wDict[encoded] || ""}"`
                          : `GET "${pDict[encoded] || ""}"`;
                        return (
                          <span
                            key={idx}
                            style={{
                              fontSize: "10px",
                              fontFamily: "monospace",
                              padding: "4px 8px",
                              borderRadius: "4px",
                              background: isIns ? "var(--blue-dim)" : "var(--yellow-dim)",
                              color: isIns ? "var(--blue)" : "var(--yellow)",
                              border: `1px solid ${isIns ? "rgba(94, 170, 255, 0.2)" : "rgba(255, 209, 102, 0.2)"}`
                            }}
                          >
                            {label}
                          </span>
                        );
                      })
                    )}
                  </div>
                  <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                    <button
                      type="button"
                      style={{ flex: 1, height: "28px", minHeight: "28px", fontSize: "11px", padding: 0 }}
                      onClick={handleTrieReset}
                    >
                      Reset Trie
                    </button>
                    <button
                      type="button"
                      style={{ flex: 1, height: "28px", minHeight: "28px", fontSize: "11px", padding: 0, borderColor: "rgba(255, 107, 107, 0.4)", color: "var(--red)" }}
                      onClick={handleTrieClear}
                    >
                      Clear Queue
                    </button>
                  </div>
                </div>
              </section>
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

            <section style={{ borderTop: "1px solid var(--line)", paddingTop: "16px", marginTop: "16px" }}>
              <p className="eyebrow">Interactive Notes</p>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <textarea
                  value={note}
                  onChange={(e) => handleNoteChange(e.target.value)}
                  placeholder="Add your own persistent annotations / notes for this step..."
                  style={{
                    width: "100%",
                    minHeight: "72px",
                    background: "rgba(0,0,0,0.2)",
                    border: "1px solid var(--line-strong)",
                    borderRadius: "6px",
                    padding: "8px 12px",
                    color: "var(--text)",
                    fontSize: "12px",
                    lineHeight: "1.5",
                    fontFamily: "var(--font)",
                    resize: "vertical"
                  }}
                  aria-label="Step annotations"
                />
                <span style={{ fontSize: "10px", color: "var(--muted)" }}>
                  ✓ Notes are saved automatically and persist per step.
                </span>
              </div>
            </section>
          </aside>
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

function LRUVisualizer({ step }: { step: AnimationStep }) {
  const state = step.lruState;
  if (!state) return null;

  return (
    <div className="lru-stage">
      {/* HashMap visualization */}
      <div className="lru-section">
        <h3 className="lru-section-title">HashMap Index (Quick O(1) Lookups)</h3>
        <div className="lru-hashmap-grid">
          {["A", "B", "C", "D", "E", "F"].map((key) => {
            const isIndexed = key in state.hashmap;
            const val = state.hashmap[key];
            const isActive = state.activeKey === key;
            const stateClass = isActive ? "active" : isIndexed ? "filled" : "empty";
            return (
              <div key={key} className={`lru-hashmap-cell ${stateClass}`}>
                <div className="cell-key">{key}</div>
                <div className="cell-pointer">
                  {isIndexed ? (
                    <span className="pointer-link">➔ Node({key}:{val})</span>
                  ) : (
                    <span className="pointer-null">null</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* DLL visualization */}
      <div className="lru-section">
        <h3 className="lru-section-title">Doubly Linked List (Ordering by Recency)</h3>
        <div className="lru-dll-container">
          <div className="dll-endpoint head-label">
            <span>HEAD</span>
            <span className="dll-arrow">➔</span>
          </div>

          {state.list.length === 0 ? (
            <div className="dll-empty">Cache is Empty</div>
          ) : (
            state.list.map((node, index) => {
              const isLast = index === state.list.length - 1;
              const isActive = state.activeKey === node.key;
              return (
                <div key={node.key} className="dll-node-wrapper">
                  <div className={`dll-node ${node.state} ${isActive ? "active" : ""}`}>
                    <div className="dll-node-prev">prev</div>
                    <div className="dll-node-body">
                      <span className="node-key">{node.key}</span>
                      <span className="node-divider">:</span>
                      <span className="node-value">{node.value}</span>
                    </div>
                    <div className="dll-node-next">next</div>
                  </div>
                  {!isLast && (
                    <div className="dll-connection">
                      <span className="dll-arrow-double">↔</span>
                    </div>
                  )}
                </div>
              );
            })
          )}

          <div className="dll-endpoint tail-label">
            <span className="dll-arrow">➔</span>
            <span>TAIL</span>
          </div>
        </div>
      </div>

      {/* hit/miss overlay console output log */}
      {state.hitOrMiss && (
        <div className={`lru-log-badge ${state.hitOrMiss}`}>
          <span className="log-icon">
            {state.hitOrMiss === "hit" && "🟢"}
            {state.hitOrMiss === "miss" && "🟠"}
            {state.hitOrMiss === "eviction" && "🔴"}
            {state.hitOrMiss === "update" && "🔵"}
          </span>
          <span className="log-text">
            {state.hitOrMiss === "hit" && `Cache HIT for key "${state.activeKey}"! Value returned successfully. Moved to head.`}
            {state.hitOrMiss === "miss" && `Cache MISS for key "${state.activeKey}"! Key not found in HashMap.`}
            {state.hitOrMiss === "eviction" && `Evicting Least Recently Used tail node.`}
            {state.hitOrMiss === "update" && `Inserting / Promoting node "${state.activeKey}" at head.`}
          </span>
        </div>
      )}
    </div>
  );
}

function HashRingVisualizer({ step }: { step: AnimationStep }) {
  const state = step.hashRingState;
  if (!state) return null;

  const centerX = 320;
  const centerY = 180;
  const radius = 110;

  // Helper to describe SVG arc
  function describeArc(x: number, y: number, radius: number, startAngle: number, endAngle: number) {
    const startRad = ((startAngle - 90) * Math.PI) / 180;
    let endRad = ((endAngle - 90) * Math.PI) / 180;
    if (endRad < startRad) {
      endRad += 2 * Math.PI;
    }
    const startX = x + radius * Math.cos(startRad);
    const startY = y + radius * Math.sin(startRad);
    const endX = x + radius * Math.cos(endRad);
    const endY = y + radius * Math.sin(endRad);
    const diffRad = endRad - startRad;
    const largeArcFlag = diffRad <= Math.PI ? "0" : "1";
    return `M ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY}`;
  }

  return (
    <div className="hashring-stage">
      <svg className="hashring-svg" viewBox="0 0 640 360" width="100%" height="100%">
        {/* Glowing Background Ring */}
        <circle cx={centerX} cy={centerY} r={radius} className="hashring-track-glow" />
        <circle cx={centerX} cy={centerY} r={radius} className="hashring-track" />

        {/* Circular Degree Ticks (every 30 degrees) */}
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = i * 30;
          const rad = ((angle - 90) * Math.PI) / 180;
          const x1 = centerX + (radius - 6) * Math.cos(rad);
          const y1 = centerY + (radius - 6) * Math.sin(rad);
          const x2 = centerX + radius * Math.cos(rad);
          const y2 = centerY + radius * Math.sin(rad);
          return (
            <line key={angle} x1={x1} y1={y1} x2={x2} y2={y2} className="hashring-tick" />
          );
        })}

        {/* Active Angle Pointer or Pulse */}
        {state.activeAngle !== undefined && (
          (() => {
            const rad = ((state.activeAngle - 90) * Math.PI) / 180;
            const px = centerX + radius * Math.cos(rad);
            const py = centerY + radius * Math.sin(rad);
            return (
              <g>
                <circle cx={px} cy={py} r="8" className="hashring-active-pulse" />
                <line x1={centerX} y1={centerY} x2={px} y2={py} className="hashring-active-line" />
              </g>
            );
          })()
        )}

        {/* Mapped Clockwise Route Highlights */}
        {state.highlightClockwiseFrom !== undefined && state.highlightClockwiseTo !== undefined && (
          <path
            d={describeArc(centerX, centerY, radius, state.highlightClockwiseFrom, state.highlightClockwiseTo)}
            className="hashring-route-arc"
          />
        )}

        {/* Key to Server Mapping Rays */}
        {state.keys.map((k) => {
          const sNode = state.servers.find((s) => s.id === k.mappedServerId);
          if (!sNode) return null;
          const kRad = ((k.angle - 90) * Math.PI) / 180;
          const kX = centerX + radius * Math.cos(kRad);
          const kY = centerY + radius * Math.sin(kRad);
          
          const sRad = ((sNode.angle - 90) * Math.PI) / 180;
          const sX = centerX + radius * Math.cos(sRad);
          const sY = centerY + radius * Math.sin(sRad);

          return (
            <line
              key={`ray-${k.id}`}
              x1={kX}
              y1={kY}
              x2={sX}
              y2={sY}
              className={`hashring-mapping-ray ${k.active ? "active" : ""}`}
            />
          );
        })}

        {/* Draw Servers */}
        {state.servers.map((s) => {
          const rad = ((s.angle - 90) * Math.PI) / 180;
          const x = centerX + radius * Math.cos(rad);
          const y = centerY + radius * Math.sin(rad);
          return (
            <g key={s.id} className={`hashring-server-group ${s.active ? "active" : ""}`}>
              <circle cx={x} cy={y} r="14" className="hashring-server-node" />
              <text x={x} y={y + 4} textAnchor="middle" className="hashring-server-label">
                {s.label.replace("Server ", "")}
              </text>
              <text x={x} y={y - 20} textAnchor="middle" className="hashring-angle-label">
                {s.angle}°
              </text>
            </g>
          );
        })}

        {/* Draw Keys */}
        {state.keys.map((k) => {
          const rad = ((k.angle - 90) * Math.PI) / 180;
          const x = centerX + radius * Math.cos(rad);
          const y = centerY + radius * Math.sin(rad);
          return (
            <g key={k.id} className={`hashring-key-group ${k.active ? "active" : ""}`}>
              <circle cx={x} cy={y} r="8" className="hashring-key-node" />
              <text x={x} y={y + 3} textAnchor="middle" className="hashring-key-label">
                {k.label}
              </text>
              <text x={x} y={y + 18} textAnchor="middle" className="hashring-angle-label">
                {k.angle}°
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function TrieVisualizer({ step }: { step: AnimationStep }) {
  const state = step.trieState;
  if (!state) return null;

  return (
    <div className="trie-stage">
      <svg className="trie-svg" viewBox="0 0 640 360" width="100%" height="100%">
        {/* Draw Edges */}
        {state.edges.map((edge, idx) => {
          const [fromX, fromY] = edge.from.split(",").map(Number);
          const [toX, toY] = edge.to.split(",").map(Number);
          if (isNaN(fromX) || isNaN(fromY) || isNaN(toX) || isNaN(toY)) return null;

          return (
            <line
              key={`edge-${idx}`}
              x1={fromX}
              y1={fromY}
              x2={toX}
              y2={toY}
              className={`trie-edge ${edge.state}`}
            />
          );
        })}

        {/* Draw Nodes */}
        {state.nodes.map((node) => {
          return (
            <g key={node.id} className="trie-node-group">
              <circle
                cx={node.x}
                cy={node.y}
                r="16"
                className={`trie-node ${node.state} ${node.isEndOfWord ? "end-of-word" : ""}`}
              />
              <text
                x={node.x}
                y={node.y + 4}
                textAnchor="middle"
                className={`trie-node-label ${node.isEndOfWord ? "end-of-word" : ""}`}
              >
                {node.char}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Prefix Search History Panel */}
      {state.searchHistory && state.searchHistory.length > 0 && (
        <div className="traversal-output-panel">
          <span className="traversal-output-label">Search / Match Logs</span>
          <div className="traversal-output-list">
            {state.searchHistory.map((item, idx) => {
              const isFound = item.includes("Found");
              return (
                <span
                  key={`${item}-${idx}`}
                  className="traversal-output-item"
                  style={{
                    background: isFound ? "rgba(61, 232, 160, 0.08)" : "rgba(255, 107, 107, 0.08)",
                    border: `1px solid ${isFound ? "rgba(61, 232, 160, 0.25)" : "rgba(255, 107, 107, 0.25)"}`,
                    color: isFound ? "var(--green)" : "var(--red)"
                  }}
                >
                  {item}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

