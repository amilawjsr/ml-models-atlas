import { useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { LabShell } from './LabShell';

type Mode = 'logistic-regression' | 'svm' | 'knn' | 'naive-bayes';

export function ClassificationLab({ mode }: { mode: Mode }) {
  if (mode === 'logistic-regression') return <LogisticLab />;
  if (mode === 'svm') return <SvmLab />;
  if (mode === 'knn') return <KnnLab />;
  return <NaiveBayesLab />;
}

const LOG_DATA = [
  { x: -3.2, y: 0 }, { x: -2.4, y: 0 }, { x: -1.8, y: 0 }, { x: -1.1, y: 0 },
  { x: -0.5, y: 0 }, { x: 0.2, y: 0 }, { x: 0.4, y: 1 }, { x: 1.0, y: 1 },
  { x: 1.6, y: 1 }, { x: 2.2, y: 1 }, { x: 2.9, y: 1 }, { x: 3.5, y: 1 },
];

function LogisticLab() {
  const [slope, setSlope] = useState(1.6);
  const [threshold, setThreshold] = useState(0.5);
  const w = 540, h = 270, m = { t: 20, r: 22, b: 36, l: 46 };
  const xs = d3.scaleLinear().domain([-4, 4]).range([m.l, w - m.r]);
  const ys = d3.scaleLinear().domain([0, 1]).range([h - m.b, m.t]);
  const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

  const curvePath = useMemo(() => {
    const pts = d3.range(-4, 4.05, 0.1).map((x) => [xs(x), ys(sigmoid(slope * x))] as [number, number]);
    return d3.line().curve(d3.curveMonotoneX)(pts) ?? '';
  }, [slope]);

  const cutoffX = Math.log(threshold / (1 - threshold)) / slope;
  const correct = LOG_DATA.filter((d) => (sigmoid(slope * d.x) >= threshold ? 1 : 0) === d.y).length;

  return (
    <LabShell
      title="Sigmoid S-Curve & Decision Threshold"
      kpis={[
        { label: 'Accuracy', value: `${correct}/${LOG_DATA.length}` },
        { label: 'Cutoff x', value: cutoffX.toFixed(2) },
      ]}
      caption="Slide the probability cutoff τ up to demand higher certainty (fewer false alarms, more missed positives)."
      controls={
        <>
          <div className="control-group">
            <label className="control-label" htmlFor="log-slope">
              <span>Steepness (w)</span>
              <span className="control-value">{slope.toFixed(1)}</span>
            </label>
            <input id="log-slope" type="range" min={0.4} max={4} step={0.1} value={slope} onChange={(e) => setSlope(Number(e.target.value))} />
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="log-tau">
              <span>Decision Threshold (τ)</span>
              <span className="control-value">{Math.round(threshold * 100)}%</span>
            </label>
            <input id="log-tau" type="range" min={0.15} max={0.85} step={0.05} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
          </div>
        </>
      }
    >
      <svg className="lab-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Logistic sigmoid curve with threshold line">
        {/* Shaded YES zone */}
        <rect x={Math.max(m.l, Math.min(w - m.r, xs(cutoffX)))} y={m.t} width={Math.max(0, w - m.r - Math.max(m.l, xs(cutoffX)))} height={h - m.b - m.t} fill="var(--accent)" fillOpacity={0.08} />
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <g key={t}>
            <line x1={m.l} y1={ys(t)} x2={w - m.r} y2={ys(t)} stroke="var(--border)" strokeDasharray="3 4" />
            <text x={m.l - 8} y={ys(t) + 4} textAnchor="end" fontSize={11.5} fill="var(--ink-muted)">{Math.round(t * 100)}%</text>
          </g>
        ))}
        <line x1={m.l} y1={ys(threshold)} x2={w - m.r} y2={ys(threshold)} stroke="var(--p-seq)" strokeDasharray="6 4" strokeWidth={2} />
        <line x1={xs(cutoffX)} y1={m.t} x2={xs(cutoffX)} y2={h - m.b} stroke="var(--p-seq)" strokeWidth={1.8} strokeOpacity={0.6} />
        <path d={curvePath} fill="none" stroke="var(--accent)" strokeWidth={3.5} />
        {LOG_DATA.map((d, i) => {
          const pred = sigmoid(slope * d.x) >= threshold ? 1 : 0;
          const ok = pred === d.y;
          return (
            <circle
              key={i}
              cx={xs(d.x)}
              cy={ys(d.y)}
              r={7}
              fill={d.y === 1 ? 'var(--accent)' : 'var(--p-unsup)'}
              stroke={ok ? 'var(--bg-surface)' : 'var(--p-seq)'}
              strokeWidth={ok ? 2 : 3}
            />
          );
        })}
        <text x={w - m.r} y={ys(threshold) - 6} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--p-seq)">
          Threshold τ = {Math.round(threshold * 100)}%
        </text>
        <text x={xs(cutoffX)} y={h - 12} textAnchor="middle" fontSize={11} fill="var(--ink-muted)">
          Predict YES →
        </text>
      </svg>
    </LabShell>
  );
}

