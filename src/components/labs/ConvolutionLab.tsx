import { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { LabShell } from './LabShell';

const PRESETS: Record<string, number[][]> = {
  Edge: [
    [0, 0, 1, 1, 0, 0], [0, 0, 1, 1, 0, 0], [0, 0, 1, 1, 0, 0],
    [0, 0, 1, 1, 0, 0], [0, 0, 1, 1, 0, 0], [0, 0, 1, 1, 0, 0],
  ],
  Cross: [
    [0, 0, 1, 1, 0, 0], [0, 0, 1, 1, 0, 0], [1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1], [0, 0, 1, 1, 0, 0], [0, 0, 1, 1, 0, 0],
  ],
  Seven: [
    [1, 1, 1, 1, 1, 0], [0, 0, 0, 0, 1, 0], [0, 0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0, 0], [0, 1, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0],
  ],
};
const KERNELS: Record<string, number[][]> = {
  'Vertical Edge': [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]],
  'Horizontal': [[-1, -1, -1], [0, 0, 0], [1, 1, 1]],
  'Sharpen': [[0, -1, 0], [-1, 5, -1], [0, -1, 0]],
};

export function ConvolutionLab() {
  const [grid, setGrid] = useState<number[][]>(PRESETS.Edge);
  const [kernelName, setKernelName] = useState('Vertical Edge');
  const [idx, setIdx] = useState(5);
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    if (!scanning) return;
    const id = window.setInterval(() => setIdx((p) => (p + 1) % 16), 520);
    return () => window.clearInterval(id);
  }, [scanning]);

  const pos: [number, number] = [Math.floor(idx / 4), idx % 4];
  const kernel = KERNELS[kernelName];
  const featureMap = useMemo(() => Array.from({ length: 4 }, (_, r) =>
    Array.from({ length: 4 }, (_, c) => {
      let s = 0;
      for (let u = 0; u < 3; u++) for (let v = 0; v < 3; v++) s += grid[r + u][c + v] * kernel[u][v];
      return s;
    }),
  ), [grid, kernel]);

  const pooled = [0, 2].map((r) => [0, 2].map((c) => Math.max(featureMap[r][c], featureMap[r][c + 1], featureMap[r + 1][c], featureMap[r + 1][c + 1])));

  return (
    <LabShell
      title="Watch the 3×3 Lens Scan Your Drawing Live"
      kpis={[
        { label: 'Match Score', value: `${featureMap[pos[0]][pos[1]] > 0 ? '+' : ''}${featureMap[pos[0]][pos[1]]}` },
        { label: 'Patch', value: `(${pos[0]}, ${pos[1]})` },
      ]}
      caption="Tap any 6×6 pixel to draw or switch kernels — the lens slides across automatically."
      controls={
        <>
          <div className="segmented" role="group" aria-label="Kernel preset">
            {Object.keys(KERNELS).map((k) => (
              <button key={k} type="button" className="seg-btn" aria-pressed={kernelName === k} onClick={() => setKernelName(k)}>{k}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-accent btn-sm" onClick={() => setScanning((s) => !s)}>
              {scanning ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />} {scanning ? 'Pause Scan' : 'Auto Scan'}
            </button>
            {Object.keys(PRESETS).map((p) => (
              <button key={p} type="button" className="btn btn-secondary btn-sm" onClick={() => setGrid(PRESETS[p])}>{p}</button>
            ))}
          </div>
        </>
      }
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 11.5rem), 1fr))', gap: '0.85rem', alignItems: 'center' }}>
        <div className="lab-panel" style={{ textAlign: 'center' }}>
          <div className="lab-panel-label">6×6 Input (Tap Pixels)</div>
          <div className="pixel-grid">
            {grid.map((row, r) => row.map((v, c) => {
              const inWin = r >= pos[0] && r < pos[0] + 3 && c >= pos[1] && c < pos[1] + 3;
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  className="pixel-cell"
                  onClick={() => setGrid((prev) => prev.map((rw, ri) => (ri === r ? rw.map((val, ci) => (ci === c ? (val ? 0 : 1) : val)) : rw)))}
                  style={{
                    background: v ? 'var(--ink)' : 'var(--bg-stage)',
                    color: v ? 'var(--bg-canvas)' : 'var(--ink-muted)',
                    borderColor: inWin ? '#E11D48' : 'var(--border)',
                    borderWidth: inWin ? 3 : 1.5,
                  }}
                >
                  {v}
                </button>
              );
            }))}
          </div>
        </div>
        <div className="lab-panel" style={{ textAlign: 'center' }}>
          <div className="lab-panel-label">4×4 Feature Map</div>
          <div className="matrix-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            {featureMap.map((row, r) => row.map((v, c) => (
              <button
                key={`${r}-${c}`}
                type="button"
                className="matrix-cell"
                onClick={() => { setScanning(false); setIdx(r * 4 + c); }}
                style={{
                  background: v > 0 ? `color-mix(in oklab, var(--accent) ${Math.min(82, Math.abs(v) * 24)}%, var(--bg-surface))` : v < 0 ? `color-mix(in oklab, #E11D48 ${Math.min(72, Math.abs(v) * 22)}%, var(--bg-surface))` : 'var(--bg-stage)',
                  borderColor: r === pos[0] && c === pos[1] ? 'var(--ink)' : 'var(--border)',
                  borderWidth: r === pos[0] && c === pos[1] ? 3 : 1.5,
                }}
              >
                {v > 0 ? `+${v}` : v}
              </button>
            )))}
          </div>
        </div>
        <div className="lab-panel" style={{ textAlign: 'center' }}>
          <div className="lab-panel-label">2×2 Max Pool</div>
          <div className="matrix-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', maxInlineSize: '9rem' }}>
            {pooled.map((row, r) => row.map((v, c) => (
              <div key={`${r}-${c}`} className="matrix-cell" style={{ background: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)', fontSize: '1.05rem' }}>
                {v}
              </div>
            )))}
          </div>
        </div>
      </div>
    </LabShell>
  );
}
