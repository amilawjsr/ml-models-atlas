import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, GitBranch, LayoutGrid, Scale } from 'lucide-react';
import { getModelsByParadigm, getNextPrevModels, MODEL_MAP, MODELS, PARADIGMS } from './data';
import type { ParadigmId } from './data/types';
import { Header } from './components/Header';
import { ModelCompare } from './components/ModelCompare';
import { ModelDeepDive } from './components/ModelDeepDive';
import { ModelGlyph } from './components/ModelGlyph';
import { NavDrawer } from './components/NavDrawer';
import { ProblemFinder } from './components/ProblemFinder';
import { TaxonomyTreeD3 } from './components/TaxonomyTreeD3';

function getInitialTheme(): 'light' | 'dark' {
  const stored = window.localStorage.getItem('ml-atlas-theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function App() {
  const [urlPath, setUrlPath] = useState(() => window.location.pathname + window.location.search);
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedParadigm, setSelectedParadigm] = useState<ParadigmId | 'all'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'tree'>(() =>
    window.innerWidth >= 900 ? 'tree' : 'grid',
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('ml-atlas-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onPop = () => setUrlPath(window.location.pathname + window.location.search);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((next: string) => {
    if (next === window.location.pathname + window.location.search) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.history.pushState({}, '', next);
    setUrlPath(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const [pathname, searchStr] = urlPath.split('?');
  const searchParams = useMemo(() => new URLSearchParams(searchStr ?? ''), [searchStr]);
  const modelMatch = pathname.match(/^\/model\/([^/]+)$/);
  const activeModel = modelMatch ? MODEL_MAP[modelMatch[1]] : undefined;

  useEffect(() => {
    if (activeModel) {
      document.title = `${activeModel.name} | ML Visual Atlas`;
    } else if (pathname === '/finder') {
      document.title = 'Problem → Model Finder | ML Visual Atlas';
    } else if (pathname === '/compare') {
      document.title = 'Compare Any 2 Models | ML Visual Atlas';
    } else {
      document.title = 'ML Models Visual Atlas — Every Machine Learning Model Decoded';
    }
  }, [activeModel, pathname]);

  const filteredParadigms =
    selectedParadigm === 'all' ? PARADIGMS : PARADIGMS.filter((p) => p.id === selectedParadigm);

  const adjacent = activeModel ? getNextPrevModels(activeModel.id) : null;

  return (
    <div className="app-shell">
      <a href="#page-title" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <Header
        currentPath={pathname}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onNavigate={navigate}
        onOpenDrawer={() => setDrawerOpen(true)}
        drawerOpen={drawerOpen}
      />

      <NavDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        currentPath={pathname}
        onNavigate={navigate}
      />

      <main className="main-content">
        {activeModel ? (
          <ModelDeepDive model={activeModel} onNavigate={navigate} />
        ) : pathname === '/finder' ? (
          <ProblemFinder onNavigate={navigate} />
        ) : pathname === '/compare' ? (
          <ModelCompare
            initialA={searchParams.get('a') ?? undefined}
            initialB={searchParams.get('b') ?? undefined}
            onNavigate={navigate}
          />
        ) : (
          <>
            {/* Hero */}
            <section className="hero">
              <div className="container hero-grid">
                <div>
                  <div className="hero-kicker">Interactive Visual Field Guide</div>
                  <h1 id="page-title" tabIndex={-1}>
                    Every Machine Learning Model, Decoded Visually.
                  </h1>
                  <p className="hero-lead">
                    No walls of textbook prose. Tap, drag, and play with live D3 simulations to see
                    exact input-to-output flows, plain-English math, and where every model wins or breaks.
                  </p>
                  <div className="hero-cta-row">
                    <a
                      href="/model/transformer"
                      className="btn btn-primary"
                      onClick={(e) => { e.preventDefault(); navigate('/model/transformer'); }}
                    >
                      Start with Transformers <ArrowRight size={17} aria-hidden="true" />
                    </a>
                    <a
                      href="/finder"
                      className="btn btn-secondary"
                      onClick={(e) => { e.preventDefault(); navigate('/finder'); }}
                    >
                      <Compass size={17} aria-hidden="true" /> Model Finder
                    </a>
                    <a
                      href="/compare"
                      className="btn btn-ghost"
                      onClick={(e) => { e.preventDefault(); navigate('/compare'); }}
                    >
                      <Scale size={17} aria-hidden="true" /> Compare Any 2
                    </a>
                  </div>
                </div>

                <div className="hero-stats" aria-label="Atlas coverage">
                  <div>
                    <div className="hero-stat-value">{MODELS.length}</div>
                    <div className="hero-stat-label">Canonical Models</div>
                  </div>
                  <div>
                    <div className="hero-stat-value">{PARADIGMS.length}</div>
                    <div className="hero-stat-label">ML Paradigms</div>
                  </div>
                  <div>
                    <div className="hero-stat-value">12</div>
                    <div className="hero-stat-label">Interactive Labs</div>
                  </div>
                </div>
              </div>
            </section>

            {/* Taxonomy Explorer */}
            <section className="container section-block" aria-labelledby="taxonomy-heading">
              <div className="section-header">
                <div>
                  <div className="section-eyebrow">Complete Taxonomy</div>
                  <h2 id="taxonomy-heading">Explore All 7 Paradigms</h2>
                </div>
                <div className="segmented" role="group" aria-label="Taxonomy view mode">
                  <button
                    type="button"
                    className="seg-btn"
                    aria-pressed={viewMode === 'tree'}
                    onClick={() => setViewMode('tree')}
                  >
                    <GitBranch size={16} aria-hidden="true" /> Tree Map
                  </button>
                  <button
                    type="button"
                    className="seg-btn"
                    aria-pressed={viewMode === 'grid'}
                    onClick={() => setViewMode('grid')}
                  >
                    <LayoutGrid size={16} aria-hidden="true" /> Card Atlas
                  </button>
                </div>
              </div>

              {viewMode === 'tree' && (
                <TaxonomyTreeD3 onSelectModel={(id) => navigate(`/model/${id}`)} />
              )}

              <div className="filter-strip" role="group" aria-label="Filter by ML paradigm">
                <button
                  type="button"
                  className="filter-chip"
                  aria-pressed={selectedParadigm === 'all'}
                  onClick={() => setSelectedParadigm('all')}
                >
                  All 28 Models
                </button>
                {PARADIGMS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="filter-chip"
                    data-paradigm={p.id}
                    aria-pressed={selectedParadigm === p.id}
                    onClick={() => setSelectedParadigm(p.id)}
                  >
                    <span className="chip-dot" aria-hidden="true" />
                    {p.shortName}
                  </button>
                ))}
              </div>

              {filteredParadigms.map((p) => {
                const list = getModelsByParadigm(p.id);
                return (
                  <section key={p.id} className="paradigm-section" data-paradigm={p.id}>
                    <div className="paradigm-head">
                      <div>
                        <h3>{p.name}</h3>
                        <p className="muted" style={{ fontSize: '0.96rem', marginBlockStart: '0.2rem' }}>{p.tagline}</p>
                      </div>
                      <span className="paradigm-signal">{p.learningSignal}</span>
                    </div>

                    <div className="models-grid">
                      {list.map((m) => (
                        <a
                          key={m.id}
                          href={`/model/${m.id}`}
                          className="model-card"
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(`/model/${m.id}`);
                          }}
                        >
                          <div className="model-card-top">
                            <div className="model-glyph-box">
                              <ModelGlyph engine={m.simEngine} />
                            </div>
                            <span className="model-card-tag">{m.year}</span>
                          </div>
                          <span className="model-card-title">{m.name}</span>
                          <span className="model-card-desc">{m.tagline}</span>
                          <div className="model-card-foot">
                            <span>Play Lab &amp; Math</span>
                            <ArrowRight size={16} aria-hidden="true" />
                          </div>
                        </a>
                      ))}
                    </div>
                  </section>
                );
              })}
            </section>
          </>
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span>
            <strong>ML Visual Atlas</strong> — 28 models · 7 paradigms · 12 live D3 visual labs
          </span>
          <span>Built with React, TypeScript, D3.js &amp; KaTeX</span>
        </div>
      </footer>

      {/* Mobile Bottom Prev / Atlas / Next Bar */}
      <nav className="mobile-bottom-nav" aria-label="Quick navigation">
        {adjacent ? (
          <>
            <a
              href={`/model/${adjacent.prev.id}`}
              className="mobile-nav-btn"
              onClick={(e) => { e.preventDefault(); navigate(`/model/${adjacent.prev.id}`); }}
            >
              <ArrowLeft size={16} aria-hidden="true" /> {adjacent.prev.shortName}
            </a>
            <a
              href="/"
              className="mobile-nav-btn is-center"
              onClick={(e) => { e.preventDefault(); navigate('/'); }}
            >
              All 28
            </a>
            <a
              href={`/model/${adjacent.next.id}`}
              className="mobile-nav-btn is-next"
              onClick={(e) => { e.preventDefault(); navigate(`/model/${adjacent.next.id}`); }}
            >
              {adjacent.next.shortName} <ArrowRight size={16} aria-hidden="true" />
            </a>
          </>
        ) : (
          <>
            <a
              href="/"
              className="mobile-nav-btn"
              onClick={(e) => { e.preventDefault(); navigate('/'); }}
            >
              <LayoutGrid size={16} aria-hidden="true" /> Atlas
            </a>
            <a
              href="/finder"
              className="mobile-nav-btn is-center"
              onClick={(e) => { e.preventDefault(); navigate('/finder'); }}
            >
              <Compass size={16} aria-hidden="true" /> Finder
            </a>
            <a
              href="/compare"
              className="mobile-nav-btn is-next"
              onClick={(e) => { e.preventDefault(); navigate('/compare'); }}
            >
              <Scale size={16} aria-hidden="true" /> Compare
            </a>
          </>
        )}
      </nav>
    </div>
  );
}
