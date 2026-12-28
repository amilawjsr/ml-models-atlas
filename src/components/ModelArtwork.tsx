import type { SimEngineId } from '../data/types';

export function ModelArtwork({ engine }: { engine: SimEngineId }) {
  const c = 'currentColor';
  return (
    <svg viewBox="0 0 280 156" fill="none" aria-hidden="true">
      {renderArt(engine, c)}
    </svg>
  );
}

function renderArt(engine: SimEngineId, c: string) {
  switch (engine) {
    case 'linear-regression':
      return (
        <g>
          <rect x="64" y="88" width="20" height="20" fill={c} fillOpacity="0.16" stroke={c} strokeOpacity="0.45" />
          <rect x="128" y="64" width="16" height="16" fill={c} fillOpacity="0.16" stroke={c} strokeOpacity="0.45" />
          <rect x="192" y="34" width="24" height="24" fill={c} fillOpacity="0.16" stroke={c} strokeOpacity="0.45" />
          <line x1="28" y1="128" x2="252" y2="30" stroke={c} strokeWidth="5" strokeLinecap="round" />
          {[[56, 114], [84, 88], [118, 92], [144, 64], [180, 62], [216, 34], [240, 40]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="7" fill="var(--bg-surface)" stroke={c} strokeWidth="3.5" />
          ))}
        </g>
      );
    case 'ridge-lasso':
      return (
        <g>
          {[30, 52, 74].map((r) => (
            <ellipse key={r} cx="192" cy="56" rx={r * 1.1} ry={r * 0.65} transform="rotate(-24 192 56)" stroke={c} strokeOpacity="0.32" strokeDasharray="4 4" strokeWidth="2.5" />
          ))}
          <polygon points="116,32 162,78 116,124 70,78" fill={c} fillOpacity="0.18" stroke={c} strokeWidth="4" />
          <circle cx="152" cy="78" r="8" fill="#E11D48" stroke="var(--bg-surface)" strokeWidth="3" />
          <circle cx="192" cy="56" r="6" fill={c} />
        </g>
      );
    case 'logistic-regression':
      return (
        <g>
          <rect x="142" y="20" width="114" height="116" rx="12" fill={c} fillOpacity="0.12" />
          <line x1="24" y1="78" x2="256" y2="78" stroke={c} strokeOpacity="0.4" strokeDasharray="5 5" strokeWidth="2.5" />
          <path d="M26 124 C104 124, 120 32, 254 32" stroke={c} strokeWidth="5.5" strokeLinecap="round" />
          {[[46, 122], [78, 122], [110, 122]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6.5" fill="var(--ink-muted)" />)}
          {[[172, 34], [204, 34], [234, 34]].map(([x, y], i) => <circle key={`a${i}`} cx={x} cy={y} r="6.5" fill={c} />)}
        </g>
      );
    case 'svm':
      return (
        <g>
          <circle cx="140" cy="78" r="62" stroke={c} strokeOpacity="0.28" strokeDasharray="6 4" strokeWidth="3" />
          <circle cx="140" cy="78" r="46" fill={c} fillOpacity="0.14" stroke={c} strokeWidth="4" />
          <circle cx="140" cy="78" r="30" stroke={c} strokeOpacity="0.45" strokeDasharray="5 4" strokeWidth="2.5" />
          {[[140, 78], [126, 68], [153, 86]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6.5" fill={c} />)}
          {[[76, 52], [202, 56], [84, 114], [198, 112]].map(([x, y], i) => <circle key={`o${i}`} cx={x} cy={y} r="6.5" fill="var(--ink)" />)}
        </g>
      );
    case 'decision-tree':
      return (
        <g>
          <rect x="28" y="24" width="102" height="108" rx="10" fill={c} fillOpacity="0.2" stroke={c} strokeWidth="2.5" />
          <rect x="136" y="24" width="116" height="52" rx="10" fill="#0891B2" fillOpacity="0.22" stroke="#0891B2" strokeWidth="2.5" />
          <rect x="136" y="82" width="54" height="50" rx="10" fill={c} fillOpacity="0.32" stroke={c} strokeWidth="2.5" />
          <rect x="196" y="82" width="56" height="50" rx="10" fill="#E11D48" fillOpacity="0.2" stroke="#E11D48" strokeWidth="2.5" />
          {[[60, 56], [96, 98], [162, 108]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6" fill={c} />)}
          {[[170, 48], [220, 52], [224, 108]].map(([x, y], i) => <circle key={`b${i}`} cx={x} cy={y} r="6" fill="var(--ink)" />)}
        </g>
      );
    case 'random-forest':
      return (
        <g>
          {[
            [42, 34, 86, 86, 0.25],
            [70, 26, 100, 96, 0.35],
            [110, 40, 110, 82, 0.45],
          ].map(([x, y, w, h, o], i) => (
            <rect key={i} x={x} y={y} width={w} height={h} rx="14" fill={c} fillOpacity={o as number} />
          ))}
          <path d="M56 120 L86 44 L116 120 Z" fill="var(--bg-surface)" stroke={c} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M108 124 L144 30 L180 124 Z" fill={c} stroke="var(--bg-surface)" strokeWidth="3" strokeLinejoin="round" />
          <path d="M170 120 L200 48 L230 120 Z" fill="var(--bg-surface)" stroke={c} strokeWidth="3.5" strokeLinejoin="round" />
        </g>
      );
    case 'gradient-boosting':
      return (
        <g>
          <path d="M28 112 Q84 36 140 78 T252 44" stroke="var(--ink-muted)" strokeDasharray="5 5" strokeWidth="3" />
          <path d="M28 104 H76 V72 H132 V86 H190 V58 H252" stroke={c} strokeWidth="5" strokeLinejoin="round" />
          {[[60, 104, 60, 68], [108, 72, 108, 56], [164, 86, 164, 106], [220, 58, 220, 44]].map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#E11D48" strokeWidth="3.5" strokeLinecap="round" />
          ))}
        </g>
      );
    case 'knn':
      return (
        <g>
          <circle cx="140" cy="78" r="56" fill={c} fillOpacity="0.14" stroke={c} strokeDasharray="6 4" strokeWidth="3" />
          {[[104, 52], [176, 56], [164, 114], [98, 94]].map(([x, y], i) => (
            <g key={i}>
              <line x1="140" y1="78" x2={x} y2={y} stroke={c} strokeWidth="2.5" strokeDasharray="4 4" />
              <circle cx={x} cy={y} r="7.5" fill={i % 2 === 0 ? c : '#0891B2'} />
            </g>
          ))}
          <circle cx="140" cy="78" r="10" fill="#E11D48" stroke="var(--bg-surface)" strokeWidth="3.5" />
        </g>
      );
    case 'naive-bayes':
      return (
        <g>
          <path d="M24 128 C64 128, 74 34, 112 34 C150 34, 160 128, 200 128 Z" fill={c} fillOpacity="0.28" stroke={c} strokeWidth="3.5" />
          <path d="M84 128 C122 128, 134 48, 174 48 C214 48, 224 128, 258 128 Z" fill="#E11D48" fillOpacity="0.24" stroke="#E11D48" strokeWidth="3.5" />
          <line x1="146" y1="22" x2="146" y2="132" stroke="var(--ink)" strokeDasharray="5 4" strokeWidth="2.5" />
        </g>
      );
    case 'kmeans':
      return (
        <g>
          <polygon points="24,20 144,20 116,96 24,132" fill={c} fillOpacity="0.22" />
          <polygon points="144,20 256,20 256,118 116,96" fill="#2563EB" fillOpacity="0.16" />
          <polygon points="24,132 116,96 256,118 256,138 24,138" fill="#D97706" fillOpacity="0.2" />
          <polygon points="78,52 90,64 78,76 66,64" fill={c} stroke="var(--bg-surface)" strokeWidth="3" />
          <polygon points="196,46 208,58 196,70 184,58" fill="#2563EB" stroke="var(--bg-surface)" strokeWidth="3" />
          <polygon points="142,110 154,122 142,134 130,122" fill="#D97706" stroke="var(--bg-surface)" strokeWidth="3" />
        </g>
      );
    case 'dbscan':
      return (
        <g>
          <path d="M54 94 A48 44 0 0 1 150 94" stroke={c} strokeWidth="20" strokeLinecap="round" strokeOpacity="0.25" />
          <path d="M54 94 A48 44 0 0 1 150 94" stroke={c} strokeWidth="6" strokeLinecap="round" />
          <path d="M128 66 A48 44 0 0 0 226 66" stroke="#2563EB" strokeWidth="20" strokeLinecap="round" strokeOpacity="0.22" />
          <path d="M128 66 A48 44 0 0 0 226 66" stroke="#2563EB" strokeWidth="6" strokeLinecap="round" />
          <circle cx="46" cy="36" r="6" fill="var(--ink-muted)" />
          <circle cx="238" cy="118" r="6" fill="var(--ink-muted)" />
        </g>
      );
    case 'hierarchical':
      return (
        <g>
          <path d="M64 124 V74 H116 V124 M164 124 V92 H216 V124 M90 74 V38 H190 V92" stroke={c} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="28" y1="62" x2="252" y2="62" stroke="#E11D48" strokeDasharray="7 5" strokeWidth="3.5" />
          {[64, 116, 164, 216].map((x) => <circle key={x} cx={x} cy="124" r="6.5" fill={c} />)}
        </g>
      );
    case 'pca':
      return (
        <g>
          <line x1="40" y1="126" x2="240" y2="30" stroke={c} strokeWidth="5" strokeLinecap="round" />
          {[[76, 86, 88, 103], [116, 108, 108, 93], [156, 48, 166, 65], [198, 72, 189, 54]].map(([x1, y1, x2, y2], i) => (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#E11D48" strokeDasharray="4 3" strokeWidth="2.5" />
              <circle cx={x1} cy={y1} r="6" fill="var(--ink)" />
              <circle cx={x2} cy={y2} r="4.5" fill={c} />
            </g>
          ))}
        </g>
      );
    case 'tsne-umap':
      return (
        <g>
          <circle cx="72" cy="54" r="28" fill={c} fillOpacity="0.22" />
          <circle cx="198" cy="58" r="30" fill="#2563EB" fillOpacity="0.2" />
          <circle cx="136" cy="112" r="26" fill="#059669" fillOpacity="0.22" />
          {[[60, 48], [82, 46], [70, 68]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6" fill={c} />)}
          {[[188, 50], [210, 56], [196, 72]].map(([x, y], i) => <circle key={`b${i}`} cx={x} cy={y} r="6" fill="#2563EB" />)}
          {[[126, 106], [148, 108], [136, 124]].map(([x, y], i) => <circle key={`g${i}`} cx={x} cy={y} r="6" fill="#059669" />)}
        </g>
      );
    case 'gmm':
      return (
        <g>
          <ellipse cx="108" cy="78" rx="68" ry="38" transform="rotate(-18 108 78)" fill={c} fillOpacity="0.18" stroke={c} strokeWidth="3" />
          <ellipse cx="108" cy="78" rx="38" ry="21" transform="rotate(-18 108 78)" fill={c} fillOpacity="0.28" />
          <ellipse cx="176" cy="82" rx="64" ry="42" transform="rotate(20 176 82)" fill="#D97706" fillOpacity="0.18" stroke="#D97706" strokeWidth="3" />
          <ellipse cx="176" cy="82" rx="36" ry="23" transform="rotate(20 176 82)" fill="#D97706" fillOpacity="0.28" />
          <circle cx="142" cy="80" r="8" fill="#E11D48" stroke="var(--bg-surface)" strokeWidth="3" />
        </g>
      );
    case 'mlp':
      return (
        <g>
          {[[60, 46], [60, 110]].map(([x1, y1], i) =>
            [[140, 34], [140, 78], [140, 122]].map(([x2, y2], j) => (
              <line key={`${i}-${j}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeOpacity="0.45" strokeWidth="2.5" />
            )),
          )}
          {[[140, 34], [140, 78], [140, 122]].map(([x1, y1], j) => (
            <line key={`o${j}`} x1={x1} y1={y1} x2="220" y2="78" stroke={c} strokeOpacity="0.6" strokeWidth="3" />
          ))}
          {[[60, 46], [60, 110]].map(([x, y], i) => <circle key={`i${i}`} cx={x} cy={y} r="10" fill="var(--bg-surface)" stroke="var(--ink)" strokeWidth="3.5" />)}
          {[[140, 34], [140, 78], [140, 122]].map(([x, y], i) => <circle key={`h${i}`} cx={x} cy={y} r="10" fill={c} fillOpacity="0.25" stroke={c} strokeWidth="3.5" />)}
          <circle cx="220" cy="78" r="13" fill={c} />
        </g>
      );
    case 'cnn':
      return (
        <g>
          {[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((col) => (
            <rect key={`${r}-${col}`} x={44 + col * 24} y={30 + r * 24} width="20" height="20" rx="4" fill={col === 2 ? c : 'var(--bg-surface)'} fillOpacity={col === 2 ? 0.85 : 0.9} stroke={c} strokeOpacity="0.25" />
          )))}
          <rect x="88" y="50" width="52" height="52" rx="8" stroke="#E11D48" strokeWidth="4" fill="#E11D48" fillOpacity="0.1" />
          <path d="M148 76 L178 76" stroke={c} strokeWidth="3.5" strokeDasharray="4 4" />
          <rect x="184" y="42" width="54" height="54" rx="10" fill={c} fillOpacity="0.24" stroke={c} strokeWidth="3.5" />
          <rect x="200" y="56" width="24" height="24" rx="5" fill={c} />
        </g>
      );
    case 'rnn-lstm':
      return (
        <g>
          <path d="M32 54 H248" stroke={c} strokeWidth="7" strokeLinecap="round" strokeOpacity="0.32" />
          <path d="M32 54 H186" stroke={c} strokeWidth="7" strokeLinecap="round" />
          {[76, 140, 204].map((x, i) => (
            <g key={x}>
              <rect x={x - 20} y="78" width="40" height="44" rx="10" fill="var(--bg-surface)" stroke={i === 1 ? '#E11D48' : c} strokeWidth="3.5" />
              <line x1={x} y1="78" x2={x} y2="54" stroke={i === 1 ? '#E11D48' : c} strokeWidth="3.5" />
              <circle cx={x} cy="100" r="7" fill={i === 1 ? '#E11D48' : c} />
            </g>
          ))}
        </g>
      );
    case 'gnn':
      return (
        <g>
          {[[68, 78, 138, 36], [68, 78, 138, 122], [138, 36, 214, 78], [138, 122, 214, 78], [138, 36, 138, 122]].map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth="3.5" strokeOpacity="0.55" />
          ))}
          <circle cx="68" cy="78" r="14" fill="var(--bg-surface)" stroke={c} strokeWidth="3.5" />
          <circle cx="138" cy="36" r="14" fill="var(--bg-surface)" stroke={c} strokeWidth="3.5" />
          <circle cx="138" cy="122" r="14" fill="var(--bg-surface)" stroke={c} strokeWidth="3.5" />
          <circle cx="214" cy="78" r="18" fill={c} stroke="var(--bg-surface)" strokeWidth="4" />
        </g>
      );
    case 'transformer':
    case 'llm':
      return (
        <g>
          <path d="M46 112 Q140 16 234 112" stroke={c} strokeWidth="6" strokeLinecap="round" />
          <path d="M46 112 Q108 54 170 112" stroke="#0891B2" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.7" />
          <path d="M108 112 Q171 64 234 112" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.55" />
          {[46, 108, 170, 234].map((x, i) => (
            <rect key={x} x={x - 20} y="106" width="40" height="26" rx="8" fill={i === 0 || i === 3 ? c : 'var(--bg-surface)'} stroke={c} strokeWidth="2.5" />
          ))}
        </g>
      );
    case 'mamba-ssm':
      return (
        <g>
          <rect x="28" y="34" width="84" height="84" rx="10" fill="#E11D48" fillOpacity="0.18" stroke="#E11D48" strokeWidth="3" strokeDasharray="5 4" />
          <path d="M138 78 C164 28, 192 128, 218 78 C230 56, 244 68, 254 62" stroke={c} strokeWidth="5.5" strokeLinecap="round" />
          <rect x="138" y="104" width="116" height="12" rx="6" fill={c} fillOpacity="0.3" />
          <rect x="138" y="104" width="68" height="12" rx="6" fill={c} />
        </g>
      );
    case 'moe':
      return (
        <g>
          <circle cx="52" cy="78" r="16" fill={c} />
          <path d="M68 78 C110 78, 120 34, 174 34" stroke={c} strokeWidth="5.5" strokeLinecap="round" />
          <path d="M68 78 C110 78, 120 66, 174 66" stroke={c} strokeWidth="4" strokeLinecap="round" />
          <path d="M68 78 C110 78, 120 98, 174 98" stroke="var(--border-strong)" strokeWidth="2.5" strokeDasharray="4 4" />
          <path d="M68 78 C110 78, 120 128, 174 128" stroke="var(--border-strong)" strokeWidth="2.5" strokeDasharray="4 4" />
          <rect x="174" y="22" width="68" height="22" rx="6" fill={c} />
          <rect x="174" y="54" width="68" height="22" rx="6" fill={c} fillOpacity="0.78" />
          <rect x="174" y="86" width="68" height="22" rx="6" fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth="2" />
          <rect x="174" y="116" width="68" height="22" rx="6" fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth="2" />
        </g>
      );
    case 'vae':
      return (
        <g>
          <path d="M40 28 L124 62 V94 L40 128 Z" fill={c} fillOpacity="0.22" stroke={c} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M240 28 L156 62 V94 L240 128 Z" fill={c} fillOpacity="0.22" stroke={c} strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="140" cy="78" r="16" fill={c} fillOpacity="0.25" stroke={c} strokeDasharray="3 3" strokeWidth="2.5" />
          <circle cx="140" cy="78" r="7" fill={c} />
        </g>
      );
    case 'gan':
      return (
        <g>
          <path d="M22 124 C74 124, 92 34, 134 34 C176 34, 194 124, 246 124" fill="#059669" fillOpacity="0.2" stroke="#059669" strokeWidth="4" />
          <path d="M36 124 C86 124, 108 46, 148 46 C188 46, 208 124, 258 124" fill={c} fillOpacity="0.2" stroke={c} strokeWidth="4" strokeDasharray="7 5" />
        </g>
      );
    case 'diffusion':
      return (
        <g>
          {Array.from({ length: 42 }, (_, i) => {
            const a = (i / 42) * Math.PI * 3.8;
            const r = 10 + (i / 42) * 52;
            const x = 140 + Math.cos(a) * r * 1.25;
            const y = 78 + Math.sin(a) * r * 0.9;
            return <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 5.5 : 3.5} fill={c} fillOpacity={0.35 + (i / 42) * 0.65} />;
          })}
        </g>
      );
    case 'dqn':
      return (
        <g>
          {[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((col) => (
            <rect key={`${r}-${col}`} x={78 + col * 32} y={16 + r * 31} width="28" height="27" rx="6" fill={r === 3 && col === 3 ? '#059669' : r === 1 && col === 2 ? '#E11D48' : 'var(--bg-surface)'} fillOpacity={r === 3 && col === 3 ? 0.9 : r === 1 && col === 2 ? 0.8 : 0.85} stroke={c} strokeOpacity="0.25" />
          )))}
          <path d="M92 31 H124 V92 H188 V124" stroke={c} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="92" cy="31" r="6" fill={c} />
        </g>
      );
    case 'ppo':
      return (
        <g>
          <rect x="96" y="24" width="88" height="108" rx="10" fill={c} fillOpacity="0.16" />
          <polyline points="34,116 96,98 184,48 248,48" stroke={c} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="184" cy="48" r="9" fill="#E11D48" stroke="var(--bg-surface)" strokeWidth="3" />
          <line x1="96" y1="24" x2="96" y2="132" stroke={c} strokeDasharray="4 4" strokeWidth="2" />
          <line x1="184" y1="24" x2="184" y2="132" stroke={c} strokeDasharray="4 4" strokeWidth="2" />
        </g>
      );
  }
}
