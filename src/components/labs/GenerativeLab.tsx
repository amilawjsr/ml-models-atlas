import { useEffect, useMemo, useState } from 'react';
import * as d3 from 'd3';
import { Play, Pause } from 'lucide-react';
import { LabShell } from './LabShell';

export function GenerativeLab({ mode }: { mode: 'vae' | 'gan' | 'diffusion' }) {
  if (mode === 'gan') return <GanLab />;
  if (mode === 'diffusion') return <DiffusionLab />;
  return <VaeLab />;
}

function VaeLab() {
  const [z1, setZ1] = useState(0.2);
  const [z2, setZ2] = useState(-0.1);

  const wavePath = useMemo(() => {
    const freq = 1.6 + (z1 + 1) * 1.4;
    const amp = 28 + (z2 + 1) * 20;
    const pts = d3.range(0, 220, 4).map((x) => {
      const t = x / 220;
      const y = 70 + Math.sin(t * Math.PI * 2 * freq) * amp * Math.cos(t * Math.PI * (0.4 + z2 * 0.35));
      return [14 + x, y] as [number, number];
    });
    return d3.line().curve(d3.curveBasis)(pts) ?? '';
  }, [z1, z2]);

  return (
    <LabShell
      title="Explore the Smooth 2D Latent Space Pad"
      kpis={[
        { label: 'z₁ (Frequency)', value: z1.toFixed(2) },
        { label: 'z₂ (Amplitude)', value: z2.toFixed(2) },
      ]}
      caption="Tap or drag inside the 2D latent space: every point decodes smoothly into a coherent waveform with zero broken dead zones."
    >
      <div className="lab-dual-grid">
        <div className="lab-panel">
          <div className="lab-panel-label">Latent Coordinates (z₁, z₂) — Tap Pad</div>
          <svg
            className="lab-svg"
            viewBox="0 0 220 150"
            style={{ cursor: 'crosshair', maxInlineSize: '18rem', marginInline: 'auto' }}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
              const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
              setZ1(Math.max(-1, Math.min(1, +nx.toFixed(2))));
              setZ2(Math.max(-1, Math.min(1, +(-ny).toFixed(2))));
            }}
            role="img"
            aria-label="2D VAE latent space pad"
          >
            <rect width={220} height={150} rx={10} fill="var(--bg-subtle)" stroke="var(--border)" />
            <circle cx={110} cy={75} r={48} fill="var(--accent)" fillOpacity={0.12} stroke="var(--accent)" strokeDasharray="4 3" />
            <circle cx={110} cy={75} r={24} fill="var(--accent)" fillOpacity={0.18} />
            <circle cx={110 + z1 * 88} cy={75 - z2 * 56} r={9} fill="var(--accent)" stroke="var(--bg-surface)" strokeWidth={2.5} />
          </svg>
        </div>
        <div className="lab-panel">
          <div className="lab-panel-label">Decoded Output Sample x̂ = Dec(z)</div>
          <svg className="lab-svg" viewBox="0 0 250 140" role="img" aria-label="Decoded smooth waveform">
            <path d={wavePath} fill="none" stroke="var(--accent)" strokeWidth={4} strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </LabShell>
  );
}

