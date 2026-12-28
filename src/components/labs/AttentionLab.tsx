import { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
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
  const [selectedIdx, setSelectedIdx] = useState(4); // "it"
  const tokens = ['The', 'animal', 'crossed', 'street', 'it', 'was', ending];

  const weights = useMemo(() => {
    if (selectedIdx === 4) {
      return ending === 'tired'
        ? [0.03, 0.62, 0.05, 0.14, 0.04, 0.03, 0.09]
        : [0.03, 0.11, 0.06, 0.64, 0.04, 0.03, 0.09];
    }
    return tokens.map((_, i) => (i === selectedIdx ? 0.45 : Math.abs(i - selectedIdx) === 1 ? 0.19 : 0.03));
  }, [ending, selectedIdx]);

  const topIdx = weights.reduce((b, v, i) => (v > weights[b] ? i : b), 0);

  return (
    <LabShell
      title="Self-Attention — Flip 'tired' ↔ 'wide'!"
      kpis={[
        { label: 'Focus', value: `"${tokens[selectedIdx]}"` },
        { label: 'Strongest Link', value: `→ "${tokens[topIdx]}" (${Math.round(weights[topIdx] * 100)}%)` },
      ]}
      caption="Notice how 'it' snaps attention from 'animal' to 'street' instantly when you change the last word."
      controls={
        <>
          <div className="segmented" role="group" aria-label="Ending word">
            <button type="button" className="seg-btn" aria-pressed={ending === 'tired'} onClick={() => { setEnding('tired'); setSelectedIdx(4); }}>Ending: "tired"</button>
            <button type="button" className="seg-btn" aria-pressed={ending === 'wide'} onClick={() => { setEnding('wide'); setSelectedIdx(4); }}>Ending: "wide"</button>
          </div>
          <div className="token-strip" role="group" aria-label="Pick token">
            {tokens.map((tok, i) => (
              <button key={`${tok}-${i}`} type="button" className="token-pill" aria-pressed={selectedIdx === i} onClick={() => setSelectedIdx(i)}>
                {tok}
              </button>
            ))}
          </div>
        </>
      }
    >
      <svg className="lab-svg" viewBox="0 0 420 150" style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }} role="img" aria-label="Transformer self-attention arcs">
        {tokens.map((_, i) => {
          const x1 = 30 + selectedIdx * 60;
          const x2 = 30 + i * 60;
          const wt = weights[i];
          const midY = 104 - Math.max(24, Math.abs(x2 - x1) * 0.42);
          return i !== selectedIdx ? (
            <path key={i} d={`M${x1},112 Q${(x1 + x2) / 2},${midY} ${x2},112`} fill="none" stroke={i === topIdx ? '#E11D48' : 'var(--accent)'} strokeOpacity={Math.max(0.12, wt * 1.4)} strokeWidth={Math.max(2, wt * 14)} strokeLinecap="round" />
          ) : null;
        })}
        {tokens.map((tok, i) => {
          const x = 30 + i * 60;
          const isQ = i === selectedIdx, isTop = i === topIdx && i !== selectedIdx;
          return (
            <g key={`t-${i}`}>
              <rect x={x - 26} y={108} width={52} height={28} rx={8} fill={isQ ? '#E11D48' : isTop ? 'var(--accent-soft)' : 'var(--bg-subtle)'} stroke={isTop ? '#E11D48' : 'var(--border)'} strokeWidth={isTop ? 2.5 : 1} />
              <text x={x} y={126} textAnchor="middle" fontSize={12} fontWeight={700} fill={isQ ? '#FFFFFF' : 'var(--ink)'}>{tok}</text>
            </g>
          );
        })}
      </svg>

      {/* Mobile-readable HTML Attention Weight Bars */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
        {tokens.map((tok, i) => (
          <div key={`b-${i}`} className="kpi-pill" style={{ background: i === topIdx && i !== selectedIdx ? 'var(--accent-soft)' : 'var(--bg-surface)', border: '1px solid var(--border)' }}>
            {tok}: <strong>{Math.round(weights[i] * 100)}%</strong>
          </div>
        ))}
      </div>
    </LabShell>
  );
}

