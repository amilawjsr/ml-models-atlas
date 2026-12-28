import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Pause, Play } from 'lucide-react';
import { prepCanvas, useCanvasSize } from '../../hooks/useCanvasSize';
import { LabShell } from './LabShell';

export function GenerativeLab({ mode }: { mode: 'vae' | 'gan' | 'diffusion' }) {
  if (mode === 'gan') return <GanLab />;
  if (mode === 'diffusion') return <DiffusionLab />;
  return <VaeLab />;
}

function VaeLab() {
  const [z, setZ] = useState({ x: 0.25, y: -0.15 });
  const [wrapRef, size] = useCanvasSize();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepCanvas(canvas, size);
    if (!ctx) return;
    const { width: w, height: h } = size;
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.min(w, h) * 0.55);
    grad.addColorStop(0, 'rgba(217, 119, 6, 0.28)');
    grad.addColorStop(1, 'rgba(8, 145, 178, 0.08)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Draw generated organic lotus/wave centered at right or whole canvas
    const petals = Math.max(3, Math.round(5 + z.x * 3));
    const amp = 0.22 + (z.y + 1) * 0.14;
    const cx = w / 2, cy = h / 2, baseR = Math.min(w, h) * 0.26;
    ctx.beginPath();
    for (let i = 0; i <= 180; i++) {
      const a = (i / 180) * Math.PI * 2;
      const r = baseR * (1 + amp * Math.cos(petals * a + z.x * 1.4));
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(217, 119, 6, 0.28)';
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 3.5;
    ctx.fill();
    ctx.stroke();

    // Pointer indicator
    const px = ((z.x + 1) / 2) * w;
    const py = ((1 - z.y) / 2) * h;
    ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#E11D48'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.fill(); ctx.stroke();
  }, [z, size]);

  return (
    <LabShell
      title="Drag Anywhere in Latent Space to Morph Output"
      kpis={[{ label: 'z₁', value: z.x.toFixed(2) }, { label: 'z₂', value: z.y.toFixed(2) }]}
      caption="Smooth latent space means every point between two shapes decodes into a coherent hybrid."
    >
      <div ref={wrapRef} className="lab-canvas-frame">
        <canvas
          ref={canvasRef}
          style={{ cursor: 'crosshair' }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setZ({ x: +(((e.clientX - rect.left) / rect.width) * 2 - 1).toFixed(2), y: +(-(((e.clientY - rect.top) / rect.height) * 2 - 1)).toFixed(2) });
          }}
          aria-label="Interactive VAE 2D latent morph canvas"
        />
      </div>
    </LabShell>
  );
}

function GanLab() {
  const [step, setStep] = useState(50);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setStep((s) => (s >= 100 ? (setPlaying(false), 100) : s + 2)), 60);
    return () => window.clearInterval(id);
  }, [playing]);

  const progress = step / 100;
  const fakeMu = 2.0 + progress * 3.0;
  const fakeSd = 1.45 - progress * 0.5;
  const dProb = 0.5 + (1 - progress) * 0.42;
  const w = 420, h = 210, m = { t: 18, r: 16, b: 26, l: 16 };
  const xs = d3.scaleLinear().domain([0, 9]).range([m.l, w - m.r]);
  const ys = d3.scaleLinear().domain([0, 0.48]).range([h - m.b, m.t]);
  const gauss = (x: number, mu: number, sd: number) => Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
  const area = (mu: number, sd: number) => d3.area<number>().x((x) => xs(x)).y0(h - m.b).y1((x) => ys(gauss(x, mu, sd))).curve(d3.curveBasis)(d3.range(0, 9.1, 0.15)) ?? '';

  return (
    <LabShell
      title="Forger Chasing Real Data → 50/50 Equilibrium"
      kpis={[{ label: 'Training', value: `${step}%` }, { label: 'Critic D(fake)', value: dProb.toFixed(2) }]}
      caption="Hit Play Training: fakes slide onto the real curve until the Detective can only coin-flip (0.50)."
      controls={
        <>
          <div className="control-group">
            <label className="control-label" htmlFor="gan-s"><span>Training Progress</span><span className="control-value">{step}%</span></label>
            <input id="gan-s" type="range" min={0} max={100} step={2} value={step} onChange={(e) => { setPlaying(false); setStep(Number(e.target.value)); }} />
          </div>
          <button type="button" className="btn btn-accent btn-sm" onClick={() => { if (step >= 100) setStep(0); setPlaying((p) => !p); }}>
            {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />} {playing ? 'Pause' : 'Play Training'}
          </button>
        </>
      }
    >
      <svg className="lab-svg" viewBox={`0 0 ${w} ${h}`} style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }} role="img" aria-label="GAN real versus fake curves">
        <path d={area(5.0, 0.95)} fill="#059669" fillOpacity={0.2} stroke="#059669" strokeWidth={3.5} />
        <path d={area(fakeMu, fakeSd)} fill="#D97706" fillOpacity={0.2} stroke="#D97706" strokeWidth={3.5} strokeDasharray="7 5" />
      </svg>
    </LabShell>
  );
}

