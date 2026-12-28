import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Play, RotateCcw, StepForward } from 'lucide-react';
import { LabShell } from './LabShell';

interface Point {
  x: number;
  y: number;
}

const DEFAULT_POINTS: Point[] = [
  { x: 1.0, y: 2.1 },
  { x: 1.8, y: 3.1 },
  { x: 2.6, y: 3.8 },
  { x: 3.4, y: 4.5 },
  { x: 4.1, y: 5.9 },
  { x: 5.0, y: 6.4 },
  { x: 6.2, y: 7.7 },
  { x: 7.1, y: 8.1 },
  { x: 8.0, y: 9.0 },
];

export function RegressionLab({ mode }: { mode: 'linear-regression' | 'ridge-lasso' }) {
  if (mode === 'ridge-lasso') return <RidgeLassoLab />;
  return <LinearLab />;
}

function LinearLab() {
  const [points, setPoints] = useState<Point[]>(DEFAULT_POINTS);
  const [w, setW] = useState(0.45);
  const [b, setB] = useState(3.2);
  const [history, setHistory] = useState<number[]>([]);
  const [running, setRunning] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const mse = useMemo(() => {
    if (points.length === 0) return 0;
    const sum = points.reduce((acc, p) => {
      const e = w * p.x + b - p.y;
      return acc + e * e;
    }, 0);
    return sum / points.length;
  }, [points, w, b]);

  useEffect(() => {
    setHistory((prev) => [...prev.slice(-28), mse]);
  }, [mse]);

  const stepGD = () => {
    const n = points.length;
    if (n === 0) return;
    let dw = 0;
    let db = 0;
    for (const p of points) {
      const err = w * p.x + b - p.y;
      dw += (2 / n) * err * p.x;
      db += (2 / n) * err;
    }
    const lr = 0.025;
    setW((prev) => Math.max(-2, Math.min(3, +(prev - lr * dw).toFixed(3))));
    setB((prev) => Math.max(-3, Math.min(8, +(prev - lr * db).toFixed(3))));
  };

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setW((prevW) => {
        let dw = 0;
        let db = 0;
        for (const p of points) {
          const err = prevW * p.x + b - p.y;
          dw += (2 / points.length) * err * p.x;
          db += (2 / points.length) * err;
        }
        setB((prevB) => +(prevB - 0.022 * db).toFixed(3));
        return +(prevW - 0.022 * dw).toFixed(3);
      });
    }, 90);
    const stop = window.setTimeout(() => setRunning(false), 3200);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(stop);
    };
  }, [running, points, b]);

  const width = 560;
  const height = 310;
  const margin = { top: 18, right: 20, bottom: 38, left: 42 };
  const xScale = d3.scaleLinear().domain([0, 10]).range([margin.left, width - margin.right]);
  const yScale = d3.scaleLinear().domain([0, 11]).range([height - margin.bottom, margin.top]);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * width;
    const sy = ((e.clientY - rect.top) / rect.height) * height;
    const nx = xScale.invert(sx);
    const ny = yScale.invert(sy);
    if (nx >= 0.2 && nx <= 9.8 && ny >= 0.2 && ny <= 10.8) {
      setPoints((prev) => [...prev.slice(-24), { x: +nx.toFixed(2), y: +ny.toFixed(2) }]);
    }
  };

  const sparkW = 120;
  const sparkH = 28;
  const maxH = Math.max(...history, 1);
  const sparkPath = history
    .map((v, i) => {
      const px = (i / Math.max(1, history.length - 1)) * sparkW;
      const py = sparkH - (v / maxH) * (sparkH - 4) - 2;
      return `${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(' ');

  return (
    <LabShell
      title="Tap to add points — minimize the red error squares"
      kpis={[
        { label: 'MSE', value: mse.toFixed(2) },
        { label: 'ŷ', value: `${w.toFixed(2)}x + ${b.toFixed(2)}` },
      ]}
      caption="Click/tap anywhere inside the chart to drop a new point (or an outlier!) and watch how squared errors yank the line."
      controls={
        <>
          <div className="control-group">
            <label className="control-label" htmlFor="lr-w">
              <span>Slope (w)</span>
              <span className="control-value">{w.toFixed(2)}</span>
            </label>
            <input
              id="lr-w"
              type="range"
              min={-1}
              max={2.2}
              step={0.02}
              value={w}
              onChange={(e) => {
                setRunning(false);
                setW(Number(e.target.value));
              }}
            />
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="lr-b">
              <span>Intercept (b)</span>
              <span className="control-value">{b.toFixed(2)}</span>
            </label>
            <input
              id="lr-b"
              type="range"
              min={-2}
              max={7}
              step={0.05}
              value={b}
              onChange={(e) => {
                setRunning(false);
                setB(Number(e.target.value));
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setRunning((r) => !r)}>
              <Play size={15} aria-hidden="true" /> {running ? 'Pause GD' : 'Run GD'}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={stepGD}>
              <StepForward size={15} aria-hidden="true" /> Step
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setRunning(false);
                setPoints(DEFAULT_POINTS);
                setW(0.45);
                setB(3.2);
                setHistory([]);
              }}
            >
              <RotateCcw size={15} aria-hidden="true" /> Reset
            </button>
          </div>
        </>
      }
    >
      <svg
        ref={svgRef}
        className="lab-svg"
        viewBox={`0 0 ${width} ${height}`}
        onClick={handleSvgClick}
        role="img"
        aria-label="Interactive scatter plot with regression line and residual error squares"
        style={{ cursor: 'crosshair' }}
      >
        {[0, 2, 4, 6, 8, 10].map((t) => (
          <g key={`x-${t}`}>
            <line x1={xScale(t)} y1={margin.top} x2={xScale(t)} y2={height - margin.bottom} stroke="var(--border)" strokeDasharray="3 4" />
            <text x={xScale(t)} y={height - 14} textAnchor="middle" fill="var(--ink-muted)" fontSize={12}>
              {t}
            </text>
          </g>
        ))}
        {[0, 2, 4, 6, 8, 10].map((t) => (
          <g key={`y-${t}`}>
            <line x1={margin.left} y1={yScale(t)} x2={width - margin.right} y2={yScale(t)} stroke="var(--border)" strokeDasharray="3 4" />
            <text x={margin.left - 10} y={yScale(t) + 4} textAnchor="end" fill="var(--ink-muted)" fontSize={12}>
              {t}
            </text>
          </g>
        ))}

        {/* Residual Error Squares */}
        {points.map((p, i) => {
          const pred = w * p.x + b;
          const py = yScale(p.y);
          const prY = yScale(pred);
          const side = Math.abs(py - prY);
          const topY = Math.min(py, prY);
          const px = xScale(p.x);
          return (
            <g key={`sq-${i}`}>
              <rect
                x={px}
                y={topY}
                width={Math.min(side, width - margin.right - px)}
                height={side}
                fill="var(--p-seq)"
                fillOpacity={0.14}
                stroke="var(--p-seq)"
                strokeOpacity={0.45}
                strokeWidth={1}
              />
              <line x1={px} y1={py} x2={px} y2={prY} stroke="var(--p-seq)" strokeWidth={2} />
            </g>
          );
        })}

        {/* Regression Line */}
        <line
          x1={xScale(0)}
          y1={yScale(b)}
          x2={xScale(10)}
          y2={yScale(w * 10 + b)}
          stroke="var(--accent)"
          strokeWidth={3.5}
          strokeLinecap="round"
        />

        {/* Points */}
        {points.map((p, i) => (
          <circle
            key={`pt-${i}`}
            cx={xScale(p.x)}
            cy={yScale(p.y)}
            r={6.5}
            fill="var(--bg-surface)"
            stroke="var(--ink)"
            strokeWidth={2.5}
          />
        ))}

        {/* Mini Loss Curve Badge */}
        <g transform={`translate(${margin.left + 12}, ${margin.top + 8})`}>
          <rect width={sparkW + 16} height={sparkH + 22} rx={8} fill="var(--bg-surface)" stroke="var(--border)" />
          <text x={8} y={14} fontSize={10} fontWeight={700} fill="var(--ink-muted)">
            LOSS (MSE: {mse.toFixed(1)})
          </text>
          {history.length > 1 ? (
            <path d={sparkPath} transform="translate(8, 18)" fill="none" stroke="var(--accent)" strokeWidth={2} />
          ) : (
            <circle cx={14} cy={30} r={3.5} fill="var(--accent)" />
          )}
        </g>
      </svg>
    </LabShell>
  );
}

function RidgeLassoLab() {
  const [penalty, setPenalty] = useState<'ridge' | 'lasso'>('lasso');
  const [lambda, setLambda] = useState(0.55);

  // Analytic shrinkage over an illustrative OLS minimum at (w1=2.0, w2=0.95)
  const { w1, w2, w3, w4 } = useMemo(() => {
    const raw = [2.0, 0.95, 0.55, -0.35];
    if (penalty === 'ridge') {
      const factor = 1 / (1 + lambda * 1.9);
      return {
        w1: raw[0] * factor,
        w2: raw[1] * factor,
        w3: raw[2] * factor,
        w4: raw[3] * factor,
      };
    }
    const soft = (v: number) => Math.sign(v) * Math.max(0, Math.abs(v) - lambda * 1.25);
    return { w1: soft(raw[0]), w2: soft(raw[1]), w3: soft(raw[2]), w4: soft(raw[3]) };
  }, [penalty, lambda]);

  const activeCount = [w1, w2, w3, w4].filter((v) => Math.abs(v) > 0.01).length;
  const cx = 140;
  const cy = 128;
  const r = Math.max(18, 92 * (1 - lambda * 0.68));
  const scale = 34;
  const olsX = cx + 2.0 * scale;
  const olsY = cy - 0.95 * scale;
  const optX = cx + w1 * scale;
  const optY = cy - w2 * scale;

  return (
    <LabShell
      title="L2 Circle (Ridge) vs L1 Diamond (Lasso) Budget"
      kpis={[
        { label: 'Active weights', value: `${activeCount}/4` },
        { label: 'w₂', value: w2.toFixed(2) },
      ]}
      caption="Slide λ up: Ridge shrinks all weights together smoothly; Lasso hits the sharp diamond corner and snaps weak weights to exact 0."
      controls={
        <>
          <div className="segmented" role="group" aria-label="Penalty type">
            <button type="button" className="seg-btn" aria-pressed={penalty === 'ridge'} onClick={() => setPenalty('ridge')}>
              Ridge (L2 Circle)
            </button>
            <button type="button" className="seg-btn" aria-pressed={penalty === 'lasso'} onClick={() => setPenalty('lasso')}>
              Lasso (L1 Diamond)
            </button>
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="rl-lam">
              <span>Penalty strength (λ)</span>
              <span className="control-value">{lambda.toFixed(2)}</span>
            </label>
            <input id="rl-lam" type="range" min={0} max={1} step={0.02} value={lambda} onChange={(e) => setLambda(Number(e.target.value))} />
          </div>
        </>
      }
    >
      <div className="lab-dual-grid">
        <div className="lab-panel">
          <div className="lab-panel-label">Weight Space Constraint Geometry</div>
          <svg className="lab-svg" viewBox="0 0 280 250" role="img" aria-label="Constraint region intersecting loss ellipses">
            <line x1={20} y1={cy} x2={260} y2={cy} stroke="var(--border-strong)" />
            <line x1={cx} y1={18} x2={cx} y2={238} stroke="var(--border-strong)" />
            <text x={256} y={cy - 6} textAnchor="end" fontSize={11} fill="var(--ink-muted)">w₁</text>
            <text x={cx + 6} y={24} fontSize={11} fill="var(--ink-muted)">w₂</text>

            {/* MSE Loss Contours */}
            {[24, 48, 72, 98].map((rad) => (
              <ellipse
                key={rad}
                cx={olsX}
                cy={olsY}
                rx={rad * 1.15}
                ry={rad * 0.68}
                transform={`rotate(-22 ${olsX} ${olsY})`}
                fill="none"
                stroke="var(--p-unsup)"
                strokeOpacity={0.45}
                strokeDasharray="4 3"
                strokeWidth={1.5}
              />
            ))}

            {/* Budget Shape */}
            {penalty === 'ridge' ? (
              <circle cx={cx} cy={cy} r={r} fill="var(--accent)" fillOpacity={0.18} stroke="var(--accent)" strokeWidth={2.5} />
            ) : (
              <polygon
                points={`${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`}
                fill="var(--accent)"
                fillOpacity={0.18}
                stroke="var(--accent)"
                strokeWidth={2.5}
              />
            )}

            {/* OLS Unconstrained Center */}
            <circle cx={olsX} cy={olsY} r={5} fill="var(--p-unsup)" />
            <text x={olsX + 6} y={olsY - 6} fontSize={10} fontWeight={700} fill="var(--p-unsup)">OLS best</text>

            {/* Regularized Solution */}
            <circle cx={optX} cy={optY} r={6.5} fill="var(--p-seq)" stroke="var(--bg-surface)" strokeWidth={2} />
            <text x={Math.min(optX + 8, 220)} y={optY + 14} fontSize={11} fontWeight={700} fill="var(--p-seq)">
              {Math.abs(w2) < 0.01 ? 'w₂ = 0!' : `(${w1.toFixed(1)}, ${w2.toFixed(1)})`}
            </text>
          </svg>
        </div>

        <div className="lab-panel">
          <div className="lab-panel-label">Learned Weight Magnitudes</div>
          <svg className="lab-svg" viewBox="0 0 280 250" role="img" aria-label="Bar chart of shrunk model weights">
            {[
              { name: 'w₁ (Size)', val: w1 },
              { name: 'w₂ (Age)', val: w2 },
              { name: 'w₃ (Paint)', val: w3 },
              { name: 'w₄ (Noise)', val: w4 },
            ].map((item, idx) => {
              const y = 34 + idx * 52;
              const zeroX = 112;
              const barW = Math.abs(item.val) * 65;
              const isZero = Math.abs(item.val) < 0.01;
              return (
                <g key={item.name}>
                  <text x={14} y={y + 18} fontSize={12.5} fontWeight={600} fill={isZero ? 'var(--ink-muted)' : 'var(--ink)'}>
                    {item.name}
                  </text>
                  <line x1={zeroX} y1={y} x2={zeroX} y2={y + 28} stroke="var(--border-strong)" strokeWidth={1.5} />
                  {!isZero ? (
                    <rect
                      x={item.val >= 0 ? zeroX : zeroX - barW}
                      y={y + 5}
                      width={barW}
                      height={18}
                      rx={4}
                      fill={item.val >= 0 ? 'var(--accent)' : 'var(--p-unsup)'}
                    />
                  ) : (
                    <text x={zeroX + 8} y={y + 18} fontSize={11.5} fontWeight={700} fill="var(--p-seq)">
                      PRUNED → 0
                    </text>
                  )}
                  <text x={264} y={y + 18} textAnchor="end" fontSize={11.5} fontFamily="var(--font-mono)" fill="var(--ink-muted)">
                    {item.val.toFixed(2)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </LabShell>
  );
}
