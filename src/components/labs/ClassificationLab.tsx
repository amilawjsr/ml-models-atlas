import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { prepCanvas, useCanvasSize } from '../../hooks/useCanvasSize';
import { LabShell } from './LabShell';

type Mode = 'logistic-regression' | 'svm' | 'knn' | 'naive-bayes';

export function ClassificationLab({ mode }: { mode: Mode }) {
  if (mode === 'logistic-regression') return <LogisticLab />;
  if (mode === 'svm') return <SvmLab />;
  if (mode === 'knn') return <KnnLab />;
  return <NaiveBayesLab />;
}

const LOG_DATA = [
  { x: -3.2, y: 0 }, { x: -2.4, y: 0 }, { x: -1.7, y: 0 }, { x: -1.0, y: 0 },
  { x: -0.3, y: 0 }, { x: 0.3, y: 0 }, { x: 0.5, y: 1 }, { x: 1.1, y: 1 },
  { x: 1.7, y: 1 }, { x: 2.3, y: 1 }, { x: 3.0, y: 1 }, { x: 3.6, y: 1 },
];

function LogisticLab() {
  const [slope, setSlope] = useState(1.7);
  const [threshold, setThreshold] = useState(0.5);
  const w = 420, h = 230, m = { t: 18, r: 18, b: 30, l: 44 };
  const xs = d3.scaleLinear().domain([-4, 4]).range([m.l, w - m.r]);
  const ys = d3.scaleLinear().domain([0, 1]).range([h - m.b, m.t]);
  const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
  const curve = useMemo(() => d3.line().curve(d3.curveMonotoneX)(d3.range(-4, 4.05, 0.1).map((x) => [xs(x), ys(sigmoid(slope * x))])) ?? '', [slope]);
  const cutoffX = Math.log(threshold / (1 - threshold)) / slope;
  const correct = LOG_DATA.filter((d) => (sigmoid(slope * d.x) >= threshold ? 1 : 0) === d.y).length;

  return (
    <LabShell
      title="Sigmoid S-Curve & Probability Cutoff"
      kpis={[
        { label: 'Correct', value: `${correct}/${LOG_DATA.length}` },
        { label: 'Cutoff τ', value: `${Math.round(threshold * 100)}%` },
      ]}
      caption="Slide τ up to demand higher certainty before flagging YES."
      controls={
        <>
          <div className="control-group">
            <label className="control-label" htmlFor="log-s"><span>Steepness (w)</span><span className="control-value">{slope.toFixed(1)}</span></label>
            <input id="log-s" type="range" min={0.4} max={4} step={0.1} value={slope} onChange={(e) => setSlope(Number(e.target.value))} />
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="log-t"><span>Threshold (τ)</span><span className="control-value">{Math.round(threshold * 100)}%</span></label>
            <input id="log-t" type="range" min={0.15} max={0.85} step={0.05} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
          </div>
        </>
      }
    >
      <svg className="lab-svg" viewBox={`0 0 ${w} ${h}`} style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }} role="img" aria-label="Logistic regression sigmoid curve">
        <rect x={Math.max(m.l, Math.min(w - m.r, xs(cutoffX)))} y={m.t} width={Math.max(0, w - m.r - Math.max(m.l, xs(cutoffX)))} height={h - m.b - m.t} fill="var(--accent)" fillOpacity={0.12} />
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={m.l} y1={ys(t)} x2={w - m.r} y2={ys(t)} stroke="var(--border)" strokeDasharray="4 4" />
            <text x={m.l - 8} y={ys(t) + 4} textAnchor="end" fontSize={13} fontWeight={600} fill="var(--ink-muted)">{Math.round(t * 100)}%</text>
          </g>
        ))}
        <line x1={m.l} y1={ys(threshold)} x2={w - m.r} y2={ys(threshold)} stroke="#E11D48" strokeDasharray="6 4" strokeWidth={2.5} />
        <path d={curve} fill="none" stroke="var(--accent)" strokeWidth={4.5} strokeLinecap="round" />
        {LOG_DATA.map((d, i) => {
          const ok = (sigmoid(slope * d.x) >= threshold ? 1 : 0) === d.y;
          return <circle key={i} cx={xs(d.x)} cy={ys(d.y)} r={7.5} fill={d.y ? 'var(--accent)' : 'var(--p-unsup)'} stroke={ok ? 'var(--bg-surface)' : '#E11D48'} strokeWidth={ok ? 2.5 : 3.5} />;
        })}
      </svg>
    </LabShell>
  );
}

