import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { RotateCcw } from 'lucide-react';
import { prepCanvas, useCanvasSize } from '../../hooks/useCanvasSize';
import { LabShell } from './LabShell';

type Mode = 'kmeans' | 'dbscan' | 'gmm';

export function ClusteringLab({ mode }: { mode: Mode }) {
  if (mode === 'dbscan') return <DbscanLab />;
  if (mode === 'gmm') return <GmmLab />;
  return <KmeansLab />;
}

const COLS = ['#0891B2', '#2563EB', '#059669', '#E11D48', '#D97706'];
const BLOBS = [
  { x: 1.8, y: 2.2 }, { x: 2.3, y: 2.8 }, { x: 1.9, y: 1.6 }, { x: 2.8, y: 2.0 },
  { x: 5.0, y: 6.2 }, { x: 5.6, y: 6.8 }, { x: 4.5, y: 6.6 }, { x: 5.2, y: 5.4 },
  { x: 7.9, y: 2.5 }, { x: 8.5, y: 3.1 }, { x: 7.5, y: 3.3 }, { x: 8.1, y: 1.9 },
];
const MOONS = [
  ...d3.range(0, 10).map((i) => { const a = (i / 9) * Math.PI; return { x: 3.5 + Math.cos(a) * 2.1, y: 3.6 + Math.sin(a) * 1.9 }; }),
  ...d3.range(0, 10).map((i) => { const a = Math.PI + (i / 9) * Math.PI; return { x: 5.6 + Math.cos(a) * 2.1, y: 4.5 + Math.sin(a) * 1.9 }; }),
];

function KmeansLab() {
  const [shape, setShape] = useState<'blobs' | 'moons'>('blobs');
  const [k, setK] = useState(3);
  const [centroids, setCentroids] = useState([
    { x: 2.5, y: 5.0 }, { x: 5.0, y: 2.2 }, { x: 7.5, y: 5.5 }, { x: 2.0, y: 2.0 }, { x: 8.0, y: 2.0 },
  ]);
  const pts = shape === 'blobs' ? BLOBS : MOONS;
  const active = centroids.slice(0, shape === 'moons' ? 2 : k);

  const assigned = useMemo(() => pts.map((p) => {
    let best = 0, bd = Infinity;
    active.forEach((c, i) => { const d = Math.hypot(p.x - c.x, p.y - c.y); if (d < bd) { bd = d; best = i; } });
    return { ...p, cluster: best, dist: bd };
  }), [pts, active]);

  const move = () => {
    setCentroids((prev) => prev.map((c, idx) => {
      if (idx >= active.length) return c;
      const m = assigned.filter((a) => a.cluster === idx);
      return m.length ? { x: d3.mean(m, (x) => x.x) ?? c.x, y: d3.mean(m, (x) => x.y) ?? c.y } : c;
    }));
  };

  const w = 420, h = 250;
  const xs = d3.scaleLinear().domain([0, 10]).range([14, w - 14]);
  const ys = d3.scaleLinear().domain([0, 8]).range([h - 14, 14]);
  const voronoi = d3.Delaunay.from(active.map((c) => [xs(c.x), ys(c.y)])).voronoi([14, 14, w - 14, h - 14]);

  return (
    <LabShell
      title="Voronoi Assign → Move Centroids"
      kpis={[
        { label: 'K', value: `${active.length}` },
        { label: 'Inertia', value: assigned.reduce((a, b) => a + b.dist ** 2, 0).toFixed(1) },
      ]}
      caption={shape === 'moons' ? 'Watch k-Means fail on curved moons — straight Voronoi walls slice right through both islands!' : 'Tap Move Centroids until each diamond locks onto its cloud center.'}
      controls={
        <>
          <div className="segmented" role="group" aria-label="Dataset shape">
            <button type="button" className="seg-btn" aria-pressed={shape === 'blobs'} onClick={() => setShape('blobs')}>Round Blobs</button>
            <button type="button" className="seg-btn" aria-pressed={shape === 'moons'} onClick={() => { setShape('moons'); setCentroids([{ x: 3, y: 4 }, { x: 6.5, y: 4 }, { x: 5, y: 5 }, { x: 2, y: 2 }, { x: 8, y: 2 }]); }}>Moons (Break It!)</button>
          </div>
          {shape === 'blobs' && (
            <div className="control-group">
              <label className="control-label" htmlFor="km-k"><span>Clusters (K)</span><span className="control-value">{k}</span></label>
              <input id="km-k" type="range" min={2} max={5} step={1} value={k} onChange={(e) => setK(Number(e.target.value))} />
            </div>
          )}
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <button type="button" className="btn btn-accent btn-sm" onClick={move}>Move Centroids →</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCentroids([{ x: 2.5, y: 5.0 }, { x: 5.0, y: 2.2 }, { x: 7.5, y: 5.5 }, { x: 2.0, y: 2.0 }, { x: 8.0, y: 2.0 }])}>
              <RotateCcw size={15} aria-hidden="true" />
            </button>
          </div>
        </>
      }
    >
      <svg className="lab-svg" viewBox={`0 0 ${w} ${h}`} style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }} role="img" aria-label="k-Means Voronoi clustering">
        {active.map((_, i) => <path key={i} d={voronoi.renderCell(i)} fill={COLS[i]} fillOpacity={0.14} stroke={COLS[i]} strokeOpacity={0.45} strokeWidth={2} />)}
        {assigned.map((p, i) => <circle key={i} cx={xs(p.x)} cy={ys(p.y)} r={7} fill={COLS[p.cluster]} stroke="#FFFFFF" strokeWidth={2.2} />)}
        {active.map((c, i) => (
          <g key={`c-${i}`} transform={`translate(${xs(c.x)}, ${ys(c.y)})`}>
            <polygon points="0,-11 11,0 0,11 -11,0" fill={COLS[i]} stroke="#FFFFFF" strokeWidth={3} />
          </g>
        ))}
      </svg>
    </LabShell>
  );
}

