import { useMemo, useState } from 'react';
import * as d3 from 'd3';
import { ArrowRight } from 'lucide-react';
import { getModelsByParadigm, PARADIGMS } from '../data';
import type { ModelSpec } from '../data/types';

interface TreeNodeData {
  name: string;
  paradigmId?: string;
  model?: ModelSpec;
  children?: TreeNodeData[];
}

export function TaxonomyTreeD3({ onSelectModel }: { onSelectModel: (id: string) => void }) {
  const [preview, setPreview] = useState<ModelSpec | null>(null);

  const root = useMemo(() => {
    const data: TreeNodeData = {
      name: 'Machine Learning',
      children: PARADIGMS.map((p) => ({
        name: p.shortName,
        paradigmId: p.id,
        children: getModelsByParadigm(p.id).map((m) => ({
          name: m.shortName,
          paradigmId: p.id,
          model: m,
        })),
      })),
    };
    const h = d3.hierarchy(data);
    const layout = d3.tree<TreeNodeData>().size([780, 680]);
    return layout(h);
  }, []);

  const accentVar = (pid?: string) => {
    switch (pid) {
      case 'supervised-linear': return 'var(--p-linear)';
      case 'supervised-trees': return 'var(--p-trees)';
      case 'unsupervised': return 'var(--p-unsup)';
      case 'deep-core': return 'var(--p-deep)';
      case 'sequence-llm': return 'var(--p-seq)';
      case 'generative': return 'var(--p-gen)';
      case 'reinforcement': return 'var(--p-rl)';
      default: return 'var(--ink)';
    }
  };

  return (
    <div className="taxonomy-frame">
      <div className="taxonomy-svg-wrap">
        <svg className="taxonomy-svg" viewBox="0 0 1040 820" role="img" aria-label="Interactive D3 Taxonomy Tree of 7 ML paradigms and 28 models">
          <g transform="translate(180, 20)">
            {root.links().map((link, i) => {
              const s = link.source;
              const t = link.target;
              const color = accentVar(t.data.paradigmId);
              return (
                <path
                  key={i}
                  d={`M${s.y},${s.x} C${(s.y + t.y) / 2},${s.x} ${(s.y + t.y) / 2},${t.x} ${t.y},${t.x}`}
                  fill="none"
                  stroke={color}
                  strokeOpacity={0.55}
                  strokeWidth={s.depth === 0 ? 2.6 : 1.7}
                />
              );
            })}

            {root.descendants().map((d, i) => {
              const color = accentVar(d.data.paradigmId);
              const isModel = Boolean(d.data.model);
              const isSelected = preview?.id === d.data.model?.id;
              return (
                <g
                  key={i}
                  transform={`translate(${d.y},${d.x})`}
                  style={{ cursor: isModel ? 'pointer' : 'default' }}
                  onClick={() => {
                    if (d.data.model) {
                      setPreview(d.data.model);
                    }
                  }}
                  onDoubleClick={() => {
                    if (d.data.model) onSelectModel(d.data.model.id);
                  }}
                >
                  <circle
                    r={d.depth === 0 ? 8 : d.depth === 1 ? 6.5 : isSelected ? 7.5 : 5.5}
                    fill={isSelected ? color : d.depth === 0 ? 'var(--ink)' : 'var(--bg-surface)'}
                    stroke={color}
                    strokeWidth={2.5}
                  />
                  {d.depth === 0 && (
                    <text x={-14} y={5} textAnchor="end" fontSize={14} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-display)">
                      {d.data.name}
                    </text>
                  )}
                  {d.depth === 1 && (
                    <text x={-12} y={4} textAnchor="end" fontSize={12} fontWeight={700} fill={color}>
                      {d.data.name}
                    </text>
                  )}
                  {d.depth === 2 && (
                    <text
                      x={12}
                      y={4}
                      fontSize={12.5}
                      fontWeight={isSelected ? 700 : 600}
                      fill={isSelected ? color : 'var(--ink)'}
                    >
                      {d.data.name}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <div className="taxonomy-preview-bar" data-paradigm={preview?.paradigm ?? 'supervised-linear'}>
        {preview ? (
          <>
            <div>
              <strong style={{ display: 'block', fontSize: '1.05rem', color: 'var(--ink)' }}>
                {preview.name} <span className="muted" style={{ fontWeight: 500 }}>({preview.year})</span>
              </strong>
              <span style={{ fontSize: '0.94rem', color: 'var(--ink-secondary)' }}>{preview.tagline}</span>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onSelectModel(preview.id)}>
              Open Deep Dive <ArrowRight size={15} aria-hidden="true" />
            </button>
          </>
        ) : (
          <span className="muted" style={{ fontSize: '0.94rem' }}>
            Tap any of the 28 nodes in the tree to preview it — double-tap to launch its interactive lab.
          </span>
        )}
      </div>
    </div>
  );
}