const SVM_RING = [
  { x: 0.0, y: 0.2, c: 1 }, { x: 0.8, y: -0.4, c: 1 }, { x: -0.7, y: 0.5, c: 1 }, { x: -0.4, y: -0.9, c: 1 }, { x: 0.6, y: 0.8, c: 1 },
  { x: 2.3, y: 0.5, c: -1 }, { x: -2.2, y: 0.6, c: -1 }, { x: 0.2, y: 2.3, c: -1 }, { x: -0.3, y: -2.2, c: -1 }, { x: 1.8, y: -1.6, c: -1 }, { x: -1.8, y: -1.5, c: -1 }, { x: 1.7, y: 1.7, c: -1 }, { x: -1.7, y: 1.7, c: -1 },
];

function SvmLab() {
  const [kernel, setKernel] = useState<'linear' | 'rbf'>('rbf');
  const [strictC, setStrictC] = useState(0.5);
  const w = 520, h = 290, cx = w / 2, cy = h / 2, scale = 48;
  const r = 1.65 - (strictC - 0.5) * 0.12;
  const marginW = 0.55 - strictC * 0.3;

  return (
    <LabShell
      title="Maximum-Margin Street & RBF Kernel Trick"
      kpis={[
        { label: 'Kernel', value: kernel === 'rbf' ? 'RBF (Radial)' : 'Linear Line' },
        { label: 'Accuracy', value: kernel === 'rbf' ? '13/13 (100%)' : '6/13 (Fails ring!)' },
      ]}
      caption="Toggle Linear vs RBF Kernel to see why curving the feature space cleanly wraps concentric circles with a wide safety margin."
      controls={
        <>
          <div className="segmented" role="group" aria-label="SVM kernel">
            <button type="button" className="seg-btn" aria-pressed={kernel === 'linear'} onClick={() => setKernel('linear')}>Linear Cut</button>
            <button type="button" className="seg-btn" aria-pressed={kernel === 'rbf'} onClick={() => setKernel('rbf')}>RBF Kernel</button>
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="svm-c">
              <span>Strictness (C)</span>
              <span className="control-value">{strictC.toFixed(2)}</span>
            </label>
            <input id="svm-c" type="range" min={0.1} max={1} step={0.05} value={strictC} onChange={(e) => setStrictC(Number(e.target.value))} />
          </div>
        </>
      }
    >
      <svg className="lab-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="SVM margin between inner and outer ring classes">
        {kernel === 'linear' ? (
          <g>
            <rect x={cx - marginW * scale} y={10} width={marginW * 2 * scale} height={h - 20} fill="var(--accent)" fillOpacity={0.12} />
            <line x1={cx - marginW * scale} y1={10} x2={cx - marginW * scale} y2={h - 10} stroke="var(--accent)" strokeDasharray="5 4" strokeWidth={1.8} />
            <line x1={cx + marginW * scale} y1={10} x2={cx + marginW * scale} y2={h - 10} stroke="var(--accent)" strokeDasharray="5 4" strokeWidth={1.8} />
            <line x1={cx} y1={10} x2={cx} y2={h - 10} stroke="var(--ink)" strokeWidth={2.8} />
          </g>
        ) : (
          <g>
            <circle cx={cx} cy={cy} r={(r + marginW) * scale} fill="none" stroke="var(--accent)" strokeDasharray="5 4" strokeWidth={1.8} />
            <circle cx={cx} cy={cy} r={(r - marginW) * scale} fill="var(--accent)" fillOpacity={0.12} stroke="var(--accent)" strokeDasharray="5 4" strokeWidth={1.8} />
            <circle cx={cx} cy={cy} r={r * scale} fill="none" stroke="var(--ink)" strokeWidth={3} />
          </g>
        )}

        {SVM_RING.map((p, i) => {
          const dist = Math.hypot(p.x, p.y);
          const isSV = kernel === 'rbf' ? Math.abs(dist - r) < 0.72 : Math.abs(p.x) < 0.65;
          return (
            <g key={i}>
              {isSV && <circle cx={cx + p.x * scale} cy={cy - p.y * scale} r={12} fill="none" stroke="var(--p-seq)" strokeWidth={2} />}
              <circle
                cx={cx + p.x * scale}
                cy={cy - p.y * scale}
                r={7}
                fill={p.c === 1 ? 'var(--accent)' : 'var(--p-unsup)'}
                stroke="var(--bg-surface)"
                strokeWidth={2}
              />
            </g>
          );
        })}
        <text x={14} y={24} fontSize={12} fontWeight={700} fill="var(--p-seq)">○ Circled = Support Vectors (edge anchors)</text>
      </svg>
    </LabShell>
  );
}

