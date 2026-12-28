import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Play, RotateCcw, Sparkles, StepForward } from 'lucide-react';
import { LabShell } from './LabShell';

interface Point { x: number; y: number; }

const DEFAULT_POINTS: Point[] = [
  { x: 1.0, y: 2.0 }, { x: 2.0, y: 3.1 }, { x: 3.0, y: 3.9 }, { x: 4.1, y: 5.4 },
  { x: 5.2, y: 6.2 }, { x: 6.4, y: 7.4 }, { x: 7.6, y: 8.3 }, { x: 8.6, y: 9.2 },
];

export function RegressionLab({ mode }: { mode: 'linear-regression' | 'ridge-lasso' }) {
  return mode === 'ridge-lasso' ? <RidgeLassoLab /> : <LinearLab />;
}

function LinearLab() {
  const [points, setPoints] = useState<Point[]>(DEFAULT_POINTS);
  const [w, setW] = useState(0.35);
  const [b, setB] = useState(3.6);
  const [running, setRunning] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const mse = useMemo(() => {
    if (!points.length) return 0;
    return points.reduce((acc, p) => acc + (w * p.x + b - p.y) ** 2, 0) / points.length;
  }, [points, w, b]);

  const snapBest = () => {
    setRunning(false);
    const mx = d3.mean(points, (p) => p.x) ?? 0;
    const my = d3.mean(points, (p) => p.y) ?? 0;
    const num = d3.sum(points, (p) => (p.x - mx) * (p.y - my));
    const den = d3.sum(points, (p) => (p.x - mx) ** 2) || 1;
    const bw = Math.max(-1, Math.min(2.2, num / den));
    const bb = Math.max(-2, Math.min(7, my - bw * mx));
    setW(+bw.toFixed(2));
    setB(+bb.toFixed(2));
  };

  const stepGD = () => {
    const n = points.length;
    let dw = 0, db = 0;
    for (const p of points) {
      const err = w * p.x + b - p.y;
      dw += (2 / n) * err * p.x;
      db += (2 / n) * err;
    }
    setW((prev) => Math.max(-1, Math.min(2.2, +(prev - 0.025 * dw).toFixed(3))));
    setB((prev) => Math.max(-2, Math.min(7, +(prev - 0.025 * db).toFixed(3))));
  };

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(stepGD, 80);
    const stop = window.setTimeout(() => setRunning(false), 3000);
    return () => { window.clearInterval(id); window.clearTimeout(stop); };
  }, [running, points, w, b]);

  const width = 420, height = 260, m = { t: 16, r: 16, b: 28, l: 30 };
  const xs = d3.scaleLinear().domain([0, 10]).range([m.l, width - m.r]);
  const ys = d3.scaleLinear().domain([0, 11]).range([height - m.b, m.t]);

  const handleTap = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * width;
    const sy = ((e.clientY - rect.top) / rect.height) * height;
    const nx = xs.invert(sx), ny = ys.invert(sy);
    if (nx >= 0.2 && nx <= 9.8 && ny >= 0.2 && ny <= 10.8) {
      setPoints((prev) => [...prev.slice(-22), { x: +nx.toFixed(2), y: +ny.toFixed(2) }]);
    }
  };

  return (
    <LabShell
      title="Tap to drop points — shrink the coral error squares"
      kpis={[
        { label: 'MSE', value: mse.toFixed(2) },
        { label: 'Line', value: `${w.toFixed(2)}x + ${b.toFixed(2)}` },
      ]}
      caption="Click anywhere to add points or tap 'Drop Outlier' to see how one extreme point yanks the whole line."
      controls={
        <>
          <div className="control-group">
            <label className="control-label" htmlFor="lr-w">
              <span>Slope (w)</span>
              <span className="control-value">{w.toFixed(2)}</span>
            </label>
            <input id="lr-w" type="range" min={-1} max={2.2} step={0.02} value={w} onChange={(e) => { setRunning(false); setW(Number(e.target.value)); }} />
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="lr-b">
              <span>Intercept (b)</span>
              <span className="control-value">{b.toFixed(2)}</span>
            </label>
            <input id="lr-b" type="range" min={-2} max={7} step={0.05} value={b} onChange={(e) => { setRunning(false); setB(Number(e.target.value)); }} />
          </div>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-accent btn-sm" onClick={() => setRunning((r) => !r)}>
              <Play size={15} aria-hidden="true" /> {running ? 'Pause' : 'Fit Live'}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={snapBest}>
              <Sparkles size={15} aria-hidden="true" /> Best Fit
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPoints((p) => [...p, { x: 8.8, y: 1.4 }])}>
              + Outlier
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={stepGD}>
              <StepForward size={15} aria-hidden="true" /> Step
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setRunning(false); setPoints(DEFAULT_POINTS); setW(0.35); setB(3.6); }}>
              <RotateCcw size={15} aria-hidden="true" /> Reset
            </button>
          </div>
        </>
      }
    >
      <svg ref={svgRef} className="lab-svg" viewBox={`0 0 ${width} ${height}`} onClick={handleTap} style={{ cursor: 'crosshair', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }} role="img" aria-label="Interactive scatter plot with regression line and residual error squares">
        {[2, 4, 6, 8].map((t) => (
          <g key={`x-${t}`}>
            <line x1={xs(t)} y1={m.t} x2={xs(t)} y2={height - m.b} stroke="var(--border)" strokeDasharray="3 4" />
            <text x={xs(t)} y={height - 8} textAnchor="middle" fill="var(--ink-muted)" fontSize={13} fontWeight={600}>{t}</text>
          </g>
        ))}
        {[2, 4, 6, 8, 10].map((t) => (
          <g key={`y-${t}`}>
            <line x1={m.l} y1={ys(t)} x2={width - m.r} y2={ys(t)} stroke="var(--border)" strokeDasharray="3 4" />
            <text x={m.l - 8} y={ys(t) + 4} textAnchor="end" fill="var(--ink-muted)" fontSize={13} fontWeight={600}>{t}</text>
          </g>
        ))}
        {points.map((p, i) => {
          const py = ys(p.y);
          const prY = ys(w * p.x + b);
          const side = Math.abs(py - prY);
          const px = xs(p.x);
          return (
            <g key={i}>
              <rect x={px} y={Math.min(py, prY)} width={Math.min(side, width - m.r - px)} height={side} fill="#E11D48" fillOpacity={0.14} stroke="#E11D48" strokeOpacity={0.45} />
              <line x1={px} y1={py} x2={px} y2={prY} stroke="#E11D48" strokeWidth={2.5} />
            </g>
          );
        })}
        <line x1={xs(0)} y1={ys(b)} x2={xs(10)} y2={ys(w * 10 + b)} stroke="var(--accent)" strokeWidth={4} strokeLinecap="round" />
        {points.map((p, i) => (
          <circle key={`pt-${i}`} cx={xs(p.x)} cy={ys(p.y)} r={7} fill="var(--bg-surface)" stroke="var(--ink)" strokeWidth={3} />
        ))}
      </svg>
    </LabShell>
  );
}

