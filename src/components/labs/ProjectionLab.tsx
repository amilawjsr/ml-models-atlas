import { useMemo, useState } from 'react';
import * as d3 from 'd3';
import { LabShell } from './LabShell';

export function ProjectionLab({ mode }: { mode: 'pca' | 'tsne-umap' }) {
  if (mode === 'tsne-umap') return <ManifoldLab />;
  return <PcaLab />;
}

const PCA_CLOUD = [
  { x: -3.2, y: -2.0 }, { x: -2.5, y: -1.1 }, { x: -2.1, y: -1.8 }, { x: -1.4, y: -0.6 },
  { x: -0.8, y: -0.9 }, { x: -0.3, y: 0.4 }, { x: 0.5, y: 0.2 }, { x: 1.0, y: 1.1 },
  { x: 1.6, y: 0.6 }, { x: 2.2, y: 1.8 }, { x: 2.8, y: 1.3 }, { x: 3.3, y: 2.4 },
];

function PcaLab() {
  const [angleDeg, setAngleDeg] = useState(12);
  const rad = (angleDeg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);

  const { totalVar, capturedVar } = useMemo(() => {
    const tVar = d3.sum(PCA_CLOUD, (p) => p.x * p.x + p.y * p.y);
    const cVar = d3.sum(PCA_CLOUD, (p) => {
      const proj = p.x * ux + p.y * uy;
      return proj * proj;
    });
    return { totalVar: tVar, capturedVar: cVar };
  }, [ux, uy]);

  const pct = Math.round((capturedVar / totalVar) * 100);
  const w = 540, h = 290, cx = w / 2, cy = h / 2, s = 42;

  return (
    <LabShell
      title="Rotate the Camera Axis to Maximize Spread (PC1)"
      kpis={[
        { label: 'Axis Angle', value: `${angleDeg}°` },
        { label: 'Variance Kept', value: `${pct}%` },
      ]}
      caption="Notice how rotating to ~33° shrinks every perpendicular drop line and spikes Variance Captured to its peak (~95%)."
      controls={
        <>
          <div className="control-group">
            <label className="control-label" htmlFor="pca-ang">
              <span>Projection Axis Angle</span>
              <span className="control-value">{angleDeg}°</span>
            </label>
            <input id="pca-ang" type="range" min={0} max={180} step={1} value={angleDeg} onChange={(e) => setAngleDeg(Number(e.target.value))} />
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setAngleDeg(33)}>
            Snap to Optimal PC1 (33°)
          </button>
        </>
      }
    >
      <svg className="lab-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="PCA rotating projection axis and residual lines">
        <line x1={cx - ux * 230} y1={cy + uy * 230} x2={cx + ux * 230} y2={cy - uy * 230} stroke="var(--accent)" strokeWidth={3} strokeLinecap="round" />
        {PCA_CLOUD.map((p, i) => {
          const proj = p.x * ux + p.y * uy;
          const px = cx + proj * ux * s;
          const py = cy - proj * uy * s;
          return (
            <g key={i}>
              <line x1={cx + p.x * s} y1={cy - p.y * s} x2={px} y2={py} stroke="var(--p-seq)" strokeDasharray="3 3" strokeWidth={1.6} />
              <circle cx={px} cy={py} r={4.5} fill="var(--accent)" />
              <circle cx={cx + p.x * s} cy={cy - p.y * s} r={6} fill="var(--ink)" stroke="var(--bg-surface)" strokeWidth={1.8} />
            </g>
          );
        })}
        <text x={18} y={24} fontSize={12} fontWeight={700} fill="var(--accent)">Orange dots = Compressed 1D shadow</text>
      </svg>
    </LabShell>
  );
}

const MANIFOLD_PTS = [
  ...d3.range(0, 7).map((i) => ({ id: i, c: 0, hx: 1.5 + Math.cos(i * 0.6) * 1.4, hy: 4 + Math.sin(i * 0.6) * 1.2, lx: 1.8 + (i % 3) * 0.55, ly: 2.3 + Math.floor(i / 3) * 0.55 })),
  ...d3.range(0, 7).map((i) => ({ id: i + 7, c: 1, hx: 4.9 + Math.cos(i * 0.7) * 1.7, hy: 4.0 + Math.sin(i * 0.7) * 1.5, lx: 5.0 + (i % 3) * 0.6, ly: 5.4 + Math.floor(i / 3) * 0.55 })),
  ...d3.range(0, 7).map((i) => ({ id: i + 14, c: 2, hx: 6.4 + Math.cos(i * 0.8) * 1.8, hy: 3.7 + Math.sin(i * 0.8) * 1.4, lx: 8.1 + (i % 3) * 0.5, ly: 2.4 + Math.floor(i / 3) * 0.55 })),
];
const M_COLS = ['#0E6474', '#B85314', '#146C43'];

function ManifoldLab() {
  const [unfold, setUnfold] = useState(0.65);
  const w = 540, h = 270;
  const xs = d3.scaleLinear().domain([0, 10]).range([24, w - 24]);
  const ys = d3.scaleLinear().domain([0, 8]).range([h - 24, 24]);

  return (
    <LabShell
      title="Unfolding High-D Neighbors into 2D Islands"
      kpis={[
        { label: 'Unfold Progress', value: `${Math.round(unfold * 100)}%` },
        { label: 'Local Pull', value: unfold > 0.7 ? 'Clustered' : 'Tangled' },
      ]}
      caption="Pull the slider from 0% (tangled linear projection) to 100% (t-SNE / UMAP pulls true high-D friends into clean islands)."
      controls={
        <div className="control-group">
          <label className="control-label" htmlFor="tsne-step">
            <span>Optimization Progress</span>
            <span className="control-value">{Math.round(unfold * 100)}%</span>
          </label>
          <input id="tsne-step" type="range" min={0} max={1} step={0.02} value={unfold} onChange={(e) => setUnfold(Number(e.target.value))} />
        </div>
      }
    >
      <svg className="lab-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="t-SNE manifold unfolding animation">
        {MANIFOLD_PTS.map((p) => {
          const x = p.hx * (1 - unfold) + p.lx * unfold;
          const y = p.hy * (1 - unfold) + p.ly * unfold;
          const next = MANIFOLD_PTS.find((q) => q.c === p.c && q.id === p.id + 1);
          return (
            <g key={p.id}>
              {next && (
                <line
                  x1={xs(x)}
                  y1={ys(y)}
                  x2={xs(next.hx * (1 - unfold) + next.lx * unfold)}
                  y2={ys(next.hy * (1 - unfold) + next.ly * unfold)}
                  stroke={M_COLS[p.c]}
                  strokeOpacity={0.35}
                  strokeWidth={2}
                />
              )}
              <circle cx={xs(x)} cy={ys(y)} r={8} fill={M_COLS[p.c]} stroke="var(--bg-surface)" strokeWidth={2} />
            </g>
          );
        })}
      </svg>
    </LabShell>
  );
}