const LOGITS = [
  { tok: 'Colombo', z: 4.5 }, { tok: 'Sri', z: 4.1 }, { tok: 'Kandy', z: 2.3 }, { tok: 'famous', z: 1.4 }, { tok: 'home', z: 0.9 },
];

function LlmLab() {
  const [temp, setTemp] = useState(0.7);
  const [topP, setTopP] = useState(0.9);
  const [sentence, setSentence] = useState('The capital of Sri Lanka is');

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

  const sample = () => {
    const act = probs.filter((p) => p.inNucleus);
    const sum = act.reduce((a, b) => a + b.p, 0);
    let r = Math.random() * sum;
    const chosen = act.find((item) => (r -= item.p) <= 0) ?? act[0];
    setSentence(`The capital of Sri Lanka is ${chosen.tok}`);
  };

  return (
    <LabShell
      title="Next-Token Odds & Live Sampling"
      kpis={[{ label: 'Temp', value: temp.toFixed(1) }, { label: 'Top-p', value: `${Math.round(topP * 100)}%` }]}
      caption="Low Temperature plays it safe; high Temperature boosts creative long-tail words."
      controls={
        <>
          <div className="control-group">
            <label className="control-label" htmlFor="llm-t"><span>Temperature (T)</span><span className="control-value">{temp.toFixed(1)}</span></label>
            <input id="llm-t" type="range" min={0.2} max={2.0} step={0.1} value={temp} onChange={(e) => setTemp(Number(e.target.value))} />
          </div>
          <div className="control-group">
            <label className="control-label" htmlFor="llm-p"><span>Top-p</span><span className="control-value">{Math.round(topP * 100)}%</span></label>
            <input id="llm-p" type="range" min={0.4} max={1.0} step={0.05} value={topP} onChange={(e) => setTopP(Number(e.target.value))} />
          </div>
          <button type="button" className="btn btn-accent btn-sm" onClick={sample}>
            <Sparkles size={15} aria-hidden="true" /> Sample Token
          </button>
        </>
      }
    >
      <div className="pipe-example" style={{ fontSize: '1.02rem', fontWeight: 700 }}>{sentence}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        {probs.map((item) => (
          <div key={item.tok} style={{ display: 'grid', gridTemplateColumns: '5.8rem 1fr 3.5rem', gap: '0.65rem', alignItems: 'center', opacity: item.inNucleus ? 1 : 0.35 }}>
            <span className="mono" style={{ fontWeight: 700, fontSize: '0.94rem' }}>"{item.tok}"</span>
            <div style={{ height: '1.25rem', borderRadius: '8px', background: 'var(--bg-subtle)', overflow: 'hidden' }}>
              <div style={{ width: `${item.p * 100}%`, height: '100%', background: item.inNucleus ? 'var(--accent)' : 'var(--ink-muted)', transition: 'width 0.18s ease' }} />
            </div>
            <span className="mono" style={{ textAlign: 'end', fontSize: '0.9rem', fontWeight: 700 }}>{Math.round(item.p * 100)}%</span>
          </div>
        ))}
      </div>
    </LabShell>
  );
}

