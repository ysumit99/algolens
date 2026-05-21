import Link from "next/link";
import { topicGroups } from "@/lib/lessons";

export default function Home() {
  return (
    <main className="landing">
      <div className="landing-grid-bg" aria-hidden="true" />

      <header className="landing-hero">
        <div className="landing-badge">
          <span className="landing-badge-dot" />
          AlgoLens
        </div>
        <h1 className="landing-title">
          Watch algorithms{" "}
          <span className="gradient-text">come alive</span>
        </h1>
        <p className="landing-subtitle">
          Interactive step-by-step visualizations for sorting, searching, trees,
          and system design. Master complex engineering concepts by watching them
          move.
        </p>
        <div className="landing-actions">
          <Link href="/sorting/quick-sort" className="cta-primary">
            Start Learning
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
          <Link href="/searching/binary-search" className="cta-secondary">
            Try Binary Search
          </Link>
        </div>
      </header>

      <section className="landing-modules">
        <h2 className="landing-section-title">Explore Modules</h2>
        <div className="card-grid">
          {topicGroups.map((group) => (
            <div key={group.label} className="algo-card">
              <div className="algo-card-head">
                <h3>{group.label}</h3>
                <span
                  className={`algo-card-status algo-card-status--${group.status.toLowerCase()}`}
                >
                  {group.status}
                </span>
              </div>
              <ul className="algo-card-list">
                {group.items.map((item) => (
                  <li key={item.slug}>
                    {item.href === "#" ? (
                      <span className="algo-card-item disabled">
                        {item.label}
                      </span>
                    ) : (
                      <Link href={item.href} className="algo-card-item">
                        {item.label}
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <footer className="landing-footer">
        <p>Built for learners who think visually.</p>
      </footer>
    </main>
  );
}
