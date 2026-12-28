import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { prepCanvas, useCanvasSize } from '../../hooks/useCanvasSize';
import { LabShell } from './LabShell';

type Mode = 'decision-tree' | 'random-forest' | 'gradient-boosting';

export function TreeEnsembleLab({ mode }: { mode: Mode }) {
  if (mode === 'random-forest') return <RandomForestLab />;
  if (mode === 'gradient-boosting') return <BoostingLab />;
  return <DecisionTreeLab />;
}

interface TreeNode { name: string; g: string; children?: TreeNode[]; }
const TREE_PTS = [
  { x: 1.4, y: 7.5, c: 1 }, { x: 2.3, y: 6.8, c: 1 }, { x: 3.1, y: 8.1, c: 1 }, { x: 1.9, y: 5.7, c: 1 },
  { x: 6.8, y: 7.2, c: 1 }, { x: 7.6, y: 8.3, c: 1 }, { x: 8.2, y: 6.4, c: 1 },
  { x: 2.2, y: 2.4, c: 0 }, { x: 3.5, y: 3.1, c: 0 }, { x: 4.1, y: 1.8, c: 0 },
  { x: 6.2, y: 2.7, c: 0 }, { x: 7.5, y: 4.0, c: 0 }, { x: 8.4, y: 2.2, c: 0 }, { x: 5.4, y: 5.9, c: 0 },
];

function DecisionTreeLab() {
  const [depth, setDepth] = useState(2);
  const treeData = useMemo<TreeNode>(() => {
    if (depth === 1) return { name: 'y ≤ 5.0?', g: '0.50', children: [{ name: 'Class A', g: '0.00' }, { name: 'Class B', g: '0.22' }] };
    return {
      name: 'y ≤ 5.0?',
      g: '0.50',
      children: [
        { name: 'Class A', g: '0.00' },
        {
          name: 'x ≤ 4.5?',
          g: '0.22',
          children: [
            { name: 'Class B', g: '0.00' },
            depth >= 3
              ? { name: 'x ≤ 6.1?', g: '0.38', children: [{ name: 'A (1)', g: '0.00' }, { name: 'B (3)', g: '0.00' }] }
              : { name: 'Mix 3B/1A', g: '0.38' },
          ],
        },
      ],
    };
  }, [depth]);

  const root = useMemo(() => d3.tree<TreeNode>().size([296, 160])(d3.hierarchy<TreeNode>(treeData)), [treeData]);

  return (
    <LabShell
      title="Synced 2D Cuts & Live Decision Tree"
      kpis={[
        { label: 'Depth', value: `${depth}` },
        { label: 'Leaves', value: `${depth === 1 ? 2 : depth === 2 ? 3 : 4}` },
      ]}
      caption="Slide Depth to 3 to watch the tree carve a tiny box around one lone outlier dot."
      controls={
        <div className="segmented" role="group" aria-label="Max tree depth">
          {[1, 2, 3].map((d) => (
            <button key={d} type="button" className="seg-btn" aria-pressed={depth === d} onClick={() => setDepth(d)}>
              Depth {d}{d === 3 ? ' (Tight)' : ''}
            </button>
          ))}
        </div>
      }
    >
      <div className="lab-dual-grid">
        <div className="lab-panel">
          <div className="lab-panel-label">2D Axis-Aligned Slices</div>
          <svg className="lab-svg" viewBox="0 0 280 210" role="img" aria-label="2D decision tree cuts">
            <rect x={16} y={105} width={248} height={90} rx={6} fill="#0891B2" fillOpacity={0.16} />
            <rect x={16} y={16} width={248} height={89} rx={6} fill="var(--accent)" fillOpacity={0.16} />
            {depth >= 3 && <rect x={130} y={16} width={38} height={89} fill="#0891B2" fillOpacity={0.22} />}
            <line x1={16} y1={105} x2={264} y2={105} stroke="var(--ink)" strokeWidth={3} />
            {depth >= 2 && <line x1={130} y1={16} x2={130} y2={105} stroke="var(--accent)" strokeWidth={2.5} strokeDasharray="6 4" />}
            {depth >= 3 && <line x1={168} y1={16} x2={168} y2={105} stroke="#E11D48" strokeWidth={2.5} strokeDasharray="5 3" />}
            {TREE_PTS.map((p, i) => (
              <circle key={i} cx={16 + p.x * 24.8} cy={195 - p.y * 17.8} r={6.5} fill={p.c ? 'var(--accent)' : '#0891B2'} stroke="var(--bg-surface)" strokeWidth={2.2} />
            ))}
          </svg>
        </div>
        <div className="lab-panel">
          <div className="lab-panel-label">Live Flowchart (Gini Impurity)</div>
          <svg className="lab-svg" viewBox="0 0 368 218" role="img" aria-label="Decision tree flowchart">
            <g transform="translate(36, 22)">
              {root.links().map((lnk, i) => (
                <path key={i} d={`M${lnk.source.x},${lnk.source.y} C${lnk.source.x},${(lnk.source.y + lnk.target.y) / 2} ${lnk.target.x},${(lnk.source.y + lnk.target.y) / 2} ${lnk.target.x},${lnk.target.y}`} fill="none" stroke="var(--border-strong)" strokeWidth={2.5} />
              ))}
              {root.descendants().map((n, i) => (
                <g key={i} transform={`translate(${n.x},${n.y})`}>
                  <rect x={-42} y={-16} width={84} height={32} rx={9} fill={n.data.g === '0.00' ? 'var(--accent-soft)' : 'var(--bg-subtle)'} stroke={n.data.g === '0.00' ? 'var(--accent)' : 'var(--border-strong)'} strokeWidth={2} />
                  <text y={-1} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink)">{n.data.name}</text>
                  <text y={11} textAnchor="middle" fontSize={9.5} fontFamily="var(--font-mono)" fill="var(--ink-muted)">G {n.data.g}</text>
                </g>
              ))}
            </g>
          </svg>
        </div>
      </div>
    </LabShell>
  );
}

