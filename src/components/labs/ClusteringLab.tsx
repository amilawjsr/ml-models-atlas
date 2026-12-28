import { useMemo, useState } from 'react';
import * as d3 from 'd3';
import { RotateCcw } from 'lucide-react';
import { LabShell } from './LabShell';

type Mode = 'kmeans' | 'dbscan' | 'gmm';

export function ClusteringLab({ mode }: { mode: Mode }) {
  if (mode === 'dbscan') return <DbscanLab />;
  if (mode === 'gmm') return <GmmLab />;
  return <KmeansLab />;
}

const KM_COLORS = ['#0E6474', '#B85314', '#146C43', '#B52B43', '#1B4FA8'];
const KM_POINTS = [
  { x: 1.5, y: 2.0 }, { x: 2.1, y: 2.6 }, { x: 1.8, y: 1.4 }, { x: 2.6, y: 1.9 },
  { x: 5.0, y: 6.4 }, { x: 5.6, y: 7.0 }, { x: 4.5, y: 6.9 }, { x: 5.3, y: 5.7 },
  { x: 8.1, y: 2.5 }, { x: 8.6, y: 3.1 }, { x: 7.6, y: 3.3 }, { x: 8.2, y: 1.9 },
  { x: 3.2, y: 5.6 }, { x: 6.9, y: 5.4 }, { x: 4.9, y: 2.8 },
];

function KmeansLab() {
  const [k, setK] = useState(3);
  const [centroids, setCentroids] = useState(() => [
    { x: 2.5, y: 5.0 },
    { x: 5.0, y: 2.2 },
    { x: 7.5, y: 5.5 },
    { x: 2.0, y: 2.0 },
    { x: 8.0, y: 2.0 },
  ]);
  const [stepCount, setStepCount] = useState(0);

  const active = centroids.slice(0, k);
  const assigned = useMemo(() => {
    return KM_POINTS.map((p) => {
      let best = 0;
      let bd = Infinity;
      active.forEach((c, i) => {
        const d = Math.hypot(p.x - c.x, p.y - c.y);
        if (d < bd) { bd = d; best = i; }
      });
      return { ...p, cluster: best, dist: bd };
    });
  }, [active]);

  const inertia = assigned.reduce((acc, a) => acc + a.dist * a.dist, 0);

  const moveCentroids = () => {
    const next = centroids.map((c, idx) => {
      if (idx >= k) return c;
      const members = assigned.filter((a) => a.cluster === idx);
      if (members.length === 0) return c;
      return {
        x: d3.mean(members, (m) => m.x) ?? c.x,
        y: d3.mean(members, (m) => m.y) ?? c.y,
      };
    });
    setCentroids(next);
    setStepCount((s) => s + 1);
  };

  const w = 540, h = 290;
  const xs = d3.scaleLinear().domain([0, 10]).range([20, w - 20]);
  const ys = d3.scaleLinear().domain([0, 8]).range([h - 20, 20]);
  const delaunay = d3.Delaunay.from(active.map((c) => [xs(c.x), ys(c.y)]));
  const voronoi = delaunay.voronoi([20, 20, w - 20, h - 20]);

  return (
    <LabShell
      title="Voronoi Assign → Move Centroids Stepper"
      kpis={[
        { label: 'Step', value: `${stepCount}` },
        { label: 'Inertia', value: inertia.toFixed(1) },
      ]}
      caption="Click 'Move Centroids' repeatedly: each flagpole slides to the exact center of gravity inside its Voronoi territory."
      controls={
        <>
          <div className="control-group">
            <label className="control-label" htmlFor="km-k">
              <span>Clusters (K)</span>
              <span className="control-value">{k}</span>
            </label>
            <input id="km-k" type="range" min={2} max={5} step={1} value={k} onChange={(e) => setK(Number(e.target.value))} />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={moveCentroids}>
              Move Centroids →
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setCentroids([
                  { x: 2.5, y: 5.0 }, { x: 5.0, y: 2.2 }, { x: 7.5, y: 5.5 }, { x: 2.0, y: 2.0 }, { x: 8.0, y: 2.0 },
                ]);
                setStepCount(0);
              }}
            >
              <RotateCcw size={15} aria-hidden="true" /> Reset
            </button>
          </div>
        </>
      }
    >
      <svg className="lab-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="k-Means clustering Voronoi polygons and centroids">
        {active.map((_, i) => (
          <path key={i} d={voronoi.renderCell(i)} fill={KM_COLORS[i]} fillOpacity={0.11} stroke={KM_COLORS[i]} strokeOpacity={0.45} strokeWidth={1.5} />
        ))}
        {assigned.map((p, i) => (
          <g key={i}>
            <line x1={xs(p.x)} y1={ys(p.y)} x2={xs(active[p.cluster].x)} y2={ys(active[p.cluster].y)} stroke={KM_COLORS[p.cluster]} strokeOpacity={0.35} strokeWidth={1.2} />
            <circle cx={xs(p.x)} cy={ys(p.y)} r={6.5} fill={KM_COLORS[p.cluster]} stroke="var(--bg-surface)" strokeWidth={1.8} />
          </g>
        ))}
        {active.map((c, i) => (
          <g key={`c-${i}`} transform={`translate(${xs(c.x)}, ${ys(c.y)})`}>
            <polygon points="0,-11 10,0 0,11 -10,0" fill={KM_COLORS[i]} stroke="var(--bg-surface)" strokeWidth={2.5} />
          </g>
        ))}
      </svg>
    </LabShell>
  );
}

