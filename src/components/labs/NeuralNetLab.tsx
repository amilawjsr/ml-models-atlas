import { useMemo, useState } from 'react';
import { LabShell } from './LabShell';

const XOR_DATA = [
  { x: -1, y: -1, c: 0 }, { x: -0.7, y: -0.8, c: 0 }, { x: 1, y: 1, c: 0 }, { x: 0.7, y: 0.85, c: 0 },
  { x: -1, y: 1, c: 1 }, { x: -0.8, y: 0.75, c: 1 }, { x: 1, y: -1, c: 1 }, { x: 0.75, y: -0.8, c: 1 },
];

export function NeuralNetLab() {
  const [activation, setActivation] = useState<'linear' | 'relu'>('relu');
  const [neurons, setNeurons] = useState(4);
  const [pulsePhase, setPulsePhase] = useState<'forward' | 'backprop'>('forward');

  const grid = useMemo(() => {
    const cells: { x: number; y: number; p: number }[] = [];
    for (let ix = 0; ix < 15; ix++) {
      for (let iy = 0; iy < 15; iy++) {
        const x = (ix / 14) * 2.6 - 1.3;
        const y = (iy / 14) * 2.6 - 1.3;
        let p = 0.5;
        if (activation === 'linear') {
          p = 1 / (1 + Math.exp(-(x * 0.5 + y * 0.35)));
        } else {
          // Hand-tuned ReLU hidden representation approximating XOR cleanly
          const h1 = Math.max(0, x - y + 0.15);
          const h2 = Math.max(0, y - x + 0.15);
          const strength = neurons >= 4 ? 3.8 : 2.3;
          p = 1 / (1 + Math.exp(-(strength * (h1 + h2) - 2.3)));
        }
        cells.push({ x: ix, y: iy, p });
      }
    }
    return cells;
  }, [activation, neurons]);

  const acc = activation === 'relu' ? '8/8 (100%)' : '4/8 (Linear fails XOR!)';
  const hiddenYs = Array.from({ length: neurons }, (_, i) => 28 + (i * 154) / Math.max(1, neurons - 1));

  return (
    <LabShell
      title="Why Hidden Layers Need ReLU to Solve XOR"
      kpis={[
        { label: 'Activation', value: activation === 'relu' ? 'ReLU (Folded)' : 'Linear (Flat)' },
        { label: 'XOR Score', value: acc },
      ]}
      caption="Switch Linear vs ReLU: stacking flat linear layers can never draw a curved boundary around opposite XOR corners."
      controls={
        <>
          <div className="segmented" role="group" aria-label="Activation function">
            <button type="button" className="seg-btn" aria-pressed={activation === 'linear'} onClick={() => setActivation('linear')}>Linear (No Bend)</button>
            <button type="button" className="seg-btn" aria-pressed={activation === 'relu'} onClick={() => setActivation('relu')}>ReLU (Bends Space)</button>
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="mlp-n">
              <span>Hidden Neurons</span>
              <span className="control-value">{neurons}</span>
            </label>
            <input id="mlp-n" type="range" min={2} max={6} step={1} value={neurons} onChange={(e) => setNeurons(Number(e.target.value))} />
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setPulsePhase((p) => (p === 'forward' ? 'backprop' : 'forward'))}
          >
            Signal: {pulsePhase === 'forward' ? 'Forward →' : '← Backprop Error'}
          </button>
        </>
      }
    >
      <div className="lab-dual-grid">
        <div className="lab-panel">
          <div className="lab-panel-label">Network Graph ({pulsePhase === 'forward' ? 'Inputs → Output' : 'Error Gradients ←'})</div>
          <svg className="lab-svg" viewBox="0 0 260 210" role="img" aria-label="Multi-layer perceptron architecture diagram">
            {[65, 145].map((iy, ii) =>
              hiddenYs.map((hy, hi) => (
                <line
                  key={`${ii}-${hi}`}
                  x1={42}
                  y1={iy}
                  x2={130}
                  y2={hy}
                  stroke={pulsePhase === 'backprop' ? 'var(--p-seq)' : 'var(--accent)'}
                  strokeOpacity={0.55}
                  strokeWidth={pulsePhase === 'backprop' ? 2.2 : 1.6}
                  strokeDasharray={pulsePhase === 'backprop' ? '4 3' : undefined}
                />
              )),
            )}
            {hiddenYs.map((hy, hi) => (
              <line
                key={`o-${hi}`}
                x1={130}
                y1={hy}
                x2={218}
                y2={105}
                stroke={pulsePhase === 'backprop' ? 'var(--p-seq)' : 'var(--accent)'}
                strokeOpacity={0.65}
                strokeWidth={2}
              />
            ))}
            {[65, 145].map((iy, i) => (
              <g key={`in-${i}`}>
                <circle cx={42} cy={iy} r={14} fill="var(--bg-surface)" stroke="var(--ink)" strokeWidth={2.5} />
                <text x={42} y={iy + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink)">x{i + 1}</text>
              </g>
            ))}
            {hiddenYs.map((hy, i) => (
              <circle key={`h-${i}`} cx={130} cy={hy} r={11} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={2.5} />
            ))}
            <circle cx={218} cy={105} r={16} fill="var(--accent)" />
            <text x={218} y={109} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--bg-canvas)">ŷ</text>
          </svg>
        </div>

        <div className="lab-panel">
          <div className="lab-panel-label">Learned Decision Surface</div>
          <svg className="lab-svg" viewBox="0 0 210 210" role="img" aria-label="XOR classification boundary heatmap">
            {grid.map((c, idx) => (
              <rect
                key={idx}
                x={c.x * 14}
                y={(14 - c.y) * 14}
                width={14}
                height={14}
                fill={c.p >= 0.5 ? 'var(--accent)' : 'var(--p-unsup)'}
                fillOpacity={0.18 + Math.abs(c.p - 0.5) * 0.9}
              />
            ))}
            {XOR_DATA.map((p, i) => (
              <circle
                key={i}
                cx={((p.x + 1.3) / 2.6) * 210}
                cy={((1.3 - p.y) / 2.6) * 210}
                r={7}
                fill={p.c === 1 ? 'var(--accent)' : 'var(--p-unsup)'}
                stroke="var(--bg-surface)"
                strokeWidth={2.2}
              />
            ))}
          </svg>
        </div>
      </div>
    </LabShell>
  );
}
