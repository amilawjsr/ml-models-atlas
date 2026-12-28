import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { recommendModels } from '../data';
import type { DataTypeTag, GoalTag, PriorityTag } from '../data/types';
import { ModelArtwork } from './ModelArtwork';

const DATA_OPTS: { id: DataTypeTag; label: string; hint: string }[] = [
  { id: 'tabular', label: 'Table / CSV', hint: 'Rows & columns' },
  { id: 'image', label: 'Images / Video', hint: 'Pixels & grids' },
  { id: 'text', label: 'Text / Code', hint: 'Tokens & prose' },
  { id: 'audio-series', label: 'Audio / Series', hint: 'Waves & logs' },
  { id: 'graph', label: 'Graph / Network', hint: 'Nodes & links' },
  { id: 'environment', label: 'Game / Robot', hint: 'Actions & rewards' },
];
const GOAL_OPTS: { id: GoalTag; label: string; hint: string }[] = [
  { id: 'predict-number', label: 'Predict Number', hint: 'Price, demand' },
  { id: 'classify', label: 'Classify', hint: 'Spam, fraud' },
  { id: 'group-compress', label: 'Group / Map', hint: 'Clusters, 2D' },
  { id: 'generate', label: 'Generate', hint: 'Images, text' },
  { id: 'decide-act', label: 'Pick Actions', hint: 'Control, RL' },
];
const PRIORITY_OPTS: { id: PriorityTag; label: string; hint: string }[] = [
  { id: 'explainable', label: 'Explainable', hint: 'Clear rules' },
  { id: 'fast-small', label: 'Fast / Small', hint: 'CPU speed' },
  { id: 'max-accuracy', label: 'Top Accuracy', hint: 'Benchmarks' },
  { id: 'scale-modern', label: 'Modern Scale', hint: 'Foundation AI' },
];

export function ProblemFinder({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [dataType, setDataType] = useState<DataTypeTag>('tabular');
  const [goal, setGoal] = useState<GoalTag>('classify');
  const [priority, setPriority] = useState<PriorityTag>('max-accuracy');
  const recs = useMemo(() => recommendModels(dataType, goal, priority), [dataType, goal, priority]);

  return (
    <div className="container-narrow section-block">
      <div className="section-eyebrow">3-Tap Finder</div>
      <h1 id="page-title" tabIndex={-1} style={{ marginBlockEnd: '0.5rem' }}>
        Pick Your Problem. Launch the Model.
      </h1>
      <div className="wizard-steps" style={{ marginBlockStart: '1.5rem' }}>
        <div className="wizard-group">
          <h2>1. Your Input</h2>
          <div className="wizard-options">
            {DATA_OPTS.map((opt) => (
              <button key={opt.id} type="button" className="wizard-option" aria-pressed={dataType === opt.id} onClick={() => setDataType(opt.id)}>
                <strong>{opt.label}</strong>
                <span style={{ fontSize: '0.86rem', opacity: 0.78 }}>{opt.hint}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="wizard-group">
          <h2>2. Your Goal</h2>
          <div className="wizard-options">
            {GOAL_OPTS.map((opt) => (
              <button key={opt.id} type="button" className="wizard-option" aria-pressed={goal === opt.id} onClick={() => setGoal(opt.id)}>
                <strong>{opt.label}</strong>
                <span style={{ fontSize: '0.86rem', opacity: 0.78 }}>{opt.hint}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="wizard-group">
          <h2>3. Top Priority</h2>
          <div className="wizard-options">
            {PRIORITY_OPTS.map((opt) => (
              <button key={opt.id} type="button" className="wizard-option" aria-pressed={priority === opt.id} onClick={() => setPriority(opt.id)}>
                <strong>{opt.label}</strong>
                <span style={{ fontSize: '0.86rem', opacity: 0.78 }}>{opt.hint}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <h2 style={{ marginBlockEnd: '1rem' }}>Best Matches</h2>
      <div className="models-grid">
        {recs.map((rec, idx) => (
          <a
            key={rec.model.id}
            href={`/model/${rec.model.id}`}
            className="model-card"
            data-paradigm={rec.model.paradigm}
            onClick={(e) => { e.preventDefault(); onNavigate(`/model/${rec.model.id}`); }}
          >
            <div className="card-art">
              <ModelArtwork engine={rec.model.simEngine} />
            </div>
            <div className="card-body">
              <div className="card-meta"><span>#{idx + 1} MATCH</span><span>{rec.model.year}</span></div>
              <span className="card-title">{rec.model.name}</span>
              <span className="card-hook">{rec.reason}</span>
              <span className="card-cta">Launch Lab <ArrowRight size={15} aria-hidden="true" /></span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
