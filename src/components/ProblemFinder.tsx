import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { recommendModels } from '../data';
import type { DataTypeTag, GoalTag, PriorityTag } from '../data/types';
import { ModelGlyph } from './ModelGlyph';

const DATA_OPTS: { id: DataTypeTag; label: string; hint: string }[] = [
  { id: 'tabular', label: 'Table / Spreadsheet', hint: 'Rows & columns' },
  { id: 'image', label: 'Images / Video', hint: 'Pixels & grids' },
  { id: 'text', label: 'Text / Code', hint: 'Words & tokens' },
  { id: 'audio-series', label: 'Time Series / Audio', hint: 'Waveforms & logs' },
  { id: 'graph', label: 'Graph / Network', hint: 'Nodes & links' },
  { id: 'environment', label: 'Game / Robot Sim', hint: 'Actions & rewards' },
];

const GOAL_OPTS: { id: GoalTag; label: string; hint: string }[] = [
  { id: 'predict-number', label: 'Predict a Number', hint: 'Price, demand, temperature' },
  { id: 'classify', label: 'Classify / Label', hint: 'Spam, fraud, diagnosis' },
  { id: 'group-compress', label: 'Group or Compress', hint: 'Clusters or 2D map' },
  { id: 'generate', label: 'Generate New Data', hint: 'Text, images, audio' },
  { id: 'decide-act', label: 'Pick Best Actions', hint: 'Control & strategy' },
];

const PRIORITY_OPTS: { id: PriorityTag; label: string; hint: string }[] = [
  { id: 'explainable', label: 'Easy to Explain', hint: 'Auditable rules & weights' },
  { id: 'fast-small', label: 'Fast & Small Data', hint: 'Runs quickly on CPU' },
  { id: 'max-accuracy', label: 'Top Accuracy', hint: 'Win benchmarks' },
  { id: 'scale-modern', label: 'Massive Scale', hint: 'Modern foundation AI' },
];

export function ProblemFinder({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [dataType, setDataType] = useState<DataTypeTag>('tabular');
  const [goal, setGoal] = useState<GoalTag>('classify');
  const [priority, setPriority] = useState<PriorityTag>('max-accuracy');

  const recs = useMemo(() => recommendModels(dataType, goal, priority), [dataType, goal, priority]);

  return (
    <div className="container-narrow section-block">
      <div className="section-eyebrow">Decision Wizard</div>
      <h1 id="page-title" tabIndex={-1} style={{ marginBlockEnd: '0.6rem' }}>
        Find the Right Model in 3 Taps
      </h1>
      <p className="muted" style={{ marginBlockEnd: '2rem', fontSize: '1.08rem' }}>
        Tell us your data shape, your goal, and what matters most. We rank the best-fitting models live.
      </p>

      <div className="wizard-steps">
        <div className="wizard-group">
          <h2>1. What does your input look like?</h2>
          <div className="wizard-options">
            {DATA_OPTS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className="wizard-option"
                aria-pressed={dataType === opt.id}
                onClick={() => setDataType(opt.id)}
              >
                <strong>{opt.label}</strong>
                <span style={{ fontSize: '0.86rem', opacity: 0.78 }}>{opt.hint}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="wizard-group">
          <h2>2. What do you want out?</h2>
          <div className="wizard-options">
            {GOAL_OPTS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className="wizard-option"
                aria-pressed={goal === opt.id}
                onClick={() => setGoal(opt.id)}
              >
                <strong>{opt.label}</strong>
                <span style={{ fontSize: '0.86rem', opacity: 0.78 }}>{opt.hint}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="wizard-group">
          <h2>3. What is your top priority?</h2>
          <div className="wizard-options">
            {PRIORITY_OPTS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className="wizard-option"
                aria-pressed={priority === opt.id}
                onClick={() => setPriority(opt.id)}
              >
                <strong>{opt.label}</strong>
                <span style={{ fontSize: '0.86rem', opacity: 0.78 }}>{opt.hint}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <section aria-labelledby="recs-heading">
        <h2 id="recs-heading" style={{ marginBlockEnd: '1rem' }}>
          Top Matches for Your Problem
        </h2>
        <div className="models-grid">
          {recs.map((rec, idx) => (
            <a
              key={rec.model.id}
              href={`/model/${rec.model.id}`}
              className="model-card"
              data-paradigm={rec.model.paradigm}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/model/${rec.model.id}`);
              }}
            >
              <div className="model-card-top">
                <div className="model-glyph-box">
                  <ModelGlyph engine={rec.model.simEngine} />
                </div>
                <span className="model-card-tag">#{idx + 1} Match</span>
              </div>
              <span className="model-card-title">{rec.model.name}</span>
              <span className="model-card-desc">{rec.reason}</span>
              <div className="model-card-foot">
                <span>Explore Visual Lab</span>
                <ArrowRight size={16} aria-hidden="true" />
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
