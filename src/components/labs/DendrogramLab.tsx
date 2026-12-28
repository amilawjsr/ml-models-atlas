import { useMemo, useState } from 'react';
import { LabShell } from './LabShell';

interface DNode {
  id: string;
  label?: string;
  x: number;
  y: number;
  height: number;
  left?: DNode;
  right?: DNode;
  leaves: number[];
}

const RAW_PTS = [
  { label: 'P1', x: 1.5, y: 2.0 }, { label: 'P2', x: 2.1, y: 2.4 }, { label: 'P3', x: 1.9, y: 3.1 },
  { label: 'P4', x: 4.5, y: 6.4 }, { label: 'P5', x: 5.2, y: 6.8 }, { label: 'P6', x: 5.5, y: 5.9 },
  { label: 'P7', x: 8.1, y: 2.2 }, { label: 'P8', x: 8.5, y: 3.0 },
];
const PALETTE = ['#0E6474', '#B85314', '#146C43', '#B52B43', '#1B4FA8', '#9A5212', '#426324', '#5C574E'];

function buildTree(): DNode {
  let active: DNode[] = RAW_PTS.map((p, i) => ({
    id: `L${i}`, label: p.label, x: i, y: 0, height: 0, leaves: [i],
  }));

  const dist = (a: DNode, b: DNode) => {
    let sum = 0;
    for (const i of a.leaves) {
      for (const j of b.leaves) {
        sum += Math.hypot(RAW_PTS[i].x - RAW_PTS[j].x, RAW_PTS[i].y - RAW_PTS[j].y);
      }
    }
    return sum / (a.leaves.length * b.leaves.length);
  };

  let step = 0;
  while (active.length > 1) {
    let bi = 0, bj = 1, bd = Infinity;
    for (let i = 0; i < active.length; i++) {
      for (let j = i + 1; j < active.length; j++) {
        const d = dist(active[i], active[j]);
        if (d < bd) { bd = d; bi = i; bj = j; }
      }
    }
    const a = active[bi];
    const b = active[bj];
    const merged: DNode = {
      id: `M${step++}`, x: 0, y: 0, height: bd, left: a, right: b, leaves: [...a.leaves, ...b.leaves],
    };
    active = active.filter((_, idx) => idx !== bi && idx !== bj);
    active.push(merged);
  }
  return active[0];
}

export function DendrogramLab() {
  const [cutHeight, setCutHeight] = useState(3.5);
  const root = useMemo(() => buildTree(), []);

  const maxH = root.height * 1.1;
  const leafOrder: number[] = [];
  const collectLeaves = (n: DNode) => {
    if (!n.left && !n.right) { leafOrder.push(n.leaves[0]); return; }
    if (n.left) collectLeaves(n.left);
    if (n.right) collectLeaves(n.right);
  };
  collectLeaves(root);

  const leafX = new Map<number, number>();
  leafOrder.forEach((ptIdx, pos) => leafX.set(ptIdx, 26 + pos * 32));
  const nodeX = (n: DNode): number => (n.left && n.right ? (nodeX(n.left) + nodeX(n.right)) / 2 : leafX.get(n.leaves[0]) ?? 0);
  const hy = (h: number) => 195 - (h / maxH) * 165;

  const groups: number[][] = [];
  const cut = (n: DNode) => {
    if (n.height <= cutHeight || !n.left || !n.right) { groups.push(n.leaves); return; }
    cut(n.left);
    cut(n.right);
  };
  cut(root);
  const ptColor = new Map<number, string>();
  groups.forEach((g, gi) => g.forEach((idx) => ptColor.set(idx, PALETTE[gi % PALETTE.length])));

  const renderEdges = (n: DNode): React.ReactNode => {
    if (!n.left || !n.right) return null;
    const x1 = nodeX(n.left), x2 = nodeX(n.right);
    const y1 = hy(n.left.height), y2 = hy(n.right.height);
    const ym = hy(n.height);
    const active = n.height <= cutHeight;
    const stroke = active ? ptColor.get(n.leaves[0]) ?? 'var(--accent)' : 'var(--border-strong)';
    return (
      <g key={n.id}>
        <path d={`M${x1},${y1} V${ym} H${x2} V${y2}`} fill="none" stroke={stroke} strokeWidth={active ? 2.8 : 1.8} strokeDasharray={active ? undefined : '4 3'} />
        {renderEdges(n.left)}
        {renderEdges(n.right)}
      </g>
    );
  };

  return (
    <LabShell
      title="Agglomerative Dendrogram & Cut-Height Slider"
      kpis={[
        { label: 'Cut Height', value: cutHeight.toFixed(1) },
        { label: 'Clusters', value: `${groups.length}` },
      ]}
      caption="Slide the horizontal scissor line up or down to pick any cluster granularity without re-running the algorithm."
      controls={
        <div className="control-group">
          <label className="control-label" htmlFor="dendro-cut">
            <span>Cut Height Threshold</span>
            <span className="control-value">{cutHeight.toFixed(2)}</span>
          </label>
          <input id="dendro-cut" type="range" min={0.5} max={+(root.height + 0.6).toFixed(2)} step={0.1} value={cutHeight} onChange={(e) => setCutHeight(Number(e.target.value))} />
        </div>
      }
    >
      <div className="lab-dual-grid">
        <div className="lab-panel">
          <div className="lab-panel-label">Merge Family Tree (Dendrogram)</div>
          <svg className="lab-svg" viewBox="0 0 280 225" role="img" aria-label="Agglomerative clustering dendrogram">
            {renderEdges(root)}
            <line x1={8} y1={hy(cutHeight)} x2={272} y2={hy(cutHeight)} stroke="var(--p-seq)" strokeDasharray="6 4" strokeWidth={2.2} />
            {leafOrder.map((idx) => (
              <text key={idx} x={leafX.get(idx)} y={214} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={ptColor.get(idx)}>
                {RAW_PTS[idx].label}
              </text>
            ))}
          </svg>
        </div>
        <div className="lab-panel">
          <div className="lab-panel-label">Synced 2D Spatial View</div>
          <svg className="lab-svg" viewBox="0 0 280 225" role="img" aria-label="Points colored by dendrogram cut height">
            {RAW_PTS.map((p, i) => (
              <g key={i}>
                <circle cx={20 + p.x * 24} cy={205 - p.y * 23} r={9} fill={ptColor.get(i)} stroke="var(--bg-surface)" strokeWidth={2} />
                <text x={20 + p.x * 24} y={205 - p.y * 23 + 3.5} textAnchor="middle" fontSize={8} fontWeight={700} fill="#FFFFFF">
                  {p.label.slice(1)}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    </LabShell>
  );
}