function MambaLab() {
  const [n, setN] = useState(28);
  const quad = n * n;
  return (
    <LabShell
      title="O(N²) Attention Grid vs O(N) Mamba State"
      kpis={[{ label: 'Transformer', value: `${quad.toLocaleString()} pairs` }, { label: 'Mamba', value: `${n} steps (${n}× leaner)` }]}
      caption="Slide sequence length N up: Attention memory explodes quadratically while Mamba stays lean."
      controls={
        <div className="control-group">
          <label className="control-label" htmlFor="mamba-n"><span>Sequence Length (N)</span><span className="control-value">{n} tokens</span></label>
          <input id="mamba-n" type="range" min={4} max={64} step={4} value={n} onChange={(e) => setN(Number(e.target.value))} />
        </div>
      }
    >
      <div className="lab-dual-grid">
        <div className="lab-panel" style={{ textAlign: 'center' }}>
          <div className="lab-panel-label">Transformer ({n}×{n} = {quad})</div>
          <svg className="lab-svg" viewBox="0 0 180 150" style={{ maxInlineSize: '12rem', marginInline: 'auto' }} role="img" aria-label="Quadratic attention cost">
            <rect x={90 - (n / 64) * 68} y={75 - (n / 64) * 62} width={(n / 64) * 136} height={(n / 64) * 124} rx={8} fill="#E11D48" fillOpacity={0.22} stroke="#E11D48" strokeWidth={3} />
            <text x={90} y={80} textAnchor="middle" fontSize={16} fontWeight={800} fill="var(--ink)">{quad}</text>
          </svg>
        </div>
        <div className="lab-panel" style={{ textAlign: 'center' }}>
          <div className="lab-panel-label">Mamba State (Linear {n})</div>
          <svg className="lab-svg" viewBox="0 0 180 150" style={{ maxInlineSize: '12rem', marginInline: 'auto' }} role="img" aria-label="Linear Mamba memory cost">
            <rect x={22} y={62} width={(n / 64) * 136} height={26} rx={8} fill="#059669" fillOpacity={0.28} stroke="#059669" strokeWidth={3} />
            <text x={90} y={116} textAnchor="middle" fontSize={16} fontWeight={800} fill="var(--ink)">{n} ops</text>
          </svg>
        </div>
      </div>
    </LabShell>
  );
}

const MOE_TOKENS: Record<string, number[]> = {
  'def': [0.64, 0.25, 0.07, 0.04],
  '∑x²': [0.09, 0.61, 0.24, 0.06],
  'Tokyo': [0.05, 0.08, 0.31, 0.56],
  'if': [0.52, 0.35, 0.08, 0.05],
};
const EXPERTS = ['Code Expert', 'Math Expert', 'Logic Expert', 'World Facts'];

function MoeLab() {
  const [tok, setTok] = useState('def');
  const scores = MOE_TOKENS[tok];
  const top2 = [...scores.map((s, i) => ({ s, i }))].sort((a, b) => b.s - a.s).slice(0, 2).map((x) => x.i);
  return (
    <LabShell
      title="Sparse Top-2 Expert Router"
      kpis={[{ label: 'Active', value: '2 / 4' }, { label: 'Compute', value: '50% Saved' }]}
      caption="Tap each token: the router wakes only 2 specialist experts while the rest stay powered off."
      controls={
        <div className="token-strip" role="group" aria-label="Route token">
          {Object.keys(MOE_TOKENS).map((t) => (
            <button key={t} type="button" className="token-pill" aria-pressed={tok === t} onClick={() => setTok(t)}>"{t}"</button>
          ))}
        </div>
      }
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 9.5rem), 1fr))', gap: '0.65rem' }}>
        {EXPERTS.map((exp, i) => {
          const on = top2.includes(i);
          return (
            <div key={exp} className="lab-panel" style={{ borderColor: on ? 'var(--accent)' : 'var(--border)', background: on ? 'var(--accent-soft)' : 'var(--bg-subtle)', opacity: on ? 1 : 0.45, borderWidth: on ? 2 : 1 }}>
              <strong style={{ display: 'block', fontSize: '0.8rem', color: on ? 'var(--accent)' : 'var(--ink-muted)' }}>{on ? '● ACTIVE' : '○ SLEEP'}</strong>
              <span style={{ display: 'block', fontWeight: 700, marginBlock: '0.2rem' }}>{exp}</span>
              <span className="mono" style={{ fontSize: '0.92rem', fontWeight: 700 }}>{Math.round(scores[i] * 100)}%</span>
            </div>
          );
        })}
      </div>
    </LabShell>
  );
}