function RandomForestLab() {
  const [trees, setTrees] = useState(12);
  const [wrapRef, size] = useCanvasSize();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepCanvas(canvas, size);
    if (!ctx) return;
    const { width: w, height: h } = size;
    const step = 8;

    for (let px = 0; px < w; px += step) {
      for (let py = 0; py < h; py += step) {
        const x = px / w, y = 1 - py / h;
        let sum = 0;
        for (let t = 0; t < trees; t++) {
          const j1 = Math.sin(t * 7.1) * 0.14;
          const j2 = Math.cos(t * 5.3) * 0.14;
          sum += (x + j1) * 0.72 + (y + j2) * 0.65 > 0.7 ? 1 : 0;
        }
        const p = sum / trees;
        ctx.fillStyle = p >= 0.5 ? `rgba(5, 150, 105, ${0.14 + (p - 0.5) * 0.72})` : `rgba(8, 145, 178, ${0.14 + (0.5 - p) * 0.72})`;
        ctx.fillRect(px, py, step, step);
      }
    }
    TREE_PTS.forEach((p) => {
      ctx.beginPath(); ctx.arc((p.x / 10) * w, (1 - p.y / 10) * h, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = p.c ? '#059669' : '#0891B2';
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5; ctx.fill(); ctx.stroke();
    });
  }, [trees, size]);

  return (
    <LabShell
      title="Slide Trees (1 → 25) to Watch Variance Collapse"
      kpis={[
        { label: 'Trees Voting', value: `${trees}` },
        { label: 'Surface', value: trees === 1 ? 'Brittle Cut' : trees < 8 ? 'Softening' : 'Smooth Consensus' },
      ]}
      caption="One lone tree draws a harsh brittle edge; 25 bagged trees average into a smooth probability gradient."
      controls={
        <div className="control-group">
          <label className="control-label" htmlFor="rf-t"><span>Forest Size</span><span className="control-value">{trees} trees</span></label>
          <input id="rf-t" type="range" min={1} max={25} step={1} value={trees} onChange={(e) => setTrees(Number(e.target.value))} />
        </div>
      }
    >
      <div ref={wrapRef} className="lab-canvas-frame">
        <canvas ref={canvasRef} aria-label="Random Forest averaged ensemble probability surface" />
      </div>
    </LabShell>
  );
}

