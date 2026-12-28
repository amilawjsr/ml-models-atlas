import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Cpu, GitCommitHorizontal, PlayCircle, Scale, ShieldCheck, Sigma, XCircle } from 'lucide-react';
import { getModelsByParadigm, getNextPrevModels, MODEL_MAP, PARADIGM_MAP, PARADIGMS } from '../data';
import type { ModelSpec } from '../data/types';
import { DataFlowPipeline } from './DataFlowPipeline';
import { SimulatorRouter } from './labs/SimulatorRouter';
import { VisualMathDecoder } from './VisualMathDecoder';

type LensId = 'play' | 'flow' | 'math' | 'limits';

const LENSES: { id: LensId; label: string; icon: typeof PlayCircle }[] = [
  { id: 'play', label: 'Play', icon: PlayCircle },
  { id: 'flow', label: 'Flow', icon: GitCommitHorizontal },
  { id: 'math', label: 'Math', icon: Sigma },
  { id: 'limits', label: 'Limits', icon: ShieldCheck },
];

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
  const [lens, setLens] = useState<LensId>('play');
  const paradigm = PARADIGM_MAP[model.paradigm];
  const { prev, next } = getNextPrevModels(model.id);

  return (
    <div className="studio-shell" data-paradigm={model.paradigm}>
      {/* Desktop Left Model Rail */}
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
                      setLens('play');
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

      {/* Focused Above-the-Fold 4-Lens Studio */}
      <div className="studio-main">
        <header className="studio-header">
          <div className="studio-crumb">
            <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }}>Atlas</a>
            <span aria-hidden="true">/</span>
            <span className="studio-paradigm-pill">{paradigm.shortName}</span>
            <span className="mono" style={{ fontSize: '0.82rem' }}>{model.year}</span>
          </div>
          <h1 id="page-title" className="studio-h1" tabIndex={-1}>{model.name}</h1>
          <p className="studio-hook">{model.tagline}</p>
        </header>

        {/* 4-Lens Studio Switcher */}
        <div className="lens-tabs" role="tablist" aria-label="Model exploration mode">
          {LENSES.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                className="lens-tab"
                aria-selected={lens === item.id}
                onClick={() => setLens(item.id)}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Lens Panel — IMMEDIATELY Above the Fold! */}
        {lens === 'play' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <SimulatorRouter engine={model.simEngine} />
            <div className="analogy-strip">
              <span className="analogy-label">Analogy</span>
              <span>{model.analogy}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setLens('flow')}>
                <Cpu size={15} aria-hidden="true" /> See Data Flow →
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setLens('math')}>
                <Sigma size={15} aria-hidden="true" /> Decode Equation →
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setLens('limits')}>
                <ShieldCheck size={15} aria-hidden="true" /> When It Fails →
              </button>
            </div>
          </div>
        )}

        {lens === 'flow' && <DataFlowPipeline pipeline={model.pipeline} />}

        {lens === 'math' && <VisualMathDecoder math={model.math} />}

        {lens === 'limits' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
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

            <div className="solve-grid">
              <div className="solve-panel is-yes">
                <h2 className="solve-panel-title">
                  <CheckCircle2 size={22} aria-hidden="true" /> Actually Solves
                </h2>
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
                <h2 className="solve-panel-title">
                  <XCircle size={22} aria-hidden="true" /> Fails At / Avoid When
                </h2>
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

            <div className="related-row">
              {model.relatedIds.map((rid) => {
                const rel = MODEL_MAP[rid];
                if (!rel) return null;
                return (
                  <a
                    key={rid}
                    href={`/model/${rid}`}
                    className="btn btn-secondary btn-sm"
                    onClick={(e) => { e.preventDefault(); setLens('play'); onNavigate(`/model/${rid}`); }}
                  >
                    {rel.shortName} <ArrowRight size={14} aria-hidden="true" />
                  </a>
                );
              })}
              <a
                href={`/compare?a=${model.id}&b=${model.relatedIds[0] ?? 'random-forest'}`}
                className="btn btn-accent btn-sm"
                onClick={(e) => { e.preventDefault(); onNavigate(`/compare?a=${model.id}&b=${model.relatedIds[0] ?? 'random-forest'}`); }}
              >
                <Scale size={15} aria-hidden="true" /> Compare Side-by-Side
              </a>
            </div>
          </div>
        )}

        {/* Prev / Next Footer */}
        <nav className="pager-row" aria-label="Adjacent models">
          <a
            href={`/model/${prev.id}`}
            className="pager-card"
            onClick={(e) => { e.preventDefault(); setLens('play'); onNavigate(`/model/${prev.id}`); }}
          >
            <span className="muted" style={{ fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <ArrowLeft size={14} aria-hidden="true" /> Prev
            </span>
            <strong style={{ fontSize: '1.05rem' }}>{prev.shortName}</strong>
          </a>
          <a
            href={`/model/${next.id}`}
            className="pager-card is-next"
            onClick={(e) => { e.preventDefault(); setLens('play'); onNavigate(`/model/${next.id}`); }}
          >
            <span className="muted" style={{ fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              Next <ArrowRight size={14} aria-hidden="true" />
            </span>
            <strong style={{ fontSize: '1.05rem' }}>{next.shortName}</strong>
          </a>
        </nav>
      </div>
    </div>
  );
}