type DiffShape = 'spiral' | 'rings' | 'heart';

function DiffusionLab() {
  const [shape, setShape] = useState<DiffShape>('spiral');
  const [t, setT] = useState(18);
  const [playing, setPlaying] = useState(false);
  const [wrapRef, size] = useCanvasSize();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const particles = useMemo(() => {
    const count = 160;
    return Array.from({ length: count }, (_, i) => {
      const u = i / count;
      let cx = 0, cy = 0;
      if (shape === 'spiral') {
        const a = u * Math.PI * 4.5;
        const r = 0.18 + u * 0.78;
        cx = Math.cos(a) * r; cy = Math.sin(a) * r;
      } else if (shape === 'rings') {
        const ring = i % 2 === 0 ? 0.9 : 0.46;
        const a = u * Math.PI * 2;
        cx = Math.cos(a) * ring; cy = Math.sin(a) * ring;
      } else {
        const a = u * Math.PI * 2;
        cx = (16 * Math.sin(a) ** 3) / 18;
        cy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 18;
      }
      return { cx, cy, nx: Math.sin(i * 12.9898) * 1.45, ny: Math.cos(i * 78.233) * 1.15 };
    });
  }, [shape]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setT((prev) => (prev <= 0 ? (setPlaying(false), 0) : prev - 1)), 45);
    return () => window.clearInterval(id);
  }, [playing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepCanvas(canvas, size);
    if (!ctx) return;
    const { width: w, height: h } = size;
    const midX = w / 2, midY = h / 2, sc = Math.min(w, h) * 0.42;
    const alpha = t / 50;
    ctx.clearRect(0, 0, w, h);

    particles.forEach((p, i) => {
      const x = p.cx * (1 - alpha) + p.nx * alpha;
      const y = p.cy * (1 - alpha) + p.ny * alpha;
      const px = midX + x * sc, py = midY + y * sc;
      const tx = midX + p.cx * sc, ty = midY + p.cy * sc;

      if (t > 2 && t < 48 && i % 4 === 0) {
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (tx - px) * 0.28, py + (ty - py) * 0.28);
        ctx.strokeStyle = 'rgba(8, 145, 178, 0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(px, py, alpha < 0.25 ? 4.5 : 3.6, 0, Math.PI * 2);
      ctx.fillStyle = alpha < 0.35 ? '#D97706' : (i % 2 === 0 ? '#0284C7' : '#64748B');
      ctx.fill();
    });
  }, [t, particles, size]);

  return (
    <LabShell
      title="160-Particle Reverse Diffusion Denoiser"
      kpis={[{ label: 'Step t', value: `${t}/50` }, { label: 'Noise', value: `${Math.round((t / 50) * 100)}%` }]}
      caption="Pick a target shape and press Play to watch noisy dots glide down score vectors into crisp geometry."
      controls={
        <>
          <div className="segmented" role="group" aria-label="Target shape">
            {(['spiral', 'rings', 'heart'] as DiffShape[]).map((s) => (
              <button key={s} type="button" className="seg-btn" aria-pressed={shape === s} onClick={() => { setShape(s); setT(42); }}>
                {s[0].toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="diff-t"><span>Timestep (t)</span><span className="control-value">{t}</span></label>
            <input id="diff-t" type="range" min={0} max={50} step={1} value={t} onChange={(e) => { setPlaying(false); setT(Number(e.target.value)); }} />
          </div>
          <button type="button" className="btn btn-accent btn-sm" onClick={() => { if (t === 0) setT(50); setPlaying((p) => !p); }}>
            {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />} {playing ? 'Pause' : 'Play'}
          </button>
        </>
      }
    >
      <div ref={wrapRef} className="lab-canvas-frame">
        <canvas ref={canvasRef} aria-label="160 particle reverse diffusion animation" />
      </div>
    </LabShell>
  );
}