function RidgeLassoLab() {
  const [penalty, setPenalty] = useState<'ridge' | 'lasso'>('lasso');
  const [lambda, setLambda] = useState(0.55);

  const weights = useMemo(() => {
    const raw = [
      { name: 'Floor Area (w₁)', v: 2.0 },
      { name: 'Age (w₂)', v: 0.95 },
      { name: 'Paint Color (w₃)', v: 0.55 },
      { name: 'Door Number (w₄)', v: -0.35 },
    ];
    return raw.map((item) => {
      const val = penalty === 'ridge'
        ? item.v / (1 + lambda * 1.9)
        : Math.sign(item.v) * Math.max(0, Math.abs(item.v) - lambda * 1.25);
      return { name: item.name, val };
    });
  }, [penalty, lambda]);

  const w1 = weights[0].val, w2 = weights[1].val;
  const active = weights.filter((x) => Math.abs(x.val) > 0.01).length;
  const cx = 150, cy = 126, r = Math.max(20, 88 * (1 - lambda * 0.65)), sc = 36;
  const olsX = cx + 2.0 * sc, olsY = cy - 0.95 * sc;

  return (
    <LabShell
      title="L2 Circle (Ridge) vs L1 Diamond (Lasso)"
      kpis={[
        { label: 'Active Features', value: `${active} / 4` },
        { label: 'w₂', value: Math.abs(w2) < 0.01 ? '0 (PRUNED)' : w2.toFixed(2) },
      ]}
      caption="Slide λ up: Ridge shrinks gently inside a circle; Lasso slams into the sharp diamond corner and zeroes noisy weights."
      controls={
        <>
          <div className="segmented" role="group" aria-label="Penalty type">
            <button type="button" className="seg-btn" aria-pressed={penalty === 'ridge'} onClick={() => setPenalty('ridge')}>Ridge (L2 ○)</button>
            <button type="button" className="seg-btn" aria-pressed={penalty === 'lasso'} onClick={() => setPenalty('lasso')}>Lasso (L1 ◇)</button>
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="rl-lam">
              <span>Penalty (λ)</span>
              <span className="control-value">{lambda.toFixed(2)}</span>
            </label>
            <input id="rl-lam" type="range" min={0} max={1} step={0.02} value={lambda} onChange={(e) => setLambda(Number(e.target.value))} />
          </div>
        </>
      }
    >
      <div className="lab-dual-grid">
        <div className="lab-panel">
          <div className="lab-panel-label">Weight Budget Geometry</div>
          <svg className="lab-svg" viewBox="0 0 300 246" role="img" aria-label="Constraint region intersecting loss ellipses">
            <line x1={20} y1={cy} x2={280} y2={cy} stroke="var(--border-strong)" strokeWidth={1.5} />
            <line x1={cx} y1={16} x2={cx} y2={232} stroke="var(--border-strong)" strokeWidth={1.5} />
            {[26, 52, 78, 104].map((rad) => (
              <ellipse key={rad} cx={olsX} cy={olsY} rx={rad * 1.1} ry={rad * 0.65} transform={`rotate(-22 ${olsX} ${olsY})`} fill="none" stroke="var(--p-unsup)" strokeOpacity={0.4} strokeDasharray="4 4" strokeWidth={2} />
            ))}
            {penalty === 'ridge' ? (
              <circle cx={cx} cy={cy} r={r} fill="var(--accent)" fillOpacity={0.18} stroke="var(--accent)" strokeWidth={3} />
            ) : (
              <polygon points={`${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`} fill="var(--accent)" fillOpacity={0.18} stroke="var(--accent)" strokeWidth={3} />
            )}
            <circle cx={olsX} cy={olsY} r={6} fill="var(--p-unsup)" />
            <circle cx={cx + w1 * sc} cy={cy - w2 * sc} r={8.5} fill="#E11D48" stroke="var(--bg-surface)" strokeWidth={3} />
          </svg>
        </div>
        <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', justifyContent: 'center' }}>
          <div className="lab-panel-label">Weight Shrinkage Bars</div>
          {weights.map((item) => {
            const zero = Math.abs(item.val) < 0.01;
            const pct = Math.min(100, (Math.abs(item.val) / 2.0) * 100);
            return (
              <div key={item.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem', fontWeight: 650, marginBlockEnd: '0.25rem' }}>
                  <span style={{ color: zero ? 'var(--ink-muted)' : 'var(--ink)' }}>{item.name}</span>
                  <span className="mono" style={{ color: zero ? 'var(--p-seq)' : 'var(--accent)' }}>
                    {zero ? '0.00 (Dropped)' : item.val.toFixed(2)}
                  </span>
                </div>
                <div style={{ height: '0.8rem', borderRadius: '999px', background: 'var(--bg-subtle)', overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: item.val >= 0 ? 'var(--accent)' : 'var(--p-unsup)', transition: 'width 0.16s ease' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </LabShell>
  );
}