const MOONS = [
  ...d3.range(0, 10).map((i) => {
    const a = (i / 9) * Math.PI;
    return { x: 3.4 + Math.cos(a) * 2.1, y: 3.6 + Math.sin(a) * 1.9 };
  }),
  ...d3.range(0, 10).map((i) => {
    const a = Math.PI + (i / 9) * Math.PI;
    return { x: 5.5 + Math.cos(a) * 2.1, y: 4.5 + Math.sin(a) * 1.9 };
  }),
  { x: 1.0, y: 6.7 }, { x: 8.8, y: 1.3 }, { x: 8.7, y: 6.8 },
];

function DbscanLab() {
  const [eps, setEps] = useState(1.15);
  const [minPts, setMinPts] = useState(3);

  const { labels, noiseCount, clustersCount } = useMemo(() => {
    const n = MOONS.length;
    const nbrs = MOONS.map((p, i) =>
      MOONS.map((q, j) => (Math.hypot(p.x - q.x, p.y - q.y) <= eps ? j : -1)).filter((j) => j >= 0 && j !== i),
    );
    const lbl = Array(n).fill(-1);
    let cid = 0;
    for (let i = 0; i < n; i++) {
      if (lbl[i] !== -1) continue;
      if (nbrs[i].length + 1 < minPts) continue;
      lbl[i] = cid;
      const queue = [...nbrs[i]];
      while (queue.length > 0) {
        const cur = queue.shift()!;
        if (lbl[cur] === -1) lbl[cur] = cid;
        if (nbrs[cur].length + 1 >= minPts) {
          for (const nx of nbrs[cur]) {
            if (lbl[nx] === -1) { lbl[nx] = cid; queue.push(nx); }
          }
        }
      }
      cid++;
    }
    return { labels: lbl, noiseCount: lbl.filter((x) => x === -1).length, clustersCount: cid };
  }, [eps, minPts]);

  const w = 540, h = 290;
  const xs = d3.scaleLinear().domain([0, 10]).range([20, w - 20]);
  const ys = d3.scaleLinear().domain([0, 8]).range([h - 20, 20]);

  return (
    <LabShell
      title="Two Interlocking Moons — Density Reach (ε)"
      kpis={[
        { label: 'Islands Found', value: `${clustersCount}` },
        { label: 'Noise Dots', value: `${noiseCount}` },
      ]}
      caption="Slide ε radius and minPts to watch DBSCAN trace curved moons naturally while flagging isolated outliers gray."
      controls={
        <>
          <div className="control-group">
            <label className="control-label" htmlFor="db-eps">
              <span>Reach Radius (ε)</span>
              <span className="control-value">{eps.toFixed(2)}</span>
            </label>
            <input id="db-eps" type="range" min={0.45} max={2.2} step={0.05} value={eps} onChange={(e) => setEps(Number(e.target.value))} />
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="db-min">
              <span>Min Neighbors</span>
              <span className="control-value">{minPts}</span>
            </label>
            <input id="db-min" type="range" min={2} max={5} step={1} value={minPts} onChange={(e) => setMinPts(Number(e.target.value))} />
          </div>
        </>
      }
    >
      <svg className="lab-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="DBSCAN two moons density clustering">
        {MOONS.map((p, i) => (
          <circle
            key={`eps-${i}`}
            cx={xs(p.x)}
            cy={ys(p.y)}
            r={Math.abs(xs(eps) - xs(0))}
            fill={labels[i] === -1 ? 'transparent' : KM_COLORS[labels[i] % KM_COLORS.length]}
            fillOpacity={0.06}
            stroke={labels[i] === -1 ? 'var(--border)' : KM_COLORS[labels[i] % KM_COLORS.length]}
            strokeOpacity={0.22}
          />
        ))}
        {MOONS.map((p, i) => (
          <circle
            key={i}
            cx={xs(p.x)}
            cy={ys(p.y)}
            r={7}
            fill={labels[i] === -1 ? 'var(--ink-muted)' : KM_COLORS[labels[i] % KM_COLORS.length]}
            stroke="var(--bg-surface)"
            strokeWidth={2}
          />
        ))}
      </svg>
    </LabShell>
  );
}

