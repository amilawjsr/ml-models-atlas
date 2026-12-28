import { useMemo, useState } from 'react';
import * as d3 from 'd3';
import { LabShell } from './LabShell';

type Mode = 'decision-tree' | 'random-forest' | 'gradient-boosting';

export function TreeEnsembleLab({ mode }: { mode: Mode }) {
  if (mode === 'random-forest') return <RandomForestLab />;
  if (mode === 'gradient-boosting') return <BoostingLab />;
  return <DecisionTreeLab />;
}

const TREE_PTS = [
  { x: 1.4, y: 7.5, c: 1 }, { x: 2.3, y: 6.8, c: 1 }, { x: 3.1, y: 8.1, c: 1 }, { x: 1.9, y: 5.7, c: 1 },
  { x: 6.8, y: 7.2, c: 1 }, { x: 7.6, y: 8.3, c: 1 }, { x: 8.2, y: 6.4, c: 1 },
  { x: 2.2, y: 2.4, c: 0 }, { x: 3.5, y: 3.1, c: 0 }, { x: 4.1, y: 1.8, c: 0 },
  { x: 6.2, y: 2.7, c: 0 }, { x: 7.5, y: 4.0, c: 0 }, { x: 8.4, y: 2.2, c: 0 }, { x: 5.4, y: 5.9, c: 0 },
];

interface TreeNode {
  name: string;
  g: string;
  children?: TreeNode[];
}

