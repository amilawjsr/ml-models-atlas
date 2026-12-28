import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { PipelineSpec } from '../data/types';

export function DataFlowPipeline({ pipeline }: { pipeline: PipelineSpec }) {
  const nodes = [
    {
      kicker: 'Input',
      title: pipeline.input.label,
      detail: pipeline.input.concreteExample,
      badge: pipeline.input.shape,
      tokens: pipeline.input.visualTokens,
    },
    ...pipeline.mechanics.map((m) => ({
      kicker: `Step ${m.step}`,
      title: m.title,
      detail: m.action,
      badge: m.visualHint,
      tokens: [] as string[],
    })),
    {
      kicker: 'Output',
      title: pipeline.output.label,
      detail: pipeline.output.concreteExample,
      badge: pipeline.output.meaning,
      tokens: [] as string[],
    },
  ];

  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % nodes.length), 1500);
    return () => window.clearInterval(id);
  }, [playing, nodes.length]);

  return (
    <div className="flow-stage" aria-label="Animated input to output data flow">
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
        <div>
          <div className="section-eyebrow">Live Data Pipeline</div>
          <h2>Watch Data Transform Step by Step</h2>
        </div>
        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <button type="button" className="btn btn-accent btn-sm" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            {playing ? 'Pause' : 'Play Flow'}
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setActive(0); setPlaying(true); }}>
            <RotateCcw size={15} aria-hidden="true" /> Replay
          </button>
        </div>
      </div>

      {/* Progress Track */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${nodes.length}, 1fr)`, gap: '0.4rem' }} aria-hidden="true">
        {nodes.map((_, i) => (
          <div
            key={i}
            style={{
              height: '0.38rem',
              borderRadius: '999px',
              background: i <= active ? 'var(--accent)' : 'var(--bg-subtle)',
              transition: 'background-color 0.25s ease',
            }}
          />
        ))}
      </div>

      <div className="flow-track">
        {nodes.map((node, i) => (
          <button
            key={node.kicker}
            type="button"
            className={`flow-node ${i === active ? 'is-active' : i < active ? 'is-done' : ''}`}
            onClick={() => { setPlaying(false); setActive(i); }}
          >
            <span className="flow-node-kicker">{node.kicker}</span>
            <strong style={{ fontSize: '1.02rem', color: 'var(--ink)' }}>{node.title}</strong>
            <span style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', lineHeight: 1.4 }}>{node.detail}</span>
            <span className="mono" style={{ marginBlockStart: 'auto', fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent)' }}>
              {node.badge}
            </span>
            {node.tokens.length > 0 && (
              <div className="pipe-tokens">
                {node.tokens.map((tok) => (
                  <span key={tok} className="pipe-token">{tok}</span>
                ))}
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
