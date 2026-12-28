import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, GitBranch, LayoutGrid, Scale } from 'lucide-react';
import { getModelsByParadigm, getNextPrevModels, MODEL_MAP, MODELS, PARADIGMS } from './data';
import type { ParadigmId } from './data/types';
import { Header } from './components/Header';
import { HeroInteractiveStage } from './components/HeroInteractiveStage';
import { ModelArtwork } from './components/ModelArtwork';
import { ModelCompare } from './components/ModelCompare';
import { ModelDeepDive } from './components/ModelDeepDive';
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
  const [viewMode, setViewMode] = useState<'grid' | 'tree'>('grid');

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
    if (activeModel) document.title = `${activeModel.name} | ML Atlas`;
    else if (pathname === '/finder') document.title = 'Finder | ML Atlas';
    else if (pathname === '/compare') document.title = 'Compare | ML Atlas';
    else document.title = 'ML Models Atlas — Interactive Visual Playground';
  }, [activeModel, pathname]);

  const filteredParadigms =
    selectedParadigm === 'all' ? PARADIGMS : PARADIGMS.filter((p) => p.id === selectedParadigm);
  const adjacent = activeModel ? getNextPrevModels(activeModel.id) : null;

  return (
    <div className="app-shell">
      <a href="#page-title" className="skip-link visually-hidden">Skip to content</a>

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
            {/* Interactive Above-the-Fold Hero */}
            <section className="hero">
              <div className="container hero-grid">
                <div>
                  <h1 id="page-title" tabIndex={-1}>
                    Feel how every ML model works.
                  </h1>
                  <p className="hero-lead">
                    Touch real simulations, animated data flows, and visual math — zero textbook walls.
                  </p>
                  <div className="hero-cta-row">
                    <a
                      href="/model/transformer"
                      className="btn btn-primary"
                      onClick={(e) => { e.preventDefault(); navigate('/model/transformer'); }}
                    >
                      Launch Transformer <ArrowRight size={17} aria-hidden="true" />
                    </a>
                    <a
                      href="/finder"
                      className="btn btn-secondary"
                      onClick={(e) => { e.preventDefault(); navigate('/finder'); }}
                    >
                      <Compass size={17} aria-hidden="true" /> Model Finder
                    </a>
                  </div>
                  <div className="hero-meta-row" aria-label="Atlas scope">
                    <span><strong>{MODELS.length}</strong> models</span>
                    <span><strong>{PARADIGMS.length}</strong> paradigms</span>
                    <span><strong>12</strong> live labs</span>
                  </div>
                </div>

                <HeroInteractiveStage theme={theme} />
              </div>
            </section>

            {/* Visual Specimen Catalog */}
            <section className="container section-block" aria-labelledby="taxonomy-heading">
              <div className="section-header">
                <h2 id="taxonomy-heading">Explore All 7 Paradigms</h2>
                <div className="segmented" role="group" aria-label="View mode">
                  <button type="button" className="seg-btn" aria-pressed={viewMode === 'grid'} onClick={() => setViewMode('grid')}>
                    <LayoutGrid size={16} aria-hidden="true" /> Cards
                  </button>
                  <button type="button" className="seg-btn" aria-pressed={viewMode === 'tree'} onClick={() => setViewMode('tree')}>
                    <GitBranch size={16} aria-hidden="true" /> Map
                  </button>
                </div>
              </div>

              {viewMode === 'tree' && (
                <TaxonomyTreeD3 onSelectModel={(id) => navigate(`/model/${id}`)} />
              )}

              <div className="filter-strip" role="group" aria-label="Filter by paradigm">
                <button type="button" className="filter-chip" aria-pressed={selectedParadigm === 'all'} onClick={() => setSelectedParadigm('all')}>
                  All 28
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
                      <div className="paradigm-title-row">
                        <span className="paradigm-bar" aria-hidden="true" />
                        <h3>{p.name}</h3>
                      </div>
                      <span className="paradigm-signal">{p.learningSignal}</span>
                    </div>

                    <div className="models-grid">
                      {list.map((m) => (
                        <a
                          key={m.id}
                          href={`/model/${m.id}`}
                          className="model-card"
                          onClick={(e) => { e.preventDefault(); navigate(`/model/${m.id}`); }}
                        >
                          <div className="card-art">
                            <ModelArtwork engine={m.simEngine} />
                          </div>
                          <div className="card-body">
                            <div className="card-meta">
                              <span>{p.shortName}</span>
                              <span>{m.year}</span>
                            </div>
                            <span className="card-title">{m.name}</span>
                            <span className="card-hook">{m.tagline}</span>
                            <span className="card-cta">
                              Play Lab <ArrowRight size={15} aria-hidden="true" />
                            </span>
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
          <span><strong>ML Visual Atlas</strong> · 28 interactive models</span>
          <span>React · TypeScript · D3.js · Canvas · KaTeX</span>
        </div>
      </footer>

      <nav className="mobile-bottom-nav" aria-label="Quick navigation">
        {adjacent ? (
          <>
            <a href={`/model/${adjacent.prev.id}`} className="mobile-nav-btn" onClick={(e) => { e.preventDefault(); navigate(`/model/${adjacent.prev.id}`); }}>
              <ArrowLeft size={16} aria-hidden="true" /> <span className="mobile-nav-label">{adjacent.prev.shortName}</span>
            </a>
            <a href="/" className="mobile-nav-btn is-center" onClick={(e) => { e.preventDefault(); navigate('/'); }}>
              <LayoutGrid size={15} aria-hidden="true" /> All 28
            </a>
            <a href={`/model/${adjacent.next.id}`} className="mobile-nav-btn is-next" onClick={(e) => { e.preventDefault(); navigate(`/model/${adjacent.next.id}`); }}>
              <span className="mobile-nav-label">{adjacent.next.shortName}</span> <ArrowRight size={16} aria-hidden="true" />
            </a>
          </>
        ) : (
          <>
            <a href="/" className="mobile-nav-btn" onClick={(e) => { e.preventDefault(); navigate('/'); }}>
              <LayoutGrid size={16} aria-hidden="true" /> Atlas
            </a>
            <a href="/finder" className="mobile-nav-btn is-center" onClick={(e) => { e.preventDefault(); navigate('/finder'); }}>
              <Compass size={16} aria-hidden="true" /> Finder
            </a>
            <a href="/compare" className="mobile-nav-btn is-next" onClick={(e) => { e.preventDefault(); navigate('/compare'); }}>
              <Scale size={16} aria-hidden="true" /> Compare
            </a>
          </>
        )}
      </nav>
    </div>
  );
}