const BOOST_TRUE = d3.range(0, 10.1, 0.5).map((x) => ({ x, y: 2 + Math.sin(x * 0.65) * 3.1 + x * 0.25 }));

function BoostingLab() {
  const [stage, setStage] = useState(3);
  const [eta, setEta] = useState(0.5);
  const preds = useMemo(() => {
    let cur = BOOST_TRUE.map(() => d3.mean(BOOST_TRUE, (d) => d.y) ?? 4);
    for (let s = 0; s < stage; s++) {
      const res = BOOST_TRUE.map((d, i) => d.y - cur[i]);
      const bins = [0, 7, 14, 21];
      cur = cur.map((val, i) => {
        const b = Math.max(0, bins.findIndex((end, k) => k < 3 && i >= end && i < bins[k + 1]));
        return val + eta * (d3.mean(res.slice(bins[b], bins[b + 1])) ?? 0) * (0.7 + 0.3 * Math.cos((s + i) * 0.5));
      });
    }
    return cur;
  }, [stage, eta]);

  const rmse = Math.sqrt(d3.mean(BOOST_TRUE.map((d, i) => (d.y - preds[i]) ** 2)) ?? 0);
  const w = 420, h = 230, m = { t: 18, r: 16, b: 26, l: 28 };
  const xs = d3.scaleLinear().domain([0, 10]).range([m.l, w - m.r]);
  const ys = d3.scaleLinear().domain([-1, 8.5]).range([h - m.b, m.t]);

  return (
    <LabShell
      title="Boosting Relay — Each Tree Cancels Leftover Errors"
      kpis={[{ label: 'Round', value: `${stage}/6` }, { label: 'RMSE', value: rmse.toFixed(2) }]}
      caption="Coral vertical arrows show the exact residual errors the next weak tree tries to fix."
      controls={
        <>
          <div className="control-group">
            <label className="control-label" htmlFor="gb-s"><span>Boosting Round</span><span className="control-value">{stage}</span></label>
            <input id="gb-s" type="range" min={0} max={6} step={1} value={stage} onChange={(e) => setStage(Number(e.target.value))} />
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="gb-e"><span>Learning Rate (η)</span><span className="control-value">{eta.toFixed(2)}</span></label>
            <input id="gb-e" type="range" min={0.15} max={0.95} step={0.05} value={eta} onChange={(e) => setEta(Number(e.target.value))} />
          </div>
        </>
      }
    >
      <svg className="lab-svg" viewBox={`0 0 ${w} ${h}`} style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }} role="img" aria-label="Gradient boosting convergence">
        {BOOST_TRUE.map((d, i) => <line key={i} x1={xs(d.x)} y1={ys(d.y)} x2={xs(d.x)} y2={ys(preds[i])} stroke="#E11D48" strokeWidth={2} strokeOpacity={0.7} />)}
        <path d={d3.line<{ x: number; y: number }>().x((d) => xs(d.x)).y((d) => ys(d.y))(BOOST_TRUE) ?? ''} fill="none" stroke="var(--ink-muted)" strokeDasharray="5 4" strokeWidth={2.5} />
        <path d={d3.line<number>().x((_, i) => xs(BOOST_TRUE[i].x)).y((v) => ys(v)).curve(d3.curveStepAfter)(preds) ?? ''} fill="none" stroke="var(--accent)" strokeWidth={4} />
        {BOOST_TRUE.map((d, i) => <circle key={`d-${i}`} cx={xs(d.x)} cy={ys(d.y)} r={5} fill="var(--ink)" />)}
      </svg>
    </LabShell>
  );
}