const DB_PTS = [...MOONS, { x: 1.0, y: 6.7 }, { x: 8.8, y: 1.3 }, { x: 8.6, y: 6.8 }];

function DbscanLab() {
  const [eps, setEps] = useState(1.15);
  const [minPts, setMinPts] = useState(3);
  const { labels, noiseCount, clusters } = useMemo(() => {
    const n = DB_PTS.length;
    const nbrs = DB_PTS.map((p, i) => DB_PTS.map((q, j) => (Math.hypot(p.x - q.x, p.y - q.y) <= eps ? j : -1)).filter((j) => j >= 0 && j !== i));
    const lbl = Array(n).fill(-1);
    let cid = 0;
    for (let i = 0; i < n; i++) {
      if (lbl[i] !== -1 || nbrs[i].length + 1 < minPts) continue;
      lbl[i] = cid;
      const q = [...nbrs[i]];
      while (q.length) {
        const cur = q.shift()!;
        if (lbl[cur] === -1) lbl[cur] = cid;
        if (nbrs[cur].length + 1 >= minPts) nbrs[cur].forEach((nx) => { if (lbl[nx] === -1) { lbl[nx] = cid; q.push(nx); } });
      }
      cid++;
    }
    return { labels: lbl, noiseCount: lbl.filter((x) => x === -1).length, clusters: cid };
  }, [eps, minPts]);

  const w = 420, h = 250;
  const xs = d3.scaleLinear().domain([0, 10]).range([14, w - 14]);
  const ys = d3.scaleLinear().domain([0, 8]).range([h - 14, 14]);

  return (
    <LabShell
      title="Curved Moons — Density Reach (ε)"
      kpis={[{ label: 'Islands', value: `${clusters}` }, { label: 'Noise ×', value: `${noiseCount}` }]}
      caption="No guessing K! Dense chains merge into curved islands while isolated outliers stay gray."
      controls={
        <>
          <div className="control-group">
            <label className="control-label" htmlFor="db-e"><span>Reach Radius (ε)</span><span className="control-value">{eps.toFixed(2)}</span></label>
            <input id="db-e" type="range" min={0.45} max={2.2} step={0.05} value={eps} onChange={(e) => setEps(Number(e.target.value))} />
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="db-m"><span>Min Neighbors</span><span className="control-value">{minPts}</span></label>
            <input id="db-m" type="range" min={2} max={5} step={1} value={minPts} onChange={(e) => setMinPts(Number(e.target.value))} />
          </div>
        </>
      }
    >
      <svg className="lab-svg" viewBox={`0 0 ${w} ${h}`} style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }} role="img" aria-label="DBSCAN curved moon clustering">
        {DB_PTS.map((p, i) => (
          <circle key={`h-${i}`} cx={xs(p.x)} cy={ys(p.y)} r={Math.abs(xs(eps) - xs(0))} fill={labels[i] === -1 ? 'transparent' : COLS[labels[i] % COLS.length]} fillOpacity={0.09} stroke={labels[i] === -1 ? 'var(--border)' : COLS[labels[i] % COLS.length]} strokeOpacity={0.25} />
        ))}
        {DB_PTS.map((p, i) => (
          labels[i] === -1
            ? <text key={i} x={xs(p.x)} y={ys(p.y) + 5} textAnchor="middle" fontSize={18} fontWeight={800} fill="#E11D48">×</text>
            : <circle key={i} cx={xs(p.x)} cy={ys(p.y)} r={7} fill={COLS[labels[i] % COLS.length]} stroke="#FFFFFF" strokeWidth={2.2} />
        ))}
      </svg>
    </LabShell>
  );
}

