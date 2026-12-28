import { useMemo, useState } from 'react';
import { LabShell } from './LabShell';

const PRESETS: Record<string, number[][]> = {
  Edge: [
    [0, 0, 1, 1, 0, 0],
    [0, 0, 1, 1, 0, 0],
    [0, 0, 1, 1, 0, 0],
    [0, 0, 1, 1, 0, 0],
    [0, 0, 1, 1, 0, 0],
    [0, 0, 1, 1, 0, 0],
  ],
  Cross: [
    [0, 0, 1, 1, 0, 0],
    [0, 0, 1, 1, 0, 0],
    [1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1],
    [0, 0, 1, 1, 0, 0],
    [0, 0, 1, 1, 0, 0],
  ],
  Digit7: [
    [1, 1, 1, 1, 1, 0],
    [0, 0, 0, 0, 1, 0],
    [0, 0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0, 0],
    [0, 1, 0, 0, 0, 0],
    [0, 1, 0, 0, 0, 0],
  ],
};

const KERNELS: Record<string, number[][]> = {
  'Vertical Edge': [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]],
  'Horizontal Edge': [[-1, -1, -1], [0, 0, 0], [1, 1, 1]],
  'Sharpen': [[0, -1, 0], [-1, 5, -1], [0, -1, 0]],
};

export function ConvolutionLab() {
  const [grid, setGrid] = useState<number[][]>(PRESETS.Edge);
  const [kernelName, setKernelName] = useState<string>('Vertical Edge');
  const [pos, setPos] = useState<[number, number]>([1, 1]);

  const kernel = KERNELS[kernelName];
  const featureMap = useMemo(() => {
    const out: number[][] = [];
    for (let r = 0; r < 4; r++) {
      const row: number[] = [];
      for (let c = 0; c < 4; c++) {
        let sum = 0;
        for (let u = 0; u < 3; u++) {
          for (let v = 0; v < 3; v++) {
            sum += grid[r + u][c + v] * kernel[u][v];
          }
        }
        row.push(sum);
      }
      out.push(row);
    }
    return out;
  }, [grid, kernel]);

  const pooled = useMemo(() => {
    return [0, 2].map((r) =>
      [0, 2].map((c) => Math.max(featureMap[r][c], featureMap[r][c + 1], featureMap[r + 1][c], featureMap[r + 1][c + 1])),
    );
  }, [featureMap]);

  const togglePixel = (r: number, c: number) => {
    setGrid((prev) => prev.map((row, ri) => (ri === r ? row.map((val, ci) => (ci === c ? (val ? 0 : 1) : val)) : row)));
  };

  const activeScore = featureMap[pos[0]][pos[1]];

  return (
    <LabShell
      title="Tap Pixels to Draw — Slide the 3×3 Filter Lens"
      kpis={[
        { label: 'Active Dot', value: `${activeScore}` },
        { label: 'Window', value: `(${pos[0]}, ${pos[1]})` },
      ]}
      caption="Tap any 6×6 pixel to toggle it on/off, or tap any 4×4 Feature Map cell to inspect the exact 3×3 match score."
      controls={
        <>
          <div className="segmented" role="group" aria-label="Filter kernel">
            {Object.keys(KERNELS).map((name) => (
              <button key={name} type="button" className="seg-btn" aria-pressed={kernelName === name} onClick={() => setKernelName(name)}>
                {name}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {Object.keys(PRESETS).map((p) => (
              <button key={p} type="button" className="btn btn-secondary btn-sm" onClick={() => setGrid(PRESETS[p])}>
                Preset: {p}
              </button>
            ))}
          </div>
        </>
      }
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 12rem), 1fr))', gap: '1rem', alignItems: 'center' }}>
        <div className="lab-panel" style={{ textAlign: 'center' }}>
          <div className="lab-panel-label">6×6 Input (Tap to Draw)</div>
          <div className="pixel-grid">
            {grid.map((row, r) =>
              row.map((val, c) => {
                const inWin = r >= pos[0] && r < pos[0] + 3 && c >= pos[1] && c < pos[1] + 3;
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    className="pixel-cell"
                    aria-label={`Pixel row ${r + 1} col ${c + 1} ${val ? 'on' : 'off'}`}
                    onClick={() => togglePixel(r, c)}
                    style={{
                      background: val ? 'var(--ink)' : 'var(--bg-surface)',
                      color: val ? 'var(--bg-canvas)' : 'var(--ink-muted)',
                      borderColor: inWin ? 'var(--accent)' : 'var(--border)',
                      borderWidth: inWin ? 2.5 : 1,
                    }}
                  >
                    {val}
                  </button>
                );
              }),
            )}
          </div>
        </div>

        <div className="lab-panel" style={{ textAlign: 'center' }}>
          <div className="lab-panel-label">4×4 Feature Map (Tap Window)</div>
          <div className="matrix-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            {featureMap.map((row, r) =>
              row.map((val, c) => {
                const selected = r === pos[0] && c === pos[1];
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    className="matrix-cell"
                    onClick={() => setPos([r, c])}
                    style={{
                      background: val > 0 ? `color-mix(in oklab, var(--accent) ${Math.min(85, Math.abs(val) * 24)}%, var(--bg-surface))` : val < 0 ? `color-mix(in oklab, var(--p-seq) ${Math.min(80, Math.abs(val) * 24)}%, var(--bg-surface))` : 'var(--bg-surface)',
                      borderColor: selected ? 'var(--ink)' : 'var(--border)',
                      borderWidth: selected ? 2.5 : 1,
                      color: 'var(--ink)',
                    }}
                  >
                    {val > 0 ? `+${val}` : val}
                  </button>
                );
              }),
            )}
          </div>
        </div>

        <div className="lab-panel" style={{ textAlign: 'center' }}>
          <div className="lab-panel-label">2×2 Max Pool</div>
          <div className="matrix-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', maxInlineSize: '9rem' }}>
            {pooled.map((row, r) =>
              row.map((val, c) => (
                <div
                  key={`${r}-${c}`}
                  className="matrix-cell"
                  style={{
                    background: 'var(--accent-soft)',
                    borderColor: 'var(--accent)',
                    color: 'var(--accent)',
                    fontSize: '0.95rem',
                  }}
                >
                  {val}
                </div>
              )),
            )}
          </div>
        </div>
      </div>
    </LabShell>
  );
}
