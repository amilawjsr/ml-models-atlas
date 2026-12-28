import { useEffect, useState } from 'react';
import katex from 'katex';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { MODEL_MAP, MODELS, PARADIGM_MAP } from '../data';
import type { ModelSpec } from '../data/types';

const PRESET_PAIRS: [string, string, string][] = [
  ['random-forest', 'gradient-boosting', 'Random Forest vs XGBoost'],
  ['transformer', 'mamba-ssm', 'Transformer vs Mamba SSM'],
  ['kmeans', 'dbscan', 'k-Means vs DBSCAN'],
  ['gan', 'diffusion', 'GAN vs Diffusion'],
];

const METRICS: { key: keyof ModelSpec['metrics']; label: string }[] = [
  { key: 'dataNeed', label: 'Data Needed' },
  { key: 'interpretability', label: 'Explainability' },
  { key: 'speed', label: 'Speed' },
  { key: 'nonlinearity', label: 'Curve Power' },
  { key: 'scalability', label: 'Scalability' },
];

export function ModelCompare({
  initialA,
  initialB,
  onNavigate,
}: {
  initialA?: string;
  initialB?: string;
  onNavigate: (path: string) => void;
}) {
  const [idA, setIdA] = useState(initialA && MODEL_MAP[initialA] ? initialA : 'random-forest');
  const [idB, setIdB] = useState(initialB && MODEL_MAP[initialB] ? initialB : 'gradient-boosting');

  useEffect(() => {
    if (initialA && MODEL_MAP[initialA]) setIdA(initialA);
    if (initialB && MODEL_MAP[initialB]) setIdB(initialB);
  }, [initialA, initialB]);

  const a = MODEL_MAP[idA] ?? MODELS[0];
  const b = MODEL_MAP[idB] ?? MODELS[1];

  const renderEq = (latex: string) => {
    try {
      return katex.renderToString(latex, { displayMode: true, throwOnError: false, strict: false });
    } catch {
      return '';
    }
  };

  return (
    <div className="container section-block">
      <div className="section-eyebrow">Side-by-Side Comparison</div>
      <h1 id="page-title" tabIndex={-1} style={{ marginBlockEnd: '0.5rem' }}>
        Compare Any Two Models
      </h1>
      <p className="muted" style={{ marginBlockEnd: '1.5rem' }}>
        See differences in data appetite, math intuition, input/output shape, and real-world limits side by side.
      </p>

      <div className="filter-strip" aria-label="Popular comparisons">
        {PRESET_PAIRS.map(([pa, pb, lbl]) => (
          <button
            key={lbl}
            type="button"
            className="filter-chip"
            aria-pressed={idA === pa && idB === pb}
            onClick={() => { setIdA(pa); setIdB(pb); }}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="compare-pickers">
        <div>
          <label htmlFor="cmp-a" style={{ display: 'block', fontWeight: 700, fontSize: '0.9rem', marginBlockEnd: '0.35rem' }}>
            Model A
          </label>
          <select id="cmp-a" className="compare-select" value={idA} onChange={(e) => setIdA(e.target.value)}>
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>{m.name} ({PARADIGM_MAP[m.paradigm].shortName})</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cmp-b" style={{ display: 'block', fontWeight: 700, fontSize: '0.9rem', marginBlockEnd: '0.35rem' }}>
            Model B
          </label>
          <select id="cmp-b" className="compare-select" value={idB} onChange={(e) => setIdB(e.target.value)}>
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>{m.name} ({PARADIGM_MAP[m.paradigm].shortName})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grouped Bar Metrics Comparison */}
      <div className="lab-shell" style={{ marginBlockEnd: '1.5rem' }}>
        <div className="lab-header">
          <span className="lab-title">Profile Trade-offs (Out of 5)</span>
          <div className="lab-kpis">
            <span className="kpi-pill" data-paradigm={a.paradigm} style={{ color: 'var(--accent)' }}>■ {a.shortName}</span>
            <span className="kpi-pill" data-paradigm={b.paradigm} style={{ color: 'var(--accent)' }}>■ {b.shortName}</span>
          </div>
        </div>
        <div className="lab-canvas-area">
          {METRICS.map((m) => (
            <div key={m.key} style={{ display: 'grid', gridTemplateColumns: '7.5rem 1fr', gap: '0.75rem', alignItems: 'center' }}>
              <span style={{ fontWeight: 650, fontSize: '0.92rem' }}>{m.label}</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <div data-paradigm={a.paradigm} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ flex: 1, height: '0.72rem', borderRadius: '4px', background: 'var(--bg-subtle)', overflow: 'hidden' }}>
                    <div style={{ width: `${a.metrics[m.key] * 20}%`, height: '100%', background: 'var(--accent)', transition: 'width 0.2s ease' }} />
                  </div>
                  <span className="mono" style={{ fontSize: '0.8rem', minInlineSize: '1.8rem' }}>{a.metrics[m.key]}/5</span>
                </div>
                <div data-paradigm={b.paradigm} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ flex: 1, height: '0.72rem', borderRadius: '4px', background: 'var(--bg-subtle)', overflow: 'hidden' }}>
                    <div style={{ width: `${b.metrics[m.key] * 20}%`, height: '100%', background: 'var(--accent)', transition: 'width 0.2s ease' }} />
                  </div>
                  <span className="mono" style={{ fontSize: '0.8rem', minInlineSize: '1.8rem' }}>{b.metrics[m.key]}/5</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two Column Detail Breakdown */}
      <div className="compare-grid">
        {[a, b].map((m) => (
          <div key={m.id} className="compare-col" data-paradigm={m.paradigm}>
            <div>
              <div className="section-eyebrow">{PARADIGM_MAP[m.paradigm].shortName} · {m.year}</div>
              <h2>{m.name}</h2>
              <p className="muted" style={{ marginBlockStart: '0.35rem', fontSize: '0.96rem' }}>{m.analogy}</p>
            </div>

            <div className="math-formula-box" dangerouslySetInnerHTML={{ __html: renderEq(m.math.latex) }} />

            <div className="pipe-example">
              <strong>In:</strong> {m.pipeline.input.concreteExample}<br />
              <strong>Out:</strong> {m.pipeline.output.concreteExample}
            </div>

            <div>
              <strong style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-ok)', marginBlockEnd: '0.4rem' }}>
                <CheckCircle2 size={18} aria-hidden="true" /> Best For
              </strong>
              <ul className="solve-list">
                {m.canSolve.map((s) => <li key={s} style={{ fontSize: '0.92rem' }}>• {s}</li>)}
              </ul>
            </div>

            <div>
              <strong style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-no)', marginBlockEnd: '0.4rem' }}>
                <XCircle size={18} aria-hidden="true" /> Avoid When
              </strong>
              <ul className="solve-list">
                {m.cannotSolve.map((s) => <li key={s} style={{ fontSize: '0.92rem' }}>• {s}</li>)}
              </ul>
            </div>

            <a
              href={`/model/${m.id}`}
              className="btn btn-primary btn-sm"
              style={{ marginBlockStart: 'auto' }}
              onClick={(e) => { e.preventDefault(); onNavigate(`/model/${m.id}`); }}
            >
              Open Interactive Lab <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
