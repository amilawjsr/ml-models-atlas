import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { LabShell } from './LabShell';

export function SequenceGraphLab({ mode }: { mode: 'rnn-lstm' | 'gnn' }) {
  return mode === 'gnn' ? <GnnLab /> : <LstmLab />;
}

const LSTM_STEPS = [
  { word: 'The', f: 0.9, i: 0.1, o: 0.3, mem: 0.05 },
  { word: 'film', f: 0.95, i: 0.2, o: 0.4, mem: 0.1 },
  { word: 'was', f: 0.9, i: 0.1, o: 0.3, mem: 0.12 },
  { word: 'not', f: 0.85, i: 0.95, o: 0.72, mem: -0.68 },
  { word: 'boring', f: 0.88, i: 0.9, o: 0.96, mem: 0.8 },
  { word: 'at', f: 0.92, i: 0.15, o: 0.8, mem: 0.78 },
  { word: 'all', f: 0.96, i: 0.42, o: 0.94, mem: 0.88 },
];

function LstmLab() {
  const [t, setT] = useState(3);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setT((p) => (p + 1) % LSTM_STEPS.length), 850);
    return () => window.clearInterval(id);
  }, [playing]);

  const cur = LSTM_STEPS[t];

  return (
    <LabShell
      title="Token-by-Token Memory Highway"
      kpis={[
        { label: 'Word', value: `"${cur.word}"` },
        { label: 'State', value: cur.mem > 0.2 ? 'POSITIVE +' : cur.mem < -0.2 ? 'NEGATED −' : 'Neutral' },
      ]}
      caption="Press Auto-Read or tap any word to watch the Input Gate spike on 'not' and flip 'boring' positive."
      controls={
        <>
          <button type="button" className="btn btn-accent btn-sm" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />} {playing ? 'Pause' : 'Auto-Read'}
          </button>
          <div className="token-strip" role="group" aria-label="Sentence words">
            {LSTM_STEPS.map((s, idx) => (
              <button key={s.word} type="button" className="token-pill" aria-pressed={t === idx} onClick={() => { setPlaying(false); setT(idx); }}>
                {s.word}
              </button>
            ))}
          </div>
        </>
      }
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 10rem), 1fr))', gap: '0.75rem' }}>
        {[
          { label: 'Forget Gate', val: cur.f, color: '#E11D48' },
          { label: 'Input Gate', val: cur.i, color: '#059669' },
          { label: 'Output Gate', val: cur.o, color: '#0284C7' },
        ].map((g) => (
          <div key={g.label} className="lab-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem', fontWeight: 700, marginBlockEnd: '0.45rem' }}>
              <span>{g.label}</span>
              <span className="mono" style={{ color: g.color }}>{Math.round(g.val * 100)}%</span>
            </div>
            <div style={{ height: '1rem', borderRadius: '999px', background: 'var(--bg-subtle)', overflow: 'hidden' }}>
              <div style={{ width: `${g.val * 100}%`, height: '100%', background: g.color, transition: 'width 0.22s ease' }} />
            </div>
          </div>
        ))}
      </div>
      <div className="lab-panel">
        <div className="lab-panel-label">Cell Memory Highway (−1 Negative ↔ +1 Positive)</div>
        <div style={{ position: 'relative', height: '1.5rem', borderRadius: '999px', background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}>
          <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: '2px', background: 'var(--border-strong)' }} />
          <div style={{ position: 'absolute', top: '50%', left: `${(cur.mem + 1) * 50}%`, transform: 'translate(-50%, -50%)', width: '1.75rem', height: '1.75rem', borderRadius: '50%', background: cur.mem >= 0 ? '#059669' : '#E11D48', border: '3px solid var(--bg-surface)', boxShadow: '0 2px 8px rgba(0,0,0,0.2)', transition: 'left 0.25s ease' }} />
        </div>
      </div>
    </LabShell>
  );
}

const GNN_NODES = [
  { id: 0, x: 56, y: 105, val: 0.2, lbl: 'A' },
  { id: 1, x: 132, y: 48, val: 0.9, lbl: 'B' },
  { id: 2, x: 132, y: 162, val: 0.7, lbl: 'C' },
  { id: 3, x: 220, y: 105, val: 0.3, lbl: 'YOU' },
  { id: 4, x: 308, y: 48, val: 0.95, lbl: 'E' },
  { id: 5, x: 308, y: 162, val: 0.85, lbl: 'F' },
  { id: 6, x: 384, y: 105, val: 0.1, lbl: 'G' },
];
const GNN_EDGES: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6]];

function GnnLab() {
  const [hops, setHops] = useState(1);
  const vis = (id: number) => (hops === 0 ? id === 3 : hops === 1 ? [1, 2, 3, 4, 5].includes(id) : true);

  return (
    <LabShell
      title="Message Passing — Grow Context Hop by Hop"
      kpis={[
        { label: 'Layers', value: `${hops} Hop${hops === 1 ? '' : 's'}` },
        { label: 'Node Score', value: hops === 0 ? '0.30' : hops === 1 ? '0.74' : '0.57' },
      ]}
      caption="Tap Hop 0 → 1 → 2 to watch information travel along edges into the center node."
      controls={
        <div className="segmented" role="group" aria-label="Message passing hops">
          {[0, 1, 2].map((h) => (
            <button key={h} type="button" className="seg-btn" aria-pressed={hops === h} onClick={() => setHops(h)}>Hop {h}</button>
          ))}
        </div>
      }
    >
      <svg className="lab-svg" viewBox="0 0 440 210" style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }} role="img" aria-label="GNN hop-by-hop message passing">
        {GNN_EDGES.map(([u, v], i) => {
          const nu = GNN_NODES[u], nv = GNN_NODES[v];
          const on = vis(u) && vis(v);
          return <line key={i} x1={nu.x} y1={nu.y} x2={nv.x} y2={nv.y} stroke={on ? 'var(--accent)' : 'var(--border)'} strokeWidth={on ? 3.5 : 2} strokeDasharray={on && hops > 0 ? '6 4' : undefined} />;
        })}
        {GNN_NODES.map((n) => {
          const on = vis(n.id), target = n.id === 3;
          return (
            <g key={n.id}>
              <circle cx={n.x} cy={n.y} r={target ? 26 : 21} fill={on ? (target ? 'var(--accent)' : 'var(--accent-soft)') : 'var(--bg-subtle)'} stroke={target ? 'var(--ink)' : on ? 'var(--accent)' : 'var(--border)'} strokeWidth={target ? 3 : 2} />
              <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize={12.5} fontWeight={800} fill={target ? '#FFFFFF' : 'var(--ink)'}>{n.lbl}</text>
            </g>
          );
        })}
      </svg>
    </LabShell>
  );
}