function GmmLab() {
  const [selected, setSelected] = useState({ x: 5.0, y: 4.1 });
  const c1 = { x: 3.7, y: 4.3, rx: 1.5, ry: 0.9 };
  const c2 = { x: 6.4, y: 3.8, rx: 1.4, ry: 1.1 };

  const d1 = Math.exp(-0.5 * (((selected.x - c1.x) / c1.rx) ** 2 + ((selected.y - c1.y) / c1.ry) ** 2));
  const d2 = Math.exp(-0.5 * (((selected.x - c2.x) / c2.rx) ** 2 + ((selected.y - c2.y) / c2.ry) ** 2));
  const p1 = d1 / (d1 + d2);
  const w = 540, h = 260;
  const xs = d3.scaleLinear().domain([0, 10]).range([20, w - 20]);
  const ys = d3.scaleLinear().domain([0, 8]).range([h - 20, 20]);

  return (
    <LabShell
      title="Soft Elliptical Gaussian Membership"
      kpis={[
        { label: 'Bell A', value: `${Math.round(p1 * 100)}%` },
        { label: 'Bell B', value: `${Math.round((1 - p1) * 100)}%` },
      ]}
      caption="Tap anywhere between the two ovals — unlike hard k-Means, GMM assigns smooth overlapping probabilities."
    >
      <svg
        className="lab-svg"
        viewBox={`0 0 ${w} ${h}`}
        style={{ cursor: 'crosshair' }}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const sx = ((e.clientX - rect.left) / rect.width) * w;
          const sy = ((e.clientY - rect.top) / rect.height) * h;
          setSelected({ x: xs.invert(sx), y: ys.invert(sy) });
        }}
        role="img"
        aria-label="Gaussian Mixture Model overlapping covariance ellipses"
      >
        {[2, 1].map((s) => (
          <g key={s}>
            <ellipse cx={xs(c1.x)} cy={ys(c1.y)} rx={c1.rx * s * 48} ry={c1.ry * s * 28} transform={`rotate(-16 ${xs(c1.x)} ${ys(c1.y)})`} fill="var(--p-unsup)" fillOpacity={0.14 / s} stroke="var(--p-unsup)" strokeDasharray={s === 2 ? '5 4' : undefined} strokeWidth={2} />
            <ellipse cx={xs(c2.x)} cy={ys(c2.y)} rx={c2.rx * s * 48} ry={c2.ry * s * 28} transform={`rotate(22 ${xs(c2.x)} ${ys(c2.y)})`} fill="var(--p-linear)" fillOpacity={0.14 / s} stroke="var(--p-linear)" strokeDasharray={s === 2 ? '5 4' : undefined} strokeWidth={2} />
          </g>
        ))}
        <circle cx={xs(selected.x)} cy={ys(selected.y)} r={9} fill="var(--p-seq)" stroke="var(--bg-surface)" strokeWidth={3} />
        <text x={xs(selected.x)} y={ys(selected.y) - 14} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--ink)">
          {Math.round(p1 * 100)}% A / {Math.round((1 - p1) * 100)}% B
        </text>
      </svg>
    </LabShell>
  );
}