const KNN_POINTS = [
  { x: 1.5, y: 2.2, c: 0 }, { x: 2.3, y: 3.1, c: 0 }, { x: 1.8, y: 4.5, c: 0 }, { x: 3.0, y: 1.8, c: 0 }, { x: 3.4, y: 3.4, c: 0 }, { x: 4.8, y: 4.8, c: 0 }, { x: 2.4, y: 6.2, c: 0 },
  { x: 6.2, y: 2.1, c: 1 }, { x: 7.4, y: 3.2, c: 1 }, { x: 6.8, y: 5.0, c: 1 }, { x: 8.1, y: 4.4, c: 1 }, { x: 5.5, y: 6.4, c: 1 }, { x: 7.5, y: 6.7, c: 1 }, { x: 4.2, y: 5.6, c: 1 },
];

function KnnLab() {
  const [k, setK] = useState(5);
  const [query, setQuery] = useState({ x: 4.8, y: 4.1 });
  const svgRef = useRef<SVGSVGElement>(null);
  const w = 540, h = 300;
  const xs = d3.scaleLinear().domain([0, 10]).range([24, w - 24]);
  const ys = d3.scaleLinear().domain([0, 8]).range([h - 24, 24]);

  const ranked = useMemo(() => {
    return KNN_POINTS.map((p, idx) => ({ ...p, idx, d: Math.hypot(p.x - query.x, p.y - query.y) }))
      .sort((a, b) => a.d - b.d);
  }, [query]);
  const neighbors = ranked.slice(0, k);
  const radius = neighbors[neighbors.length - 1]?.d ?? 1;
  const votes1 = neighbors.filter((n) => n.c === 1).length;
  const votes0 = k - votes1;
  const winner = votes1 > votes0 ? 'Class B (Teal)' : 'Class A (Green)';

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * w;
    const sy = ((e.clientY - rect.top) / rect.height) * h;
    setQuery({
      x: Math.max(0.5, Math.min(9.5, +xs.invert(sx).toFixed(2))),
      y: Math.max(0.5, Math.min(7.5, +ys.invert(sy).toFixed(2))),
    });
  };

  return (
    <LabShell
      title="Tap anywhere to move query point & count k votes"
      kpis={[
        { label: 'Vote', value: `${votes0} Green vs ${votes1} Teal` },
        { label: 'Prediction', value: winner },
      ]}
      caption="Low k (e.g. 1) hugs every noisy dot; larger k smooths decisions by polling a wider neighborhood."
      controls={
        <div className="control-group">
          <label className="control-label" htmlFor="knn-k">
            <span>Neighbors (k)</span>
            <span className="control-value">k = {k}</span>
          </label>
          <input id="knn-k" type="range" min={1} max={11} step={2} value={k} onChange={(e) => setK(Number(e.target.value))} />
        </div>
      }
    >
      <svg
        ref={svgRef}
        className="lab-svg"
        viewBox={`0 0 ${w} ${h}`}
        onClick={handleClick}
        style={{ cursor: 'crosshair' }}
        role="img"
        aria-label="k-Nearest Neighbors interactive distance rays"
      >
        <circle
          cx={xs(query.x)}
          cy={ys(query.y)}
          r={Math.abs(xs(radius) - xs(0))}
          fill="var(--accent)"
          fillOpacity={0.1}
          stroke="var(--accent)"
          strokeDasharray="5 4"
          strokeWidth={1.8}
        />
        {neighbors.map((n) => (
          <line
            key={`ray-${n.idx}`}
            x1={xs(query.x)}
            y1={ys(query.y)}
            x2={xs(n.x)}
            y2={ys(n.y)}
            stroke={n.c === 1 ? 'var(--p-unsup)' : 'var(--p-trees)'}
            strokeWidth={2}
            strokeDasharray="4 3"
          />
        ))}
        {KNN_POINTS.map((p, i) => (
          <circle
            key={i}
            cx={xs(p.x)}
            cy={ys(p.y)}
            r={7.5}
            fill={p.c === 1 ? 'var(--p-unsup)' : 'var(--p-trees)'}
            stroke="var(--bg-surface)"
            strokeWidth={2}
          />
        ))}
        <circle cx={xs(query.x)} cy={ys(query.y)} r={9} fill="var(--p-seq)" stroke="var(--bg-surface)" strokeWidth={3} />
        <text x={xs(query.x) + 12} y={ys(query.y) + 4} fontSize={12} fontWeight={700} fill="var(--ink)">? Query</text>
      </svg>
    </LabShell>
  );
}

