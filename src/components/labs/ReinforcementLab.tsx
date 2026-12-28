import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { LabShell } from './LabShell';

export function ReinforcementLab({ mode }: { mode: 'dqn' | 'ppo' }) {
  if (mode === 'ppo') return <PpoLab />;
  return <GridworldLab />;
}

const WALLS = new Set(['1,1', '1,3', '3,1']);
const GOAL = '4,4';
const PIT = '2,3';
const DIRS: [number, number, string][] = [
  [-1, 0, '↑'], [1, 0, '↓'], [0, -1, '←'], [0, 1, '→'],
];

function keyOf(r: number, c: number) { return `${r},${c}`; }

function GridworldLab() {
  const [q, setQ] = useState<Record<string, number[]>>({});
  const [episodes, setEpisodes] = useState(0);
  const [gamma, setGamma] = useState(0.9);

  const getVals = (tbl: Record<string, number[]>, k: string) => tbl[k] ?? [0, 0, 0, 0];

  const trainEpisodes = (count: number) => {
    const tbl: Record<string, number[]> = structuredClone(q);
    for (let ep = 0; ep < count; ep++) {
      let r = 0, c = 0;
      for (let step = 0; step < 36; step++) {
        const k = keyOf(r, c);
        if (k === GOAL || k === PIT) break;
        const vals = getVals(tbl, k);
        let a = 0;
        if (Math.random() < 0.25) {
          a = Math.floor(Math.random() * 4);
        } else {
          const maxV = Math.max(...vals);
          a = vals.indexOf(maxV);
        }
        const nr = Math.max(0, Math.min(4, r + DIRS[a][0]));
        const nc = Math.max(0, Math.min(4, c + DIRS[a][1]));
        const nk = WALLS.has(keyOf(nr, nc)) ? k : keyOf(nr, nc);
        const reward = nk === GOAL ? 10 : nk === PIT ? -10 : -0.15;
        const nextMax = nk === GOAL || nk === PIT ? 0 : Math.max(...getVals(tbl, nk));
        const nextArr = [...vals];
        nextArr[a] = nextArr[a] + 0.35 * (reward + gamma * nextMax - nextArr[a]);
        tbl[k] = nextArr;
        const [tr, tc] = nk.split(',').map(Number);
        r = tr; c = tc;
      }
    }
    setQ(tbl);
    setEpisodes((e) => e + count);
  };

  return (
    <LabShell
      title="Playable 5×5 Q-Learning Gridworld"
      kpis={[
        { label: 'Episodes Trained', value: `${episodes}` },
        { label: 'Discount (γ)', value: gamma.toFixed(2) },
      ]}
      caption="Tap 'Train 30 Episodes' repeatedly to watch reward (+10) ripple backward into optimal green arrows."
      controls={
        <>
          <div className="control-group">
            <label className="control-label" htmlFor="dqn-gam">
              <span>Future Patience (γ)</span>
              <span className="control-value">{gamma.toFixed(2)}</span>
            </label>
            <input id="dqn-gam" type="range" min={0.4} max={0.99} step={0.05} value={gamma} onChange={(e) => setGamma(Number(e.target.value))} />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => trainEpisodes(30)}>
              Train 30 Episodes
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setQ({}); setEpisodes(0); }}>
              <RotateCcw size={15} aria-hidden="true" /> Reset
            </button>
          </div>
        </>
      }
    >
      <div className="gridworld" role="img" aria-label="5 by 5 reinforcement learning gridworld showing learned policy arrows">
        {[0, 1, 2, 3, 4].map((r) =>
          [0, 1, 2, 3, 4].map((c) => {
            const k = keyOf(r, c);
            const isWall = WALLS.has(k);
            const isGoal = k === GOAL;
            const isPit = k === PIT;
            const vals = getVals(q, k);
            const maxV = Math.max(...vals);
            const bestIdx = vals.indexOf(maxV);
            const bg = isWall
              ? 'var(--ink-secondary)'
              : isGoal
                ? 'var(--p-trees)'
                : isPit
                  ? 'var(--p-seq)'
                  : maxV > 0.1
                    ? `color-mix(in oklab, var(--accent) ${Math.min(75, maxV * 8)}%, var(--bg-surface))`
                    : 'var(--bg-surface)';
            return (
              <div key={k} className="gw-cell" style={{ background: bg, color: isWall || isGoal || isPit ? '#FFFFFF' : 'var(--ink)' }}>
                {isWall ? '■' : isGoal ? '+10' : isPit ? '−10' : (
                  <>
                    <span style={{ fontSize: '1.1rem', lineHeight: 1 }}>{Math.abs(maxV) > 0.01 ? DIRS[bestIdx][2] : '·'}</span>
                    <span style={{ fontSize: '0.68rem', opacity: 0.78 }}>{maxV.toFixed(1)}</span>
                  </>
                )}
              </div>
            );
          }),
        )}
      </div>
    </LabShell>
  );
}

