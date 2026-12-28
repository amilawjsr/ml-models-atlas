import { useMemo, useState } from 'react';
import { LabShell } from './LabShell';

type Mode = 'transformer' | 'llm' | 'mamba-ssm' | 'moe';

export function AttentionLab({ mode }: { mode: Mode }) {
  if (mode === 'llm') return <LlmLab />;
  if (mode === 'mamba-ssm') return <MambaLab />;
  if (mode === 'moe') return <MoeLab />;
  return <TransformerLab />;
}

function TransformerLab() {
  const [ending, setEnding] = useState<'tired' | 'wide'>('tired');
  const [selectedIdx, setSelectedIdx] = useState(5); // "it"
  const tokens = ['The', 'animal', 'crossed', 'the', 'street', 'it', 'was', ending];

  const getWeights = (qIdx: number): number[] => {
    if (qIdx === 5) {
      return ending === 'tired'
        ? [0.04, 0.56, 0.05, 0.02, 0.14, 0.05, 0.04, 0.10]
        : [0.03, 0.12, 0.06, 0.04, 0.57, 0.05, 0.03, 0.10];
    }
    return tokens.map((_, i) => (i === qIdx ? 0.45 : Math.abs(i - qIdx) === 1 ? 0.18 : 0.03));
  };

  const weights = getWeights(selectedIdx);
  const topTargetIdx = weights.reduce((best, v, i) => (v > weights[best] ? i : best), 0);

  return (
    <LabShell
      title="Self-Attention Arcs — Flip 'tired' ↔ 'wide'!"
      kpis={[
        { label: 'Focus Word', value: `"${tokens[selectedIdx]}"` },
        { label: 'Top Link', value: `→ "${tokens[topTargetIdx]}" (${Math.round(weights[topTargetIdx] * 100)}%)` },
      ]}
      caption="Tap any word to inspect what it attends to. Notice how 'it' snaps from 'animal' to 'street' when you flip the final word."
      controls={
        <>
          <div className="segmented" role="group" aria-label="Sentence ending">
            <button type="button" className="seg-btn" aria-pressed={ending === 'tired'} onClick={() => { setEnding('tired'); setSelectedIdx(5); }}>
              Ending: "tired"
            </button>
            <button type="button" className="seg-btn" aria-pressed={ending === 'wide'} onClick={() => { setEnding('wide'); setSelectedIdx(5); }}>
              Ending: "wide"
            </button>
          </div>
          <div className="token-strip" role="group" aria-label="Pick query token">
            {tokens.map((tok, i) => (
              <button key={`${tok}-${i}`} type="button" className="token-pill" aria-pressed={selectedIdx === i} onClick={() => setSelectedIdx(i)}>
                {tok}
              </button>
            ))}
          </div>
        </>
      }
    >
      <svg className="lab-svg" viewBox="0 0 600 185" role="img" aria-label="Transformer self-attention weighted arcs">
        {tokens.map((tok, i) => {
          const x1 = 42 + selectedIdx * 74;
          const x2 = 42 + i * 74;
          const w = weights[i];
          const midY = 120 - Math.max(24, Math.abs(x2 - x1) * 0.34);
          return (
            <g key={`arc-${i}`}>
              {i !== selectedIdx && (
                <path
                  d={`M${x1},130 Q${(x1 + x2) / 2},${midY} ${x2},130`}
                  fill="none"
                  stroke="var(--accent)"
                  strokeOpacity={Math.max(0.08, w * 1.4)}
                  strokeWidth={Math.max(1.2, w * 12)}
                />
              )}
              <rect
                x={x2 - 30}
                y={130}
                width={60}
                height={32}
                rx={8}
                fill={i === selectedIdx ? 'var(--accent)' : 'var(--bg-subtle)'}
                stroke={i === topTargetIdx && i !== selectedIdx ? 'var(--accent)' : 'var(--border)'}
                strokeWidth={i === topTargetIdx ? 2.5 : 1}
              />
              <text x={x2} y={150} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={i === selectedIdx ? 'var(--bg-canvas)' : 'var(--ink)'}>
                {tok}
              </text>
              <text x={x2} y={176} textAnchor="middle" fontSize={10} fontFamily="var(--font-mono)" fill="var(--ink-muted)">
                {Math.round(w * 100)}%
              </text>
            </g>
          );
        })}
      </svg>
    </LabShell>
  );
}

