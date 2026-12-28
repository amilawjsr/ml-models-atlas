import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { prepCanvas, useCanvasSize } from '../hooks/useCanvasSize';

type DemoId = 'attention' | 'diffusion' | 'neural';

const DEMO_META: { id: DemoId; label: string; hint: string }[] = [
  { id: 'attention', label: 'Attention', hint: 'Hover or tap tokens to redirect attention beams live' },
  { id: 'diffusion', label: 'Diffusion', hint: 'Pure noise sculpting into crisp twin rings in real time' },
  { id: 'neural', label: 'Neural XOR', hint: 'Non-linear ReLU space folding around opposite corners' },
];

export function HeroInteractiveStage({ theme }: { theme: 'light' | 'dark' }) {
  const [demo, setDemo] = useState<DemoId>('attention');
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [focusTok, setFocusTok] = useState(2);
  const [wrapRef, size] = useCanvasSize();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(0);

  useEffect(() => {
    let raf = 0;
    const render = () => {
      if (playing) phaseRef.current += 0.018;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = prepCanvas(canvas, size);
      if (!ctx) return;
      const { width: w, height: h } = size;
      const dark = theme === 'dark';
      ctx.clearRect(0, 0, w, h);

      // Clean luminous backdrop
      ctx.fillStyle = dark ? '#0D1424' : '#F8FAFC';
      ctx.fillRect(0, 0, w, h);

      const t = phaseRef.current;

      if (demo === 'attention') {
        const tokens = ['The', 'fox', 'it', 'was', 'fast'];
        const baseY = h * 0.72;
        const padX = Math.max(36, w * 0.11);
        const stepX = (w - padX * 2) / (tokens.length - 1);
        const activeIdx = focusTok;
        const weights = activeIdx === 2 ? [0.05, 0.78, 0.04, 0.03, 0.1] : [0.08, 0.25, 0.42, 0.15, 0.1];

        for (let i = 0; i < tokens.length; i++) {
          if (i === activeIdx) continue;
          const x1 = padX + activeIdx * stepX;
          const x2 = padX + i * stepX;
          const weight = weights[i];
          const midY = baseY - Math.max(46, Math.abs(x2 - x1) * 0.56);
          const pulse = 0.7 + 0.3 * Math.sin(t * 2.5 + i);

          ctx.beginPath();
          ctx.moveTo(x1, baseY - 18);
          ctx.quadraticCurveTo((x1 + x2) / 2, midY, x2, baseY - 18);
          ctx.strokeStyle = i === 1 && activeIdx === 2
            ? `rgba(225, 29, 72, ${0.88 * pulse})`
            : dark ? `rgba(56, 189, 248, ${Math.max(0.18, weight * 1.1)})` : `rgba(37, 99, 235, ${Math.max(0.15, weight * 1.0)})`;
          ctx.lineWidth = Math.max(2, weight * 14);
          ctx.lineCap = 'round';
          ctx.stroke();

          // Traveling packet dot along top beam
          const u = (t * 0.55 + i * 0.19) % 1;
          const px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * ((x1 + x2) / 2) + u * u * x2;
          const py = (1 - u) * (1 - u) * (baseY - 18) + 2 * (1 - u) * u * midY + u * u * (baseY - 18);
          if (weight > 0.08) {
            ctx.beginPath();
            ctx.arc(px, py, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = i === 1 ? '#E11D48' : '#0EA5E9';
            ctx.fill();
          }
        }

        // Token pills
        ctx.font = '700 14px Geist, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        tokens.forEach((tok, i) => {
          const x = padX + i * stepX;
          const pw = 58;
          const ph = 34;
          const isAct = i === activeIdx;
          ctx.fillStyle = isAct ? (dark ? '#FB7185' : '#E11D48') : (dark ? '#162033' : '#FFFFFF');
          ctx.strokeStyle = isAct ? 'transparent' : (dark ? 'rgba(248,250,252,0.16)' : 'rgba(15,23,42,0.14)');
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(x - pw / 2, baseY - ph / 2, pw, ph, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = isAct ? (dark ? '#090D16' : '#FFFFFF') : (dark ? '#F8FAFC' : '#0B1220');
          ctx.fillText(tok, x, baseY + 1);
        });
      } else if (demo === 'diffusion') {
        const cx = w / 2;
        const cy = h / 2;
        const radius = Math.min(w, h) * 0.34;
        const denoise = 0.5 + 0.5 * Math.cos(t * 0.9); // 0 = clean, 1 = noise
        const count = 110;
        for (let i = 0; i < count; i++) {
          const ring = i % 2 === 0 ? 1 : 0.54;
          const ang = (i / count) * Math.PI * 2 + t * 0.25;
          const cleanX = cx + Math.cos(ang) * radius * ring;
          const cleanY = cy + Math.sin(ang) * radius * ring;
          const noiseX = cx + Math.sin(i * 12.9898) * w * 0.42;
          const noiseY = cy + Math.cos(i * 78.233) * h * 0.4;
          const x = cleanX * (1 - denoise) + noiseX * denoise;
          const y = cleanY * (1 - denoise) + noiseY * denoise;
          ctx.beginPath();
          ctx.arc(x, y, i % 2 === 0 ? 4.2 : 3.4, 0, Math.PI * 2);
          ctx.fillStyle = i % 2 === 0
            ? `rgba(217, 119, 6, ${0.45 + (1 - denoise) * 0.55})`
            : `rgba(14, 165, 233, ${0.45 + (1 - denoise) * 0.55})`;
          ctx.fill();
        }
      } else {
        // Live undulating XOR decision surface
        const step = 12;
        const wave = 1.6 + 1.2 * Math.sin(t * 1.1);
        for (let px = 0; px < w; px += step) {
          for (let py = 0; py < h; py += step) {
            const x = (px / w) * 2.6 - 1.3;
            const y = (py / h) * 2.2 - 1.1;
            const h1 = Math.max(0, x - y + 0.12);
            const h2 = Math.max(0, y - x + 0.12);
            const p = 1 / (1 + Math.exp(-(wave * (h1 + h2) - 1.45)));
            const r = Math.round(p * 37 + (1 - p) * 225);
            const g = Math.round(p * 99 + (1 - p) * 29);
            const b = Math.round(p * 235 + (1 - p) * 72);
            ctx.fillStyle = `rgba(${r},${g},${b},${dark ? 0.34 : 0.22})`;
            ctx.fillRect(px, py, step, step);
          }
        }
        const pts = [
          [-0.72, -0.58, 0], [0.72, 0.58, 0], [-0.72, 0.58, 1], [0.72, -0.58, 1],
        ];
        pts.forEach(([px, py, c]) => {
          const sx = ((px + 1.3) / 2.6) * w;
          const sy = ((py + 1.1) / 2.2) * h;
          ctx.beginPath();
          ctx.arc(sx, sy, 9, 0, Math.PI * 2);
          ctx.fillStyle = c === 1 ? '#2563EB' : '#E11D48';
          ctx.strokeStyle = dark ? '#090D16' : '#FFFFFF';
          ctx.lineWidth = 3;
          ctx.fill();
          ctx.stroke();
        });
      }

      if (playing) raf = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(raf);
  }, [demo, playing, focusTok, size, theme]);

  const handleTap = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (demo !== 'attention') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const idx = Math.max(0, Math.min(4, Math.round((rx - 0.11) / 0.195)));
    setFocusTok(idx);
  };

  const activeMeta = DEMO_META.find((d) => d.id === demo)!;

  return (
    <div className="hero-stage">
      <div className="hero-stage-bar">
        <div className="segmented" role="group" aria-label="Live hero demo">
          {DEMO_META.map((d) => (
            <button
              key={d.id}
              type="button"
              className="seg-btn"
              aria-pressed={demo === d.id}
              onClick={() => setDemo(d.id)}
            >
              {d.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="icon-btn"
          aria-label={playing ? 'Pause animation' : 'Play animation'}
          onClick={() => setPlaying((p) => !p)}
          style={{ inlineSize: '2.35rem', blockSize: '2.35rem' }}
        >
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        </button>
      </div>

      <div ref={wrapRef} className="hero-canvas-wrap">
        <canvas
          ref={canvasRef}
          onClick={handleTap}
          style={{ cursor: demo === 'attention' ? 'pointer' : 'default' }}
          aria-label={activeMeta.hint}
        />
      </div>

      <div className="hero-stage-hint">
        <span>{activeMeta.hint}</span>
        <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 700 }}>LIVE</span>
      </div>
    </div>
  );
}
