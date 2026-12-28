import { useMemo, useState } from 'react';
import katex from 'katex';
import type { MathSpec } from '../data/types';

export function VisualMathDecoder({ math }: { math: MathSpec }) {
  const [selectedId, setSelectedId] = useState<string>(math.terms[0]?.id ?? '');

  const html = useMemo(() => {
    try {
      return katex.renderToString(math.latex, {
        displayMode: true,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return '';
    }
  }, [math.latex]);

  return (
    <section aria-labelledby="math-heading">
      <div className="section-eyebrow">Stage 4 · Visual Math</div>
      <h2 id="math-heading" style={{ marginBlockEnd: '1rem' }}>
        The Core Equation, Decoded in Plain English
      </h2>

      <div className="math-card">
        <div>
          <div
            className="math-formula-box"
            role="img"
            aria-label={math.plainSummary}
            dangerouslySetInnerHTML={{ __html: html }}
          />
          <p style={{ marginBlockStart: '0.75rem', fontSize: '1.02rem', fontWeight: 550, color: 'var(--ink-secondary)' }}>
            {math.plainSummary}
          </p>
        </div>

        <div className="math-terms-grid" role="group" aria-label="Equation symbols">
          {math.terms.map((term) => (
            <button
              key={term.id}
              type="button"
              className="math-term-btn"
              aria-pressed={selectedId === term.id}
              style={{ ['--term-color' as string]: term.color }}
              onClick={() => setSelectedId(term.id)}
            >
              <span className="math-term-symbol">{term.symbol}</span>
              <span className="math-term-name">{term.name}</span>
              <span className="math-term-desc">{term.plainMeaning}</span>
              <span className="math-analogy">Analogy: {term.analogy}</span>
            </button>
          ))}
        </div>

        <details className="worked-details">
          <summary>See a Real-Number Worked Example</summary>
          <div className="worked-body">
            <p><strong>Setup:</strong> {math.workedExample.setup}</p>
            {math.workedExample.steps.map((step, i) => (
              <div key={i} className="worked-step">{step}</div>
            ))}
            <p style={{ fontWeight: 700, color: 'var(--accent)' }}>→ {math.workedExample.result}</p>
          </div>
        </details>
      </div>
    </section>
  );
}