const SVM_RING = [
  { x: 0.0, y: 0.15, c: 1 }, { x: 0.72, y: -0.35, c: 1 }, { x: -0.65, y: 0.45, c: 1 }, { x: -0.35, y: -0.78, c: 1 }, { x: 0.55, y: 0.72, c: 1 },
  { x: 2.0, y: 0.4, c: -1 }, { x: -2.0, y: 0.5, c: -1 }, { x: 0.15, y: 1.9, c: -1 }, { x: -0.25, y: -1.85, c: -1 }, { x: 1.6, y: -1.35, c: -1 }, { x: -1.6, y: -1.3, c: -1 }, { x: 1.5, y: 1.4, c: -1 }, { x: -1.5, y: 1.4, c: -1 },
];

function SvmLab() {
  const [kernel, setKernel] = useState<'linear' | 'rbf'>('rbf');
  const [strictC, setStrictC] = useState(0.5);
  const [wrapRef, size] = useCanvasSize();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepCanvas(canvas, size);
    if (!ctx) return;
    const { width: w, height: h } = size;
    const cx = w / 2, cy = h / 2, sc = Math.min(w, h) * 0.22;
    const step = 6;
    const rCutoff = 1.42 - (strictC - 0.5) * 0.12;

    for (let px = 0; px < w; px += step) {
      for (let py = 0; py < h; py += step) {
        const x = (px - cx) / sc;
        const y = (cy - py) / sc;
        const val = kernel === 'rbf' ? rCutoff - Math.hypot(x, y) : -x * 0.9;
        const p = 1 / (1 + Math.exp(-val * 3.5));
        ctx.fillStyle = `rgba(${Math.round(p * 37 + (1 - p) * 8)},${Math.round(p * 99 + (1 - p) * 145)},${Math.round(p * 235 + (1 - p) * 178)}, 0.22)`;
        ctx.fillRect(px, py, step, step);
      }
    }

    // Margin street
    const mW = (0.48 - strictC * 0.28) * sc;
    ctx.strokeStyle = '#2563EB';
    ctx.lineWidth = 2.5;
    if (kernel === 'rbf') {
      ctx.beginPath(); ctx.arc(cx, cy, rCutoff * sc, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([6, 5]); ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(cx, cy, rCutoff * sc + mW, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, Math.max(8, rCutoff * sc - mW), 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, h); ctx.stroke();
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(cx - mW, 0); ctx.lineTo(cx - mW, h); ctx.moveTo(cx + mW, 0); ctx.lineTo(cx + mW, h); ctx.stroke();
      ctx.setLineDash([]);
    }

    // Points + support vector rings
    SVM_RING.forEach((p) => {
      const sx = cx + p.x * sc, sy = cy - p.y * sc;
      const isSV = kernel === 'rbf' ? Math.abs(Math.hypot(p.x, p.y) - rCutoff) < 0.72 : Math.abs(p.x) < 0.68;
      if (isSV) {
        ctx.beginPath(); ctx.arc(sx, sy, 13, 0, Math.PI * 2);
        ctx.strokeStyle = '#E11D48'; ctx.lineWidth = 2.5; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(sx, sy, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = p.c === 1 ? '#2563EB' : '#0891B2';
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5; ctx.fill(); ctx.stroke();
    });
  }, [kernel, strictC, size]);

  return (
    <LabShell
      title="Retina Max-Margin Street & RBF Kernel Field"
      kpis={[
        { label: 'Accuracy', value: kernel === 'rbf' ? '13/13 (100%)' : '6/13 (Fails!)' },
        { label: 'Anchors', value: 'Coral Rings' },
      ]}
      caption="A straight line fails concentric rings — RBF kernel bends the field into a radial safety street."
      controls={
        <>
          <div className="segmented" role="group" aria-label="SVM kernel">
            <button type="button" className="seg-btn" aria-pressed={kernel === 'linear'} onClick={() => setKernel('linear')}>Break with Linear</button>
            <button type="button" className="seg-btn" aria-pressed={kernel === 'rbf'} onClick={() => setKernel('rbf')}>Solve with RBF</button>
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="svm-c"><span>Strictness (C)</span><span className="control-value">{strictC.toFixed(2)}</span></label>
            <input id="svm-c" type="range" min={0.1} max={1} step={0.05} value={strictC} onChange={(e) => setStrictC(Number(e.target.value))} />
          </div>
        </>
      }
    >
      <div ref={wrapRef} className="lab-canvas-frame">
        <canvas ref={canvasRef} aria-label="SVM decision margin and RBF radial kernel heatmap" />
      </div>
    </LabShell>
  );
}

const KNN_POINTS = [
  { x: 0.16, y: 0.28, c: 0 }, { x: 0.24, y: 0.42, c: 0 }, { x: 0.18, y: 0.62, c: 0 }, { x: 0.34, y: 0.24, c: 0 }, { x: 0.38, y: 0.46, c: 0 }, { x: 0.49, y: 0.60, c: 0 }, { x: 0.25, y: 0.78, c: 0 },
  { x: 0.64, y: 0.26, c: 1 }, { x: 0.76, y: 0.42, c: 1 }, { x: 0.70, y: 0.64, c: 1 }, { x: 0.84, y: 0.56, c: 1 }, { x: 0.58, y: 0.79, c: 1 }, { x: 0.79, y: 0.82, c: 1 }, { x: 0.44, y: 0.70, c: 1 },
];

function KnnLab() {
  const [k, setK] = useState(5);
  const [query, setQuery] = useState({ x: 0.48, y: 0.52 });
  const [wrapRef, size] = useCanvasSize();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const ranked = useMemo(() => KNN_POINTS.map((p, i) => ({ ...p, i, d: Math.hypot(p.x - query.x, p.y - query.y) })).sort((a, b) => a.d - b.d), [query]);
  const neighbors = ranked.slice(0, k);
  const votes1 = neighbors.filter((n) => n.c === 1).length;
  const votes0 = k - votes1;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepCanvas(canvas, size);
    if (!ctx) return;
    const { width: w, height: h } = size;
    const step = 8;

    for (let px = 0; px < w; px += step) {
      for (let py = 0; py < h; py += step) {
        const qx = px / w, qy = py / h;
        const dists = KNN_POINTS.map((p) => ({ d: (p.x - qx) ** 2 + (p.y - qy) ** 2, c: p.c })).sort((a, b) => a.d - b.d).slice(0, k);
        const share = dists.filter((d) => d.c === 1).length / k;
        ctx.fillStyle = share >= 0.5 ? `rgba(8, 145, 178, ${0.12 + share * 0.2})` : `rgba(5, 150, 105, ${0.12 + (1 - share) * 0.2})`;
        ctx.fillRect(px, py, step, step);
      }
    }

    const qx = query.x * w, qy = query.y * h;
    const rad = neighbors[neighbors.length - 1].d * Math.max(w, h) * 0.72;
    ctx.beginPath(); ctx.arc(qx, qy, rad, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(225,29,72,0.5)'; ctx.setLineDash([5, 4]); ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);

    neighbors.forEach((n) => {
      ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(n.x * w, n.y * h);
      ctx.strokeStyle = n.c === 1 ? '#0891B2' : '#059669'; ctx.lineWidth = 2.5; ctx.stroke();
    });

    KNN_POINTS.forEach((p) => {
      ctx.beginPath(); ctx.arc(p.x * w, p.y * h, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = p.c === 1 ? '#0891B2' : '#059669';
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5; ctx.fill(); ctx.stroke();
    });

    ctx.beginPath(); ctx.arc(qx, qy, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#E11D48'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.fill(); ctx.stroke();
  }, [k, query, neighbors, size]);

  return (
    <LabShell
      title="Tap anywhere to move Query & repaint live k-NN field"
      kpis={[
        { label: 'Votes', value: `${votes0} Green · ${votes1} Cyan` },
        { label: 'Winner', value: votes1 > votes0 ? 'Cyan' : 'Green' },
      ]}
      caption="Slide k from 1 (noisy jagged islands) to 11 (smooth wide consensus)."
      controls={
        <div className="control-group">
          <label className="control-label" htmlFor="knn-k"><span>Neighbors (k)</span><span className="control-value">k = {k}</span></label>
          <input id="knn-k" type="range" min={1} max={11} step={2} value={k} onChange={(e) => setK(Number(e.target.value))} />
        </div>
      }
    >
      <div ref={wrapRef} className="lab-canvas-frame">
        <canvas
          ref={canvasRef}
          style={{ cursor: 'crosshair' }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setQuery({ x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height });
          }}
          aria-label="Live k-Nearest Neighbors pixel decision boundary"
        />
      </div>
    </LabShell>
  );
}

function NaiveBayesLab() {
  const [freeCount, setFreeCount] = useState(3);
  const [linkCount, setLinkCount] = useState(4);
  const gauss = (x: number, mu: number, sd: number) => Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
  const lFS = gauss(freeCount, 3.6, 1.4), lFH = gauss(freeCount, 0.5, 1.0);
  const lLS = gauss(linkCount, 4.5, 1.6), lLH = gauss(linkCount, 1.2, 1.1);
  const postSpam = (0.35 * lFS * lLS) / (0.35 * lFS * lLS + 0.65 * lFH * lLH);
  const w = 420, h = 190, m = { t: 16, r: 16, b: 28, l: 16 };
  const xs = d3.scaleLinear().domain([0, 7]).range([m.l, w - m.r]);
  const ys = d3.scaleLinear().domain([0, 0.44]).range([h - m.b, m.t]);
  const area = (mu: number, sd: number) => d3.area<number>().x((x) => xs(x)).y0(h - m.b).y1((x) => ys(gauss(x, mu, sd))).curve(d3.curveBasis)(d3.range(0, 7.1, 0.15)) ?? '';

  return (
    <LabShell
      title="Multiply Overlapping Clue Bell Curves"
      kpis={[
        { label: 'P(Spam)', value: `${Math.round(postSpam * 100)}%` },
        { label: 'P(Ham)', value: `${Math.round((1 - postSpam) * 100)}%` },
      ]}
      caption="Slide both email clues to watch the posterior probability bar flip instantly."
      controls={
        <>
          <div className="control-group">
            <label className="control-label" htmlFor="nb-f"><span>"FREE" count</span><span className="control-value">{freeCount}</span></label>
            <input id="nb-f" type="range" min={0} max={6} step={0.5} value={freeCount} onChange={(e) => setFreeCount(Number(e.target.value))} />
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="nb-l"><span>Links count</span><span className="control-value">{linkCount}</span></label>
            <input id="nb-l" type="range" min={0} max={7} step={0.5} value={linkCount} onChange={(e) => setLinkCount(Number(e.target.value))} />
          </div>
        </>
      }
    >
      <svg className="lab-svg" viewBox={`0 0 ${w} ${h}`} style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }} role="img" aria-label="Naive Bayes Gaussian likelihood bells">
        <path d={area(0.5, 1.0)} fill="#059669" fillOpacity={0.2} stroke="#059669" strokeWidth={3} />
        <path d={area(3.6, 1.4)} fill="#E11D48" fillOpacity={0.2} stroke="#E11D48" strokeWidth={3} />
        <line x1={xs(freeCount)} y1={m.t} x2={xs(freeCount)} y2={h - m.b} stroke="var(--ink)" strokeDasharray="5 4" strokeWidth={2.5} />
        <circle cx={xs(freeCount)} cy={ys(lFS)} r={6.5} fill="#E11D48" stroke="#FFFFFF" strokeWidth={2} />
        <circle cx={xs(freeCount)} cy={ys(lFH)} r={6.5} fill="#059669" stroke="#FFFFFF" strokeWidth={2} />
      </svg>
      <div style={{ display: 'flex', height: '1.4rem', borderRadius: '999px', overflow: 'hidden', border: '1px solid var(--border)' }}>
        <div style={{ width: `${postSpam * 100}%`, background: '#E11D48', transition: 'width 0.18s ease' }} />
        <div style={{ width: `${(1 - postSpam) * 100}%`, background: '#059669', transition: 'width 0.18s ease' }} />
      </div>
    </LabShell>
  );
}
