import { useState } from 'react';
import { LabShell } from './LabShell';

export function SequenceGraphLab({ mode }: { mode: 'rnn-lstm' | 'gnn' }) {
  if (mode === 'gnn') return <GnnLab />;
  return <LstmLab />;
}

const LSTM_STEPS = [
  { word: 'The', f: 0.9, i: 0.1, o: 0.3, mem: 0.05 },
  { word: 'film', f: 0.95, i: 0.2, o: 0.4, mem: 0.1 },
  { word: 'was', f: 0.9, i: 0.1, o: 0.3, mem: 0.12 },
  { word: 'not', f: 0.85, i: 0.92, o: 0.7, mem: -0.65 },
  { word: 'boring', f: 0.88, i: 0.86, o: 0.95, mem: 0.78 },
  { word: 'at', f: 0.92, i: 0.15, o: 0.8, mem: 0.76 },
  { word: 'all', f: 0.96, i: 0.4, o: 0.92, mem: 0.86 },
];

function LstmLab() {
  const [t, setT] = useState(4);
  const cur = LSTM_STEPS[t];

  return (
    <LabShell
      title="Token-by-Token Memory Highway & Gate Valves"
      kpis={[
        { label: 'Token', value: `"${cur.word}"` },
        { label: 'Sentiment', value: cur.mem > 0.2 ? 'POSITIVE +' : cur.mem < -0.2 ? 'NEGATED −' : 'Neutral' },
      ]}
      caption="Tap each word in order to watch the Input Gate spike on 'not' and flip 'boring' into strong POSITIVE memory."
      controls={
        <div className="token-strip" role="group" aria-label="Sentence tokens">
          {LSTM_STEPS.map((s, idx) => (
            <button key={s.word} type="button" className="token-pill" aria-pressed={t === idx} onClick={() => setT(idx)}>
              {s.word}
            </button>
          ))}
        </div>
      }
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 10rem), 1fr))', gap: '0.85rem' }}>
        {[
          { label: 'Forget Gate (fₜ)', val: cur.f, color: 'var(--p-seq)' },
          { label: 'Input Gate (iₜ)', val: cur.i, color: 'var(--p-trees)' },
          { label: 'Output Gate (oₜ)', val: cur.o, color: 'var(--p-deep)' },
        ].map((g) => (
          <div key={g.label} className="lab-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', fontWeight: 700, marginBlockEnd: '0.45rem' }}>
              <span>{g.label}</span>
              <span style={{ color: g.color }}>{Math.round(g.val * 100)}%</span>
            </div>
            <div style={{ height: '0.85rem', borderRadius: '999px', background: 'var(--bg-subtle)', overflow: 'hidden' }}>
              <div style={{ width: `${g.val * 100}%`, height: '100%', background: g.color, transition: 'width 0.2s ease' }} />
            </div>
          </div>
        ))}
      </div>
      <div className="lab-panel">
        <div className="lab-panel-label">Cell State Memory Highway (cₜ) — {-1} to {+1}</div>
        <div style={{ position: 'relative', height: '1.25rem', borderRadius: '999px', background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}>
          <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: '2px', background: 'var(--border-strong)' }} />
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: `${(cur.mem + 1) * 50}%`,
              transform: 'translate(-50%, -50%)',
              width: '1.5rem',
              height: '1.5rem',
              borderRadius: '50%',
              background: cur.mem >= 0 ? 'var(--p-trees)' : 'var(--p-seq)',
              border: '3px solid var(--bg-surface)',
              transition: 'left 0.22s ease',
            }}
          />
        </div>
      </div>
    </LabShell>
  );
}

const GNN_NODES = [
  { id: 0, x: 90, y: 120, val: 0.2, lbl: 'A' },
  { id: 1, x: 180, y: 60, val: 0.9, lbl: 'B' },
  { id: 2, x: 180, y: 180, val: 0.7, lbl: 'C' },
  { id: 3, x: 290, y: 120, val: 0.3, lbl: 'Target' },
  { id: 4, x: 400, y: 60, val: 0.95, lbl: 'E' },
  { id: 5, x: 400, y: 180, val: 0.85, lbl: 'F' },
  { id: 6, x: 490, y: 120, val: 0.1, lbl: 'G' },
];
const GNN_EDGES: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6]];

function GnnLab() {
  const [hops, setHops] = useState(1);

  const visible = (id: number) => {
    if (hops === 0) return id === 3;
    if (hops === 1) return [1, 2, 3, 4, 5].includes(id);
    return true;
  };
  const score = hops === 0 ? '0.30 (Self only)' : hops === 1 ? '0.74 (1-hop neighbors)' : '0.57 (2-hop full graph)';

  return (
    <LabShell
      title="Message Passing — Watch Context Travel Hop by Hop"
      kpis={[
        { label: 'Layers / Hops', value: `${hops}` },
        { label: 'Target Score', value: score },
      ]}
      caption="Each GNN layer collects messages from direct edges — at Hop 2, the Target node indirectly sees distant nodes A & G."
      controls={
        <div className="segmented" role="group" aria-label="Message passing hops">
          {[0, 1, 2].map((h) => (
            <button key={h} type="button" className="seg-btn" aria-pressed={hops === h} onClick={() => setHops(h)}>
              Hop {h}
            </button>
          ))}
        </div>
      }
    >
      <svg className="lab-svg" viewBox="0 0 560 230" role="img" aria-label="Graph Neural Network message passing hops">
        {GNN_EDGES.map(([u, v], i) => {
          const nu = GNN_NODES[u];
          const nv = GNN_NODES[v];
          const active = visible(u) && visible(v);
          return (
            <line
              key={i}
              x1={nu.x}
              y1={nu.y}
              x2={nv.x}
              y2={nv.y}
              stroke={active ? 'var(--accent)' : 'var(--border)'}
              strokeWidth={active ? 3 : 1.5}
              strokeDasharray={active && hops > 0 ? '6 4' : undefined}
            />
          );
        })}
        {GNN_NODES.map((n) => {
          const on = visible(n.id);
          const isTarget = n.id === 3;
          return (
            <g key={n.id}>
              <circle
                cx={n.x}
                cy={n.y}
                r={isTarget ? 28 : 22}
                fill={on ? (isTarget ? 'var(--accent)' : 'var(--accent-soft)') : 'var(--bg-subtle)'}
                stroke={isTarget ? 'var(--ink)' : on ? 'var(--accent)' : 'var(--border)'}
                strokeWidth={isTarget ? 3 : 2}
              />
              <text x={n.x} y={n.y - 2} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={isTarget ? 'var(--bg-canvas)' : 'var(--ink)'}>
                {n.lbl}
              </text>
              <text x={n.x} y={n.y + 12} textAnchor="middle" fontSize={10} fontFamily="var(--font-mono)" fill={isTarget ? 'var(--bg-canvas)' : 'var(--ink-muted)'}>
                {n.val.toFixed(2)}
              </text>
            </g>
          );
        })}
      </svg>
    </LabShell>
  );
}