const LOGITS = [
  { tok: 'Colombo', z: 4.5 },
  { tok: 'Sri', z: 4.1 },
  { tok: 'Kandy', z: 2.3 },
  { tok: 'located', z: 1.5 },
  { tok: 'famous', z: 0.9 },
];

function LlmLab() {
  const [temp, setTemp] = useState(0.7);
  const [topP, setTopP] = useState(0.9);
  const [picked, setPicked] = useState<string>('Colombo');

  const probs = useMemo(() => {
    const exps = LOGITS.map((l) => Math.exp(l.z / temp));
    const total = exps.reduce((a, b) => a + b, 0);
    let cum = 0;
    return LOGITS.map((l, i) => {
      const p = exps[i] / total;
      const inNucleus = cum < topP || i === 0;
      cum += p;
      return { ...l, p, inNucleus };
    });
  }, [temp, topP]);

  const sampleToken = () => {
    const active = probs.filter((p) => p.inNucleus);
    const sum = active.reduce((a, b) => a + b.p, 0);
    let r = Math.random() * sum;
    for (const item of active) {
      r -= item.p;
      if (r <= 0) { setPicked(item.tok); return; }
    }
    setPicked(active[0].tok);
  };

  return (
    <LabShell
      title="Next-Token Odds, Temperature & Top-p Sampling"
      kpis={[
        { label: 'Sampled Token', value: `"${picked}"` },
        { label: 'Temp', value: temp.toFixed(1) },
      ]}
      caption='Prompt: "The commercial capital of Sri Lanka is ___". Low T locks onto safe winners; high T boosts surprising words.'
      controls={
        <>
          <div className="control-group">
            <label className="control-label" htmlFor="llm-t">
              <span>Temperature (T)</span>
              <span className="control-value">{temp.toFixed(1)}</span>
            </label>
            <input id="llm-t" type="range" min={0.2} max={2.0} step={0.1} value={temp} onChange={(e) => setTemp(Number(e.target.value))} />
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="llm-p">
              <span>Top-p Cutoff</span>
              <span className="control-value">{Math.round(topP * 100)}%</span>
            </label>
            <input id="llm-p" type="range" min={0.4} max={1.0} step={0.05} value={topP} onChange={(e) => setTopP(Number(e.target.value))} />
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={sampleToken}>
            Sample Next Token
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        {probs.map((item) => (
          <div key={item.tok} style={{ display: 'grid', gridTemplateColumns: '5.5rem 1fr 3.5rem', gap: '0.65rem', alignItems: 'center', opacity: item.inNucleus ? 1 : 0.35 }}>
            <span className="mono" style={{ fontWeight: 700, fontSize: '0.92rem' }}>"{item.tok}"</span>
            <div style={{ height: '1.15rem', borderRadius: '6px', background: 'var(--bg-subtle)', overflow: 'hidden', border: item.tok === picked ? '2px solid var(--ink)' : '1px solid var(--border)' }}>
              <div style={{ width: `${item.p * 100}%`, height: '100%', background: item.inNucleus ? 'var(--accent)' : 'var(--ink-muted)', transition: 'width 0.18s ease' }} />
            </div>
            <span className="mono" style={{ textAlign: 'end', fontSize: '0.88rem', fontWeight: 700 }}>{Math.round(item.p * 100)}%</span>
          </div>
        ))}
      </div>
    </LabShell>
  );
}

function MambaLab() {
  const [n, setN] = useState(24);
  const quadOps = n * n;
  const linOps = n;
  const ratio = Math.round(quadOps / linOps);

  return (
    <LabShell
      title="Quadratic O(N²) Attention vs Linear O(N) Mamba State"
      kpis={[
        { label: 'Transformer Pairs', value: quadOps.toLocaleString() },
        { label: 'Mamba Steps', value: `${linOps} (${ratio}× leaner)` },
      ]}
      caption="Slide sequence length N up: Transformers compare every pair in an exploding square grid while Mamba updates one fixed-size state."
      controls={
        <div className="control-group">
          <label className="control-label" htmlFor="mamba-n">
            <span>Sequence Length (N tokens)</span>
            <span className="control-value">{n}</span>
          </label>
          <input id="mamba-n" type="range" min={4} max={64} step={4} value={n} onChange={(e) => setN(Number(e.target.value))} />
        </div>
      }
    >
      <div className="lab-dual-grid">
        <div className="lab-panel" style={{ textAlign: 'center' }}>
          <div className="lab-panel-label">Transformer KV Grid ({n}×{n} = {quadOps})</div>
          <svg className="lab-svg" viewBox="0 0 180 180" style={{ maxInlineSize: '12rem', marginInline: 'auto' }} role="img" aria-label="Quadratic attention matrix scaling">
            <rect
              x={90 - (n / 64) * 78}
              y={90 - (n / 64) * 78}
              width={(n / 64) * 156}
              height={(n / 64) * 156}
              rx={6}
              fill="var(--p-seq)"
              fillOpacity={0.25}
              stroke="var(--p-seq)"
              strokeWidth={2.5}
            />
            <text x={90} y={94} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">{quadOps} ops</text>
          </svg>
        </div>
        <div className="lab-panel" style={{ textAlign: 'center' }}>
          <div className="lab-panel-label">Mamba Fixed State (hₜ = {linOps} linear steps)</div>
          <svg className="lab-svg" viewBox="0 0 180 180" style={{ maxInlineSize: '12rem', marginInline: 'auto' }} role="img" aria-label="Linear constant-size Mamba state bucket">
            <rect x={22} y={70} width={(n / 64) * 136} height={22} rx={6} fill="var(--p-trees)" fillOpacity={0.3} stroke="var(--p-trees)" strokeWidth={2.5} />
            <text x={90} y={120} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">{linOps} ops</text>
            <text x={90} y={142} textAnchor="middle" fontSize={11} fill="var(--ink-muted)">RAM stays constant!</text>
          </svg>
        </div>
      </div>
    </LabShell>
  );
}

const MOE_TOKENS: Record<string, { scores: number[]; note: string }> = {
  'def': { scores: [0.64, 0.25, 0.07, 0.04], note: 'Routes to Code + Logic experts' },
  '∑x²': { scores: [0.09, 0.61, 0.24, 0.06], note: 'Routes to Math + Logic experts' },
  'Tokyo': { scores: [0.05, 0.08, 0.31, 0.56], note: 'Routes to World Facts + Prose experts' },
  'if': { scores: [0.52, 0.35, 0.08, 0.05], note: 'Routes to Code + Math experts' },
};
const EXPERTS = ['Code Expert', 'Math Expert', 'Logic Expert', 'World Facts'];

function MoeLab() {
  const [tok, setTok] = useState<string>('def');
  const { scores, note } = MOE_TOKENS[tok];
  const top2 = [...scores.map((s, i) => ({ s, i }))].sort((a, b) => b.s - a.s).slice(0, 2).map((x) => x.i);

  return (
    <LabShell
      title="Sparse Top-2 Expert Router (50% FLOPs Saved)"
      kpis={[
        { label: 'Active Experts', value: '2 / 4' },
        { label: 'Compute', value: '50% Saved' },
      ]}
      caption={`Token "${tok}" → ${note}. Inactive experts stay powered OFF completely.`}
      controls={
        <div className="token-strip" role="group" aria-label="Test token">
          {Object.keys(MOE_TOKENS).map((t) => (
            <button key={t} type="button" className="token-pill" aria-pressed={tok === t} onClick={() => setTok(t)}>
              "{t}"
            </button>
          ))}
        </div>
      }
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 10rem), 1fr))', gap: '0.75rem' }}>
        {EXPERTS.map((exp, i) => {
          const active = top2.includes(i);
          return (
            <div
              key={exp}
              className="lab-panel"
              style={{
                borderColor: active ? 'var(--accent)' : 'var(--border)',
                background: active ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                opacity: active ? 1 : 0.48,
                borderWidth: active ? 2 : 1,
              }}
            >
              <strong style={{ display: 'block', fontSize: '0.96rem', color: active ? 'var(--accent)' : 'var(--ink-muted)' }}>
                {active ? '● ACTIVE' : '○ SLEEP'}
              </strong>
              <span style={{ display: 'block', fontWeight: 700, marginBlock: '0.2rem' }}>{exp}</span>
              <span className="mono" style={{ fontSize: '0.88rem' }}>Score: {Math.round(scores[i] * 100)}%</span>
            </div>
          );
        })}
      </div>
    </LabShell>
  );
}
