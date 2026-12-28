import { ArrowLeft, ArrowRight, CheckCircle2, Scale, XCircle } from 'lucide-react';
import { getModelsByParadigm, getNextPrevModels, MODEL_MAP, PARADIGM_MAP, PARADIGMS } from '../data';
import type { ModelSpec } from '../data/types';
import { DataFlowPipeline } from './DataFlowPipeline';
import { SimulatorRouter } from './labs/SimulatorRouter';
import { VisualMathDecoder } from './VisualMathDecoder';

const METRIC_LABELS: { key: keyof ModelSpec['metrics']; label: string }[] = [
  { key: 'dataNeed', label: 'Data Needed' },
  { key: 'interpretability', label: 'Explainability' },
  { key: 'speed', label: 'Speed' },
  { key: 'nonlinearity', label: 'Curve Power' },
  { key: 'scalability', label: 'Scale' },
];

export function ModelDeepDive({
  model,
  onNavigate,
}: {
  model: ModelSpec;
  onNavigate: (path: string) => void;
}) {
  const paradigm = PARADIGM_MAP[model.paradigm];
  const { prev, next } = getNextPrevModels(model.id);

  return (
    <div className="deep-dive-shell" data-paradigm={model.paradigm}>
      {/* Desktop Sticky Left Index Rail */}
      <aside className="index-rail" aria-label="Model index">
        {PARADIGMS.map((p) => (
          <div key={p.id} className="rail-group" data-paradigm={p.id}>
            <div className="rail-heading">{p.shortName}</div>
            <ul>
              {getModelsByParadigm(p.id).map((m) => (
                <li key={m.id}>
                  <a
                    href={`/model/${m.id}`}
                    className="rail-link"
                    aria-current={m.id === model.id ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/model/${m.id}`);
                    }}
                  >
                    <span className="chip-dot" aria-hidden="true" />
                    <span>{m.shortName}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </aside>

      {/* Main 6-Stage Visual Story */}
      <article className="deep-dive-article">
        {/* Stage 1: Identity & Analogy */}
        <header className="model-hero">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }}>Atlas</a>
            <span aria-hidden="true">/</span>
            <span style={{ color: 'var(--accent)', fontWeight: 700 }}>{paradigm.shortName}</span>
            <span aria-hidden="true">/</span>
            <span className="mono">{model.year}</span>
          </nav>

          <h1 id="page-title" tabIndex={-1}>{model.name}</h1>
          <p style={{ fontSize: 'clamp(1.08rem, 1rem + 0.35vw, 1.24rem)', color: 'var(--ink-secondary)' }}>
            {model.tagline}
          </p>

          <div className="analogy-strip">
            <span className="analogy-label">Analogy</span>
            <span>{model.analogy}</span>
          </div>

          <div className="metrics-row" aria-label="Model profile ratings out of 5">
            {METRIC_LABELS.map((item) => {
              const score = model.metrics[item.key];
              return (
                <div key={item.key} className="metric-item">
                  <span className="metric-label">{item.label}</span>
                  <div className="metric-dots" aria-label={`${score} out of 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span key={n} className={`metric-dot ${n <= score ? 'filled' : ''}`} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </header>

        {/* Stage 2: Interactive Visual Lab */}
        <section aria-labelledby="lab-heading">
          <div className="section-eyebrow">Stage 2 · Interactive Lab</div>
          <h2 id="lab-heading" style={{ marginBlockEnd: '1rem' }}>
            Play With It Live
          </h2>
          <SimulatorRouter engine={model.simEngine} />
        </section>

        {/* Stage 3: Input -> Mechanics -> Output */}
        <DataFlowPipeline pipeline={model.pipeline} />

        {/* Stage 4: Visual Math Decoder */}
        <VisualMathDecoder math={model.math} />

        {/* Stage 5: Can Solve vs Cannot Solve */}
        <section aria-labelledby="limits-heading">
          <div className="section-eyebrow">Stage 5 · Fit & Limits</div>
          <h2 id="limits-heading" style={{ marginBlockEnd: '1rem' }}>
            Where It Wins vs Where It Breaks
          </h2>

          <div className="solve-grid">
            <div className="solve-panel is-yes">
              <h3 className="solve-panel-title">
                <CheckCircle2 size={22} aria-hidden="true" /> Actually Solves
              </h3>
              <ul className="solve-list">
                {model.canSolve.map((item) => (
                  <li key={item} className="solve-item">
                    <span style={{ color: 'var(--color-ok)', fontWeight: 700 }} aria-hidden="true">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="solve-panel is-no">
              <h3 className="solve-panel-title">
                <XCircle size={22} aria-hidden="true" /> Cannot Solve / Fails At
              </h3>
              <ul className="solve-list">
                {model.cannotSolve.map((item) => (
                  <li key={item} className="solve-item">
                    <span style={{ color: 'var(--color-no)', fontWeight: 700 }} aria-hidden="true">✕</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div style={{ marginBlockStart: '1.25rem' }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--ink-muted)', marginBlockEnd: '0.5rem' }}>
              Related & Upgrade Paths:
            </div>
            <div className="related-row">
              {model.relatedIds.map((rid) => {
                const rel = MODEL_MAP[rid];
                if (!rel) return null;
                return (
                  <a
                    key={rid}
                    href={`/model/${rid}`}
                    className="btn btn-secondary btn-sm"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/model/${rid}`);
                    }}
                  >
                    {rel.shortName} <ArrowRight size={14} aria-hidden="true" />
                  </a>
                );
              })}
              <a
                href={`/compare?a=${model.id}&b=${model.relatedIds[0] ?? 'random-forest'}`}
                className="btn btn-ghost btn-sm"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/compare?a=${model.id}&b=${model.relatedIds[0] ?? 'random-forest'}`);
                }}
              >
                <Scale size={15} aria-hidden="true" /> Compare Side-by-Side
              </a>
            </div>
          </div>
        </section>

        {/* Stage 6: Prev / Next Model Pager */}
        <nav className="pager-row" aria-label="Adjacent models">
          <a
            href={`/model/${prev.id}`}
            className="pager-card"
            onClick={(e) => { e.preventDefault(); onNavigate(`/model/${prev.id}`); }}
          >
            <span className="muted" style={{ fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <ArrowLeft size={14} aria-hidden="true" /> Previous Model
            </span>
            <strong style={{ fontSize: '1.08rem' }}>{prev.name}</strong>
          </a>
          <a
            href={`/model/${next.id}`}
            className="pager-card is-next"
            onClick={(e) => { e.preventDefault(); onNavigate(`/model/${next.id}`); }}
          >
            <span className="muted" style={{ fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              Next Model <ArrowRight size={14} aria-hidden="true" />
            </span>
            <strong style={{ fontSize: '1.08rem' }}>{next.name}</strong>
          </a>
        </nav>
      </article>
    </div>
  );
}
