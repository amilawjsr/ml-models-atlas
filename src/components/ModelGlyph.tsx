import type { SimEngineId } from '../data/types';

export function ModelGlyph({ engine }: { engine: SimEngineId }) {
  const stroke = 'currentColor';
  switch (engine) {
    case 'linear-regression':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <path d="M5 29L31 7" stroke={stroke} strokeWidth={2.5} strokeLinecap="round" />
          <circle cx={9} cy={23} r={2.5} fill={stroke} />
          <circle cx={17} cy={20} r={2.5} fill={stroke} />
          <circle cx={26} cy={13} r={2.5} fill={stroke} />
        </svg>
      );
    case 'ridge-lasso':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <polygon points="18,6 30,18 18,30 6,18" stroke={stroke} strokeWidth={2.2} />
          <circle cx={18} cy={18} r={6} stroke={stroke} strokeDasharray="2 2" strokeWidth={1.8} />
          <circle cx={24} cy={12} r={2.4} fill={stroke} />
        </svg>
      );
    case 'logistic-regression':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <path d="M5 28C15 28 16 8 31 8" stroke={stroke} strokeWidth={2.6} strokeLinecap="round" />
          <line x1={5} y1={18} x2={31} y2={18} stroke={stroke} strokeDasharray="2.5 2.5" strokeWidth={1.5} />
        </svg>
      );
    case 'svm':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <line x1={6} y1={28} x2={26} y2={8} stroke={stroke} strokeWidth={2.4} />
          <line x1={4} y1={22} x2={20} y2={6} stroke={stroke} strokeDasharray="2 2" strokeWidth={1.5} />
          <line x1={12} y1={30} x2={30} y2={12} stroke={stroke} strokeDasharray="2 2" strokeWidth={1.5} />
          <circle cx={10} cy={16} r={2.5} fill={stroke} />
          <circle cx={24} cy={22} r={2.5} fill={stroke} />
        </svg>
      );
    case 'decision-tree':
    case 'hierarchical':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <path d="M18 8V15M18 15L9 26M18 15L27 26" stroke={stroke} strokeWidth={2.2} strokeLinecap="round" />
          <circle cx={18} cy={8} r={3} fill={stroke} />
          <circle cx={9} cy={27} r={3} fill={stroke} />
          <circle cx={27} cy={27} r={3} fill={stroke} />
        </svg>
      );
    case 'random-forest':
    case 'gradient-boosting':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <path d="M10 11L5 25H15L10 11Z" stroke={stroke} strokeWidth={2} strokeLinejoin="round" />
          <path d="M18 7L12 27H24L18 7Z" fill={stroke} fillOpacity={0.18} stroke={stroke} strokeWidth={2} strokeLinejoin="round" />
          <path d="M26 12L21 25H31L26 12Z" stroke={stroke} strokeWidth={2} strokeLinejoin="round" />
        </svg>
      );
    case 'knn':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <circle cx={18} cy={18} r={11} stroke={stroke} strokeDasharray="3 2.5" strokeWidth={1.6} />
          <circle cx={18} cy={18} r={3} fill={stroke} />
          <circle cx={12} cy={13} r={2.2} stroke={stroke} strokeWidth={2} />
          <circle cx={24} cy={14} r={2.2} stroke={stroke} strokeWidth={2} />
          <circle cx={21} cy={24} r={2.2} stroke={stroke} strokeWidth={2} />
        </svg>
      );
    case 'naive-bayes':
    case 'gmm':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <path d="M4 27C8 27 10 9 14 9C18 9 20 27 24 27" stroke={stroke} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M12 27C16 27 18 11 22 11C26 11 28 27 32 27" stroke={stroke} strokeWidth={2} strokeDasharray="2.5 2" strokeLinecap="round" />
        </svg>
      );
    case 'kmeans':
    case 'dbscan':
    case 'tsne-umap':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <circle cx={11} cy={13} r={4.5} fill={stroke} fillOpacity={0.25} stroke={stroke} strokeWidth={1.8} />
          <circle cx={24} cy={12} r={3.5} fill={stroke} fillOpacity={0.25} stroke={stroke} strokeWidth={1.8} />
          <circle cx={19} cy={25} r={5} fill={stroke} fillOpacity={0.25} stroke={stroke} strokeWidth={1.8} />
          <circle cx={11} cy={13} r={1.8} fill={stroke} />
          <circle cx={24} cy={12} r={1.6} fill={stroke} />
          <circle cx={19} cy={25} r={1.8} fill={stroke} />
        </svg>
      );
    case 'pca':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <path d="M6 27L30 9" stroke={stroke} strokeWidth={2.4} strokeLinecap="round" />
          <path d="M14 14L24 24" stroke={stroke} strokeDasharray="2.5 2.5" strokeWidth={1.8} />
          <circle cx={11} cy={20} r={2} fill={stroke} />
          <circle cx={25} cy={16} r={2} fill={stroke} />
        </svg>
      );
    case 'mlp':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <path d="M8 12L18 9M8 12L18 18M8 24L18 18M8 24L18 27M18 9L28 18M18 18L28 18M18 27L28 18" stroke={stroke} strokeWidth={1.4} />
          <circle cx={8} cy={12} r={2.4} fill={stroke} />
          <circle cx={8} cy={24} r={2.4} fill={stroke} />
          <circle cx={18} cy={9} r={2.4} fill={stroke} />
          <circle cx={18} cy={18} r={2.4} fill={stroke} />
          <circle cx={18} cy={27} r={2.4} fill={stroke} />
          <circle cx={28} cy={18} r={2.8} fill={stroke} />
        </svg>
      );
    case 'cnn':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <rect x={6} y={7} width={16} height={16} rx={2} stroke={stroke} strokeWidth={2} />
          <rect x={14} y={13} width={16} height={16} rx={2} fill={stroke} fillOpacity={0.14} stroke={stroke} strokeWidth={2} />
        </svg>
      );
    case 'rnn-lstm':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <rect x={9} y={13} width={18} height={13} rx={3} stroke={stroke} strokeWidth={2.2} />
          <path d="M18 13C18 6 28 6 28 13" stroke={stroke} strokeWidth={2} strokeLinecap="round" />
          <circle cx={14} cy={19.5} r={1.8} fill={stroke} />
          <circle cx={22} cy={19.5} r={1.8} fill={stroke} />
        </svg>
      );
    case 'gnn':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <path d="M9 12L18 7L27 14L22 27L10 25Z" stroke={stroke} strokeWidth={1.8} />
          <path d="M9 12L22 27M18 7L10 25" stroke={stroke} strokeWidth={1.4} />
          <circle cx={9} cy={12} r={2.5} fill={stroke} />
          <circle cx={18} cy={7} r={2.5} fill={stroke} />
          <circle cx={27} cy={14} r={2.5} fill={stroke} />
          <circle cx={22} cy={27} r={2.5} fill={stroke} />
          <circle cx={10} cy={25} r={2.5} fill={stroke} />
        </svg>
      );
    case 'transformer':
    case 'llm':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <path d="M7 24Q18 6 29 24" stroke={stroke} strokeWidth={2.4} strokeLinecap="round" />
          <path d="M7 24Q14 14 21 24" stroke={stroke} strokeWidth={1.8} strokeOpacity={0.65} />
          <circle cx={7} cy={24} r={2.6} fill={stroke} />
          <circle cx={21} cy={24} r={2.2} fill={stroke} />
          <circle cx={29} cy={24} r={2.6} fill={stroke} />
        </svg>
      );
    case 'mamba-ssm':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <path d="M4 18C9 8 15 28 20 18C24 10 29 22 32 16" stroke={stroke} strokeWidth={2.5} strokeLinecap="round" />
          <line x1={4} y1={18} x2={32} y2={18} stroke={stroke} strokeDasharray="2.5 2.5" strokeWidth={1.4} />
        </svg>
      );
    case 'moe':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <circle cx={7} cy={18} r={2.8} fill={stroke} />
          <path d="M10 18L21 9M10 18L21 18" stroke={stroke} strokeWidth={2.2} />
          <path d="M10 18L21 27" stroke={stroke} strokeOpacity={0.35} strokeDasharray="2 2" strokeWidth={1.8} />
          <rect x={21} y={6} width={9} height={6} rx={1.5} fill={stroke} />
          <rect x={21} y={15} width={9} height={6} rx={1.5} fill={stroke} />
          <rect x={21} y={24} width={9} height={6} rx={1.5} stroke={stroke} strokeWidth={1.5} opacity={0.4} />
        </svg>
      );
    case 'vae':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <path d="M6 8L15 16V20L6 28V8ZM30 8L21 16V20L30 28V8Z" stroke={stroke} strokeWidth={2} strokeLinejoin="round" />
          <circle cx={18} cy={18} r={2.3} fill={stroke} />
        </svg>
      );
    case 'gan':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <circle cx={13} cy={18} r={7} stroke={stroke} strokeWidth={2.2} />
          <circle cx={23} cy={18} r={7} stroke={stroke} strokeDasharray="2.5 2" strokeWidth={2.2} />
        </svg>
      );
    case 'diffusion':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <circle cx={18} cy={18} r={10} stroke={stroke} strokeDasharray="2 3" strokeWidth={2} />
          <circle cx={18} cy={18} r={5.5} stroke={stroke} strokeWidth={2.2} />
          <circle cx={18} cy={18} r={2.2} fill={stroke} />
        </svg>
      );
    case 'dqn':
    case 'ppo':
      return (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none" aria-hidden="true">
          <rect x={6} y={6} width={24} height={24} rx={5} stroke={stroke} strokeWidth={2} />
          <path d="M12 23L18 17L24 12M24 12H18M24 12V18" stroke={stroke} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}