function GanLab() {
  const [step, setStep] = useState(55);
  const progress = step / 100;
  const fakeMu = 2.0 + progress * 3.0;
  const fakeSd = 1.5 - progress * 0.55;
  const dProb = 0.5 + (1 - progress) * 0.42;

  const w = 520, h = 230, m = { t: 20, r: 20, b: 32, l: 24 };
  const xs = d3.scaleLinear().domain([0, 9]).range([m.l, w - m.r]);
  const ys = d3.scaleLinear().domain([0, 0.5]).range([h - m.b, m.t]);
  const gauss = (x: number, mu: number, sd: number) => Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
  const realPath = d3.line().curve(d3.curveBasis)(d3.range(0, 9.1, 0.15).map((x) => [xs(x), ys(gauss(x, 5.0, 0.95))])) ?? '';
  const fakePath = d3.line().curve(d3.curveBasis)(d3.range(0, 9.1, 0.15).map((x) => [xs(x), ys(gauss(x, fakeMu, fakeSd))])) ?? '';

  return (
    <LabShell
      title="Forger (Generator) Chasing Real Data Distribution"
      kpis={[
        { label: 'Training Step', value: `${step}%` },
        { label: 'Critic D(fake)', value: dProb.toFixed(2) },
      ]}
      caption="Slide Training forward: Generator fakes slide onto the real curve until the Detective can only guess 0.50 (coin flip)."
      controls={
        <div className="control-group">
          <label className="control-label" htmlFor="gan-step">
            <span>Adversarial Training Progress</span>
            <span className="control-value">{step}%</span>
          </label>
          <input id="gan-step" type="range" min={0} max={100} step={2} value={step} onChange={(e) => setStep(Number(e.target.value))} />
        </div>
      }
    >
      <svg className="lab-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="GAN real versus fake distributions converging">
        <path d={realPath} fill="none" stroke="var(--p-trees)" strokeWidth={3.2} />
        <path d={fakePath} fill="none" stroke="var(--accent)" strokeWidth={3.2} strokeDasharray="7 4" />
        <text x={xs(5.0)} y={26} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--p-trees)">Real Data</text>
        <text x={xs(fakeMu)} y={48} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--accent)">Generator Fake</text>
      </svg>
    </LabShell>
  );
}

// Deterministic seeded particles for smooth denoising
const DIFF_PARTICLES = d3.range(0, 90).map((i) => {
  const a = (i / 90) * Math.PI * 4;
  const r = 0.25 + (i / 90) * 1.15;
  const cleanX = Math.cos(a) * r;
  const cleanY = Math.sin(a) * r;
  const noiseX = Math.sin(i * 12.9898) * 1.45;
  const noiseY = Math.cos(i * 78.233) * 1.2;
  return { cleanX, cleanY, noiseX, noiseY };
});

function DiffusionLab() {
  const [t, setT] = useState(28); // 50 = pure noise, 0 = crisp spiral
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setT((prev) => {
        if (prev <= 0) { setPlaying(false); return 0; }
        return prev - 1;
      });
    }, 55);
    return () => window.clearInterval(id);
  }, [playing]);

  const alpha = t / 50;
  const w = 520, h = 260, cx = w / 2, cy = h / 2, s = 82;

  return (
    <LabShell
      title="Reverse Denoising (t = 50 Static → t = 0 Clean Spiral)"
      kpis={[
        { label: 'Timestep t', value: `${t} / 50` },
        { label: 'Noise Mix', value: `${Math.round(alpha * 100)}%` },
      ]}
      caption="Hit Play Reverse Diffusion to watch noisy particles glide along tiny score arrows back into crisp structure."
      controls={
        <>
          <div className="control-group">
            <label className="control-label" htmlFor="diff-t">
              <span>Noise Timestep (t)</span>
              <span className="control-value">t = {t}</span>
            </label>
            <input id="diff-t" type="range" min={0} max={50} step={1} value={t} onChange={(e) => { setPlaying(false); setT(Number(e.target.value)); }} />
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              if (t === 0) setT(50);
              setPlaying((p) => !p);
            }}
          >
            {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            {playing ? 'Pause' : 'Play Reverse Diffusion'}
          </button>
        </>
      }
    >
      <svg className="lab-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Particles denoising into a clean spiral">
        {DIFF_PARTICLES.map((p, i) => {
          const x = p.cleanX * (1 - alpha) + p.noiseX * alpha;
          const y = p.cleanY * (1 - alpha) + p.noiseY * alpha;
          const nx = cx + x * s;
          const ny = cy + y * s;
          const tx = cx + p.cleanX * s;
          const ty = cy + p.cleanY * s;
          return (
            <g key={i}>
              {t > 2 && t < 48 && i % 3 === 0 && (
                <line x1={nx} y1={ny} x2={nx + (tx - nx) * 0.22} y2={ny + (ty - ny) * 0.22} stroke="var(--p-unsup)" strokeOpacity={0.55} strokeWidth={1.5} />
              )}
              <circle cx={nx} cy={ny} r={4.2} fill={alpha < 0.3 ? 'var(--accent)' : 'var(--ink)'} fillOpacity={0.85} />
            </g>
          );
        })}
      </svg>
    </LabShell>
  );
}
