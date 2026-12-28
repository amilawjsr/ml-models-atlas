import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { prepCanvas, useCanvasSize } from '../../hooks/useCanvasSize';
import { LabShell } from './LabShell';

interface Sample { x: number; y: number; t: number; }
const XOR_SAMPLES: Sample[] = [
  { x: -0.75, y: -0.75, t: 0 }, { x: -0.55, y: -0.82, t: 0 }, { x: 0.72, y: 0.76, t: 0 }, { x: 0.56, y: 0.84, t: 0 },
  { x: -0.74, y: 0.74, t: 1 }, { x: -0.56, y: 0.82, t: 1 }, { x: 0.74, y: -0.72, t: 1 }, { x: 0.58, y: -0.8, t: 1 },
];

function initWeights() {
  const rand = (s: number) => (Math.random() * 2 - 1) * s;
  return {
    w1: [rand(1.4), rand(1.4), rand(1.4), rand(1.4)],
    w2: [rand(1.4), rand(1.4), rand(1.4), rand(1.4)],
    b1: [rand(0.4), rand(0.4), rand(0.4), rand(0.4)],
    wo: [rand(1.4), rand(1.4), rand(1.4), rand(1.4)],
    bo: 0,
  };
}

export function NeuralNetLab() {
  const [activation, setActivation] = useState<'linear' | 'relu'>('relu');
  const [playing, setPlaying] = useState(true);
  const [epoch, setEpoch] = useState(0);
  const [loss, setLoss] = useState(0.69);
  const weightsRef = useRef(initWeights());
  const [wrapRef, size] = useCanvasSize();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const act = (z: number) => (activation === 'relu' ? Math.max(0, z) : z);
  const dAct = (z: number) => (activation === 'relu' ? (z > 0 ? 1 : 0) : 1);
  const sig = (z: number) => 1 / (1 + Math.exp(-Math.max(-12, Math.min(12, z))));

  const forward = (x: number, y: number) => {
    const wt = weightsRef.current;
    const z = [0, 1, 2, 3].map((i) => wt.w1[i] * x + wt.w2[i] * y + wt.b1[i]);
    const h = z.map(act);
    const out = wt.bo + h.reduce((acc, v, i) => acc + v * wt.wo[i], 0);
    return { z, h, p: sig(out) };
  };

  const reset = (nextAct?: 'linear' | 'relu') => {
    if (nextAct) setActivation(nextAct);
    weightsRef.current = initWeights();
    setEpoch(0);
    setLoss(0.69);
    setPlaying(true);
  };

  useEffect(() => {
    let raf = 0;
    let ep = epoch;
    const step = () => {
      if (playing && ep < 450) {
        const wt = weightsRef.current;
        const lr = 0.08;
        let totLoss = 0;
        for (let iter = 0; iter < 3; iter++) {
          totLoss = 0;
          for (const s of XOR_SAMPLES) {
            const { z, h, p } = forward(s.x, s.y);
            totLoss += -(s.t * Math.log(p + 1e-6) + (1 - s.t) * Math.log(1 - p + 1e-6));
            const dzOut = p - s.t;
            for (let i = 0; i < 4; i++) {
              const dh = dzOut * wt.wo[i] * dAct(z[i]);
              wt.wo[i] -= lr * dzOut * h[i];
              wt.w1[i] -= lr * dh * s.x;
              wt.w2[i] -= lr * dh * s.y;
              wt.b1[i] -= lr * dh;
            }
            wt.bo -= lr * dzOut;
          }
          ep++;
        }
        setEpoch(ep);
        setLoss(totLoss / XOR_SAMPLES.length);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = prepCanvas(canvas, size);
        if (ctx) {
          const { width: w, height: h } = size;
          const cell = 8;
          for (let px = 0; px < w; px += cell) {
            for (let py = 0; py < h; py += cell) {
              const x = (px / w) * 2.4 - 1.2;
              const y = (1 - py / h) * 2.4 - 1.2;
              const { p } = forward(x, y);
              ctx.fillStyle = `rgba(${Math.round(p * 2 + (1 - p) * 225)},${Math.round(p * 132 + (1 - p) * 29)},${Math.round(p * 199 + (1 - p) * 72)}, ${0.14 + Math.abs(p - 0.5) * 0.55})`;
              ctx.fillRect(px, py, cell, cell);
            }
          }
          XOR_SAMPLES.forEach((s) => {
            const sx = ((s.x + 1.2) / 2.4) * w;
            const sy = ((1.2 - s.y) / 2.4) * h;
            ctx.beginPath(); ctx.arc(sx, sy, 9, 0, Math.PI * 2);
            ctx.fillStyle = s.t ? '#0284C7' : '#E11D48';
            ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.fill(); ctx.stroke();
          });
        }
      }
      if (playing && ep < 450) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, activation, size]);

  return (
    <LabShell
      title="Live Training Neural Net on XOR (Real Backprop!)"
      kpis={[
        { label: 'Epoch', value: `${epoch}` },
        { label: 'Loss', value: loss.toFixed(2) },
      ]}
      caption="Watch real gradient descent bend the decision field live. Switch to Linear to prove flat layers stay stuck near 0.69 loss."
      controls={
        <>
          <div className="segmented" role="group" aria-label="Activation function">
            <button type="button" className="seg-btn" aria-pressed={activation === 'linear'} onClick={() => reset('linear')}>Linear (Fails)</button>
            <button type="button" className="seg-btn" aria-pressed={activation === 'relu'} onClick={() => reset('relu')}>ReLU (Learns XOR!)</button>
          </div>
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <button type="button" className="btn btn-accent btn-sm" onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />} {playing ? 'Pause' : 'Train'}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => reset()}>
              <RotateCcw size={15} aria-hidden="true" /> Reset
            </button>
          </div>
        </>
      }
    >
      <div ref={wrapRef} className="lab-canvas-frame">
        <canvas ref={canvasRef} aria-label="Live training MLP XOR decision boundary" />
      </div>
    </LabShell>
  );
}