function PpoLab() {
  const [advantage, setAdvantage] = useState<'good' | 'bad'>('good');
  const [ratio, setRatio] = useState(1.38);
  const eps = 0.2;
  const A = advantage === 'good' ? 1.5 : -1.2;
  const unclipped = ratio * A;
  const clippedRatio = Math.max(1 - eps, Math.min(1 + eps, ratio));
  const ppoScore = Math.min(unclipped, clippedRatio * A);

  const w = 520, h = 220, m = { t: 24, r: 24, b: 36, l: 48 };
  const xs = (r: number) => m.l + ((r - 0.5) / 1.3) * (w - m.l - m.r);
  const ys = (v: number) => h - m.b - ((v + 2.5) / 5.5) * (h - m.t - m.b);
  const linePts = [0.5, 0.8, 1.2, 1.8].map((r) => {
    const cr = Math.max(0.8, Math.min(1.2, r));
    return `${xs(r)},${ys(Math.min(r * A, cr * A))}`;
  }).join(' ');

  return (
    <LabShell
      title="PPO Clipped Trust Corridor [0.8, 1.2]"
      kpis={[
        { label: 'Policy Ratio r(θ)', value: ratio.toFixed(2) },
        { label: 'PPO Objective', value: ppoScore.toFixed(2) },
      ]}
      caption="Outside the shaded safe corridor [1−ε, 1+ε], the objective curve goes flat — stopping one wild gradient from wrecking the model."
      controls={
        <>
          <div className="segmented" role="group" aria-label="Advantage sign">
            <button type="button" className="seg-btn" aria-pressed={advantage === 'good'} onClick={() => setAdvantage('good')}>Good Move (Â = +1.5)</button>
            <button type="button" className="seg-btn" aria-pressed={advantage === 'bad'} onClick={() => setAdvantage('bad')}>Bad Move (Â = −1.2)</button>
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="ppo-r">
              <span>Policy Ratio r(θ)</span>
              <span className="control-value">{ratio.toFixed(2)}</span>
            </label>
            <input id="ppo-r" type="range" min={0.55} max={1.75} step={0.02} value={ratio} onChange={(e) => setRatio(Number(e.target.value))} />
          </div>
        </>
      }
    >
      <svg className="lab-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="PPO clipped surrogate objective graph">
        <rect x={xs(0.8)} y={m.t} width={xs(1.2) - xs(0.8)} height={h - m.t - m.b} fill="var(--accent)" fillOpacity={0.14} />
        <line x1={m.l} y1={ys(0)} x2={w - m.r} y2={ys(0)} stroke="var(--border-strong)" />
        <polyline points={linePts} fill="none" stroke="var(--accent)" strokeWidth={3.5} strokeLinejoin="round" />
        <circle cx={xs(ratio)} cy={ys(ppoScore)} r={8} fill="var(--p-seq)" stroke="var(--bg-surface)" strokeWidth={2.5} />
        <text x={xs(1.0)} y={m.t - 6} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent)">Safe Trust Region [0.8, 1.2]</text>
        <text x={xs(0.8)} y={h - 14} textAnchor="middle" fontSize={11} fill="var(--ink-muted)">0.8</text>
        <text x={xs(1.0)} y={h - 14} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink)">1.0</text>
        <text x={xs(1.2)} y={h - 14} textAnchor="middle" fontSize={11} fill="var(--ink-muted)">1.2</text>
      </svg>
    </LabShell>
  );
}