function GmmLab() {
  const [sel, setSel] = useState({ x: 0.5, y: 0.5 });
  const [wrapRef, size] = useCanvasSize();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const d1 = Math.exp(-0.5 * (((sel.x - 0.36) / 0.16) ** 2 + ((sel.y - 0.48) / 0.14) ** 2));
  const d2 = Math.exp(-0.5 * (((sel.x - 0.65) / 0.15) ** 2 + ((sel.y - 0.52) / 0.18) ** 2));
  const p1 = d1 / (d1 + d2);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepCanvas(canvas, size);
    if (!ctx) return;
    const { width: w, height: h } = size;
    const step = 8;
    for (let px = 0; px < w; px += step) {
      for (let py = 0; py < h; py += step) {
        const x = px / w, y = py / h;
        const g1 = Math.exp(-0.5 * (((x - 0.36) / 0.16) ** 2 + ((y - 0.48) / 0.14) ** 2));
        const g2 = Math.exp(-0.5 * (((x - 0.65) / 0.15) ** 2 + ((y - 0.52) / 0.18) ** 2));
        const sum = Math.min(1, g1 + g2);
        const share = g1 / (g1 + g2 + 1e-6);
        ctx.fillStyle = `rgba(${Math.round(share * 8 + (1 - share) * 217)},${Math.round(share * 145 + (1 - share) * 119)},${Math.round(share * 178 + (1 - share) * 6)}, ${sum * 0.42})`;
        ctx.fillRect(px, py, step, step);
      }
    }
    ctx.beginPath(); ctx.arc(sel.x * w, sel.y * h, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#E11D48'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.fill(); ctx.stroke();
  }, [sel, size]);

  return (
    <LabShell
      title="Tap Anywhere for Soft Gaussian Odds"
      kpis={[{ label: 'Bell A (Cyan)', value: `${Math.round(p1 * 100)}%` }, { label: 'Bell B (Amber)', value: `${Math.round((1 - p1) * 100)}%` }]}
      caption="Smooth probability blend between overlapping bell curves — unlike hard k-Means labels."
    >
      <div ref={wrapRef} className="lab-canvas-frame">
        <canvas
          ref={canvasRef}
          style={{ cursor: 'crosshair' }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setSel({ x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height });
          }}
          aria-label="Gaussian Mixture Model soft density blend"
        />
      </div>
    </LabShell>
  );
}