function NaiveBayesLab() {
  const [freeCount, setFreeCount] = useState(3);
  const [linkCount, setLinkCount] = useState(4);

  const gauss = (x: number, mu: number, sd: number) => Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
  const priorSpam = 0.35;
  const priorHam = 0.65;
  const lFreeS = gauss(freeCount, 3.6, 1.4);
  const lFreeH = gauss(freeCount, 0.5, 1.0);
  const lLinkS = gauss(linkCount, 4.5, 1.6);
  const lLinkH = gauss(linkCount, 1.2, 1.1);
  const scoreS = priorSpam * lFreeS * lLinkS;
  const scoreH = priorHam * lFreeH * lLinkH;
  const postSpam = scoreS / (scoreS + scoreH);

  const w = 520, h = 210, m = { t: 20, r: 20, b: 32, l: 24 };
  const xs = d3.scaleLinear().domain([0, 7]).range([m.l, w - m.r]);
  const ys = d3.scaleLinear().domain([0, 0.45]).range([h - m.b, m.t]);
  const spamCurve = d3.line().curve(d3.curveBasis)(d3.range(0, 7.1, 0.15).map((x) => [xs(x), ys(gauss(x, 3.6, 1.4))])) ?? '';
  const hamCurve = d3.line().curve(d3.curveBasis)(d3.range(0, 7.1, 0.15).map((x) => [xs(x), ys(gauss(x, 0.5, 1.0))])) ?? '';

  return (
    <LabShell
      title="Multiply Prior × Likelihood Clues (Spam vs Ham)"
      kpis={[
        { label: 'P(Spam)', value: `${Math.round(postSpam * 100)}%` },
        { label: 'P(Ham)', value: `${Math.round((1 - postSpam) * 100)}%` },
      ]}
      caption="Adjust the two email clues: Naive Bayes multiplies their separate bell-curve heights into a single updated posterior bar."
      controls={
        <>
          <div className="control-group">
            <label className="control-label" htmlFor="nb-free">
              <span>"FREE" occurrences</span>
              <span className="control-value">{freeCount}</span>
            </label>
            <input id="nb-free" type="range" min={0} max={6} step={0.5} value={freeCount} onChange={(e) => setFreeCount(Number(e.target.value))} />
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="nb-link">
              <span>External links</span>
              <span className="control-value">{linkCount}</span>
            </label>
            <input id="nb-link" type="range" min={0} max={7} step={0.5} value={linkCount} onChange={(e) => setLinkCount(Number(e.target.value))} />
          </div>
        </>
      }
    >
      <svg className="lab-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Overlapping Gaussian likelihood curves">
        <path d={hamCurve} fill="none" stroke="var(--p-trees)" strokeWidth={3} />
        <path d={spamCurve} fill="none" stroke="var(--p-seq)" strokeWidth={3} />
        <line x1={xs(freeCount)} y1={m.t} x2={xs(freeCount)} y2={h - m.b} stroke="var(--ink)" strokeDasharray="5 3" strokeWidth={2} />
        <circle cx={xs(freeCount)} cy={ys(lFreeS)} r={6} fill="var(--p-seq)" />
        <circle cx={xs(freeCount)} cy={ys(lFreeH)} r={6} fill="var(--p-trees)" />
        <text x={xs(0.7)} y={26} fontSize={12} fontWeight={700} fill="var(--p-trees)">Normal (Ham)</text>
        <text x={xs(4.2)} y={26} fontSize={12} fontWeight={700} fill="var(--p-seq)">Spam Bell</text>
        <text x={xs(freeCount)} y={h - 10} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--ink)">"FREE" = {freeCount}</text>
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 700 }}>
          <span style={{ color: 'var(--p-seq)' }}>Spam {Math.round(postSpam * 100)}%</span>
          <span style={{ color: 'var(--p-trees)' }}>Ham {Math.round((1 - postSpam) * 100)}%</span>
        </div>
        <div style={{ display: 'flex', height: '1.15rem', borderRadius: '999px', overflow: 'hidden', border: '1px solid var(--border)' }}>
          <div style={{ width: `${postSpam * 100}%`, background: 'var(--p-seq)', transition: 'width 0.18s ease' }} />
          <div style={{ width: `${(1 - postSpam) * 100}%`, background: 'var(--p-trees)', transition: 'width 0.18s ease' }} />
        </div>
      </div>
    </LabShell>
  );
}