function DecisionTreeLab() {
  const [depth, setDepth] = useState(2);

  const treeData = useMemo<TreeNode>(() => {
    if (depth === 1) {
      return { name: 'y ≤ 5.0 ?', g: '0.50', children: [{ name: 'Class A', g: '0.00' }, { name: 'Class B', g: '0.22' }] };
    }
    return {
      name: 'y ≤ 5.0 ?',
      g: '0.50',
      children: [
        { name: 'Class A (6/6)', g: '0.00' },
        {
          name: 'x ≤ 4.5 ?',
          g: '0.22',
          children: [
            { name: 'Class B (4/4)', g: '0.00' },
            depth >= 3
              ? { name: 'x ≤ 6.1 ?', g: '0.38', children: [{ name: 'Class A (1/1)', g: '0.00' }, { name: 'Class B (3/3)', g: '0.00' }] }
              : { name: 'Mix (3B/1A)', g: '0.38' },
          ],
        },
      ],
    };
  }, [depth]);

  const root = useMemo(() => {
    const h = d3.hierarchy<TreeNode>(treeData);
    return d3.tree<TreeNode>().size([332, 178])(h);
  }, [treeData]);

  return (
    <LabShell
      title="Synced 2D Axis Cuts & Live Decision Tree"
      kpis={[
        { label: 'Max Depth', value: `${depth}` },
        { label: 'Leaves', value: `${depth === 1 ? 2 : depth === 2 ? 3 : 4}` },
      ]}
      caption="Slide Max Depth from 1 to 3 to watch axis-aligned rectangle cuts slice mixed buckets into pure Gini = 0.00 leaves."
      controls={
        <div className="control-group">
          <label className="control-label" htmlFor="dt-depth">
            <span>Max Tree Depth</span>
            <span className="control-value">{depth}</span>
          </label>
          <input id="dt-depth" type="range" min={1} max={3} step={1} value={depth} onChange={(e) => setDepth(Number(e.target.value))} />
        </div>
      }
    >
      <div className="lab-dual-grid">
        <div className="lab-panel">
          <div className="lab-panel-label">2D Feature Space Cuts</div>
          <svg className="lab-svg" viewBox="0 0 260 220" role="img" aria-label="2D axis aligned decision tree rectangles">
            <rect x={16} y={110} width={228} height={94} fill="var(--p-unsup)" fillOpacity={0.14} />
            <rect x={16} y={16} width={228} height={94} fill="var(--accent)" fillOpacity={0.14} />
            {depth >= 3 && <rect x={120} y={16} width={36} height={94} fill="var(--p-unsup)" fillOpacity={0.18} />}
            <line x1={16} y1={110} x2={244} y2={110} stroke="var(--ink)" strokeWidth={2.5} />
            {depth >= 2 && <line x1={120} y1={16} x2={120} y2={110} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="5 3" />}
            {depth >= 3 && <line x1={156} y1={16} x2={156} y2={110} stroke="var(--p-seq)" strokeWidth={2.2} strokeDasharray="4 3" />}
            {TREE_PTS.map((p, i) => (
              <circle
                key={i}
                cx={16 + p.x * 22.8}
                cy={204 - p.y * 18.8}
                r={5.8}
                fill={p.c === 1 ? 'var(--accent)' : 'var(--p-unsup)'}
                stroke="var(--bg-surface)"
                strokeWidth={1.8}
              />
            ))}
          </svg>
        </div>

        <div className="lab-panel">
          <div className="lab-panel-label">D3 Hierarchy Flow (Gini Impurity)</div>
          <svg className="lab-svg" viewBox="0 0 388 242" role="img" aria-label="Decision tree flowchart">
            <g transform="translate(28, 24)">
              {root.links().map((lnk, i) => (
                <path
                  key={i}
                  d={`M${lnk.source.x},${lnk.source.y} C${lnk.source.x},${(lnk.source.y + lnk.target.y) / 2} ${lnk.target.x},${(lnk.source.y + lnk.target.y) / 2} ${lnk.target.x},${lnk.target.y}`}
                  fill="none"
                  stroke="var(--border-strong)"
                  strokeWidth={2}
                />
              ))}
              {root.descendants().map((node, i) => (
                <g key={i} transform={`translate(${node.x},${node.y})`}>
                  <rect x={-40} y={-14} width={80} height={28} rx={7} fill={node.data.g === '0.00' ? 'var(--accent-soft)' : 'var(--bg-surface)'} stroke={node.data.g === '0.00' ? 'var(--accent)' : 'var(--border-strong)'} strokeWidth={1.5} />
                  <text y={-1} textAnchor="middle" fontSize={9.2} fontWeight={700} fill="var(--ink)">{node.data.name}</text>
                  <text y={10} textAnchor="middle" fontSize={8} fontFamily="var(--font-mono)" fill="var(--ink-muted)">Gini {node.data.g}</text>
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
  const [view, setView] = useState<'single' | 'forest'>('forest');
  const grid = useMemo(() => {
    const cells: { x: number; y: number; p: number }[] = [];
    for (let ix = 0; ix < 12; ix++) {
      for (let iy = 0; iy < 8; iy++) {
        const x = ix / 11;
        const y = iy / 7;
        const t1 = x * 0.8 + y * 0.6 > 0.72 ? 1 : 0;
        const t2 = x > 0.45 && y > 0.3 ? 1 : 0;
        const t3 = y > 0.52 || x > 0.68 ? 1 : 0;
        const t4 = x * 0.5 + y * 0.9 > 0.68 ? 1 : 0;
        const p = view === 'single' ? t1 : (t1 + t2 + t3 + t4) / 4;
        cells.push({ x: ix, y: iy, p });
      }
    }
    return cells;
  }, [view]);

  return (
    <LabShell
      title="Single Jagged Tree vs 4-Tree Ensemble Vote"
      kpis={[
        { label: 'Mode', value: view === 'forest' ? '4-Tree Average' : '1 Lone Tree' },
        { label: 'Variance', value: view === 'forest' ? 'Low (Calm)' : 'High (Jagged)' },
      ]}
      caption="Averaging diverse trees smooths sharp brittle corners into reliable probability bands."
      controls={
        <div className="segmented" role="group" aria-label="Ensemble comparison">
          <button type="button" className="seg-btn" aria-pressed={view === 'single'} onClick={() => setView('single')}>Single Tree</button>
          <button type="button" className="seg-btn" aria-pressed={view === 'forest'} onClick={() => setView('forest')}>Random Forest (Bagged)</button>
        </div>
      }
    >
      <div className="lab-dual-grid">
        <div className="lab-panel">
          <div className="lab-panel-label">4 Independent Mini-Trees</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            {['Tree 1 (rows A)', 'Tree 2 (rows B)', 'Tree 3 (rows C)', 'Tree 4 (rows D)'].map((t, i) => (
              <div key={t} style={{ padding: '0.6rem', borderRadius: '0.5rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', fontSize: '0.82rem' }}>
                <strong style={{ display: 'block', color: 'var(--accent)' }}>{t}</strong>
                <span className="muted">{i === 0 ? 'Vote: 80% B' : i === 1 ? 'Vote: 60% B' : i === 2 ? 'Vote: 90% B' : 'Vote: 40% A'}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="lab-panel">
          <div className="lab-panel-label">{view === 'forest' ? 'Smoothed Ensemble Boundary' : 'Hard Single-Tree Step Cut'}</div>
          <svg className="lab-svg" viewBox="0 0 240 160" role="img" aria-label="Decision probability heatmap">
            {grid.map((c, idx) => (
              <rect
                key={idx}
                x={c.x * 20}
                y={(7 - c.y) * 20}
                width={19}
                height={19}
                rx={2}
                fill={c.p >= 0.5 ? 'var(--accent)' : 'var(--p-unsup)'}
                fillOpacity={0.18 + Math.abs(c.p - 0.5) * 1.1}
              />
            ))}
          </svg>
        </div>
      </div>
    </LabShell>
  );
}

const BOOST_TRUE = d3.range(0, 10.1, 0.5).map((x) => ({
  x,
  y: 2 + Math.sin(x * 0.65) * 3.1 + x * 0.25,
}));

function BoostingLab() {
  const [stage, setStage] = useState(3);
  const [eta, setEta] = useState(0.5);

  const preds = useMemo(() => {
    const base = d3.mean(BOOST_TRUE, (d) => d.y) ?? 4;
    let cur = BOOST_TRUE.map(() => base);
    for (let s = 0; s < stage; s++) {
      const residuals = BOOST_TRUE.map((d, i) => d.y - cur[i]);
      // Simple depth-1 stump approximation across 3 bins per boosting round
      const bins = [0, 7, 14, 21];
      cur = cur.map((val, i) => {
        const bIdx = bins.findIndex((end, k) => k < 3 && i >= end && i < bins[k + 1]);
        const start = bins[Math.max(0, bIdx)];
        const end = bins[Math.max(0, bIdx) + 1];
        const meanRes = d3.mean(residuals.slice(start, end)) ?? 0;
        return val + eta * meanRes * (0.7 + 0.3 * Math.cos((s + i) * 0.5));
      });
    }
    return cur;
  }, [stage, eta]);

  const rmse = Math.sqrt(d3.mean(BOOST_TRUE.map((d, i) => (d.y - preds[i]) ** 2)) ?? 0);
  const w = 540, h = 260, m = { t: 20, r: 20, b: 32, l: 38 };
  const xs = d3.scaleLinear().domain([0, 10]).range([m.l, w - m.r]);
  const ys = d3.scaleLinear().domain([-1, 8.5]).range([h - m.b, m.t]);
  const truePath = d3.line<{ x: number; y: number }>().x((d) => xs(d.x)).y((d) => ys(d.y))(BOOST_TRUE) ?? '';
  const predPath = d3.line<number>().x((_, i) => xs(BOOST_TRUE[i].x)).y((v) => ys(v)).curve(d3.curveStepAfter)(preds) ?? '';

  return (
    <LabShell
      title="Sequential Residual Fixing (Boosting Relay)"
      kpis={[
        { label: 'Trees Added', value: `${stage}/6` },
        { label: 'RMSE Error', value: rmse.toFixed(2) },
      ]}
      caption="Each new tiny tree aims directly at the remaining red error arrows, shrinking them round by round."
      controls={
        <>
          <div className="control-group">
            <label className="control-label" htmlFor="gb-stage">
              <span>Boosting Round</span>
              <span className="control-value">Round {stage}</span>
            </label>
            <input id="gb-stage" type="range" min={0} max={6} step={1} value={stage} onChange={(e) => setStage(Number(e.target.value))} />
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="gb-eta">
              <span>Learning Rate (η)</span>
              <span className="control-value">{eta.toFixed(2)}</span>
            </label>
            <input id="gb-eta" type="range" min={0.15} max={0.95} step={0.05} value={eta} onChange={(e) => setEta(Number(e.target.value))} />
          </div>
        </>
      }
    >
      <svg className="lab-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Gradient boosting residual convergence chart">
        {BOOST_TRUE.map((d, i) => (
          <line key={i} x1={xs(d.x)} y1={ys(d.y)} x2={xs(d.x)} y2={ys(preds[i])} stroke="var(--p-seq)" strokeWidth={1.6} strokeOpacity={0.65} />
        ))}
        <path d={truePath} fill="none" stroke="var(--ink-muted)" strokeWidth={2} strokeDasharray="5 4" />
        <path d={predPath} fill="none" stroke="var(--accent)" strokeWidth={3.2} />
        {BOOST_TRUE.map((d, i) => (
          <circle key={`d-${i}`} cx={xs(d.x)} cy={ys(d.y)} r={4.5} fill="var(--ink)" />
        ))}
        <text x={m.l + 8} y={24} fontSize={11.5} fontWeight={700} fill="var(--accent)">— Current Ensemble Fₘ(x)</text>
        <text x={m.l + 190} y={24} fontSize={11.5} fill="var(--p-seq)">│ Red = Residual errors left</text>
      </svg>
    </LabShell>
  );
}
