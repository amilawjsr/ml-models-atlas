import { ArrowRight } from 'lucide-react';
import type { PipelineSpec } from '../data/types';

export function DataFlowPipeline({ pipeline }: { pipeline: PipelineSpec }) {
  return (
    <section aria-labelledby="pipeline-heading">
      <div className="section-eyebrow">Stage 3 · Data Flow</div>
      <h2 id="pipeline-heading" style={{ marginBlockEnd: '1rem' }}>
        From Input → Mechanics → Literal Output
      </h2>

      <div className="pipeline-flow">
        <div className="pipe-stage">
          <div className="pipe-stage-label">1. Input Side</div>
          <h3>{pipeline.input.label}</h3>
          <div className="pipe-example">{pipeline.input.concreteExample}</div>
          <div className="pipe-tokens">
            <span className="pipe-token" style={{ fontWeight: 700, color: 'var(--accent)' }}>
              {pipeline.input.shape}
            </span>
            {pipeline.input.visualTokens.map((tok) => (
              <span key={tok} className="pipe-token">
                {tok}
              </span>
            ))}
          </div>
        </div>

        <div className="pipe-stage is-mechanics">
          <div className="pipe-stage-label">2. Core Mechanics</div>
          <ol className="pipe-steps">
            {pipeline.mechanics.map((m) => (
              <li key={m.step} className="pipe-step">
                <span className="pipe-step-num" aria-hidden="true">{m.step}</span>
                <div>
                  <strong style={{ display: 'block', fontSize: '0.98rem' }}>{m.title}</strong>
                  <span style={{ display: 'block', fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>{m.action}</span>
                  <span className="mono" style={{ display: 'inline-block', marginBlockStart: '0.2rem', fontSize: '0.78rem', fontWeight: 600, color: 'var(--accent)' }}>
                    {m.visualHint}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="pipe-stage">
          <div className="pipe-stage-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <ArrowRight size={14} aria-hidden="true" /> 3. Output Side
          </div>
          <h3>{pipeline.output.label}</h3>
          <div className="pipe-example" style={{ fontWeight: 650 }}>
            {pipeline.output.concreteExample}
          </div>
          <p style={{ fontSize: '0.94rem', color: 'var(--ink-secondary)' }}>{pipeline.output.meaning}</p>
        </div>
      </div>
    </section>
  );
}
