import { useMemo, useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { MODELS, PARADIGM_MAP } from '../data';

interface HeaderProps {
  currentPath: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
  onOpenDrawer: () => void;
  drawerOpen: boolean;
}

export function Header({
  currentPath,
  theme,
  onToggleTheme,
  onNavigate,
  onOpenDrawer,
  drawerOpen,
}: HeaderProps) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return MODELS.filter((m) =>
      `${m.name} ${m.shortName} ${m.tagline} ${m.analogy} ${m.canSolve.join(' ')} ${PARADIGM_MAP[m.paradigm].name}`
        .toLowerCase()
        .includes(q),
    ).slice(0, 7);
  }, [query]);

  return (
    <header className="site-header">
      <div className="header-inner">
        <a
          href="/"
          className="brand-link"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
        >
          <img src="/favicon.svg" alt="" className="brand-mark" width={32} height={32} />
          <span className="brand-title">ML Visual Atlas</span>
        </a>

        <search className="header-search" aria-label="Search ML models">
          <div className="search-field">
            <Search size={17} className="search-icon" aria-hidden="true" />
            <label htmlFor="global-search" className="visually-hidden">
              Search 28 machine learning models
            </label>
            <input
              id="global-search"
              type="search"
              className="search-input"
              placeholder="Search models, math, use cases..."
              value={query}
              onFocus={() => setFocused(true)}
              onBlur={() => window.setTimeout(() => setFocused(false), 160)}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                className="search-clear"
                aria-label="Clear search"
                onClick={() => setQuery('')}
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
          {focused && query.trim().length > 0 && (
            <div className="search-results" role="listbox" aria-label="Matching models">
              {matches.length === 0 ? (
                <div style={{ padding: '0.75rem', fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
                  No matching models found.
                </div>
              ) : (
                matches.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className="search-result-item"
                    data-paradigm={m.paradigm}
                    onMouseDown={() => {
                      onNavigate(`/model/${m.id}`);
                      setQuery('');
                      setFocused(false);
                    }}
                  >
                    <span className="search-result-dot" aria-hidden="true" />
                    <span>
                      <span className="search-result-title">{m.name}</span>
                      <span className="search-result-sub">{PARADIGM_MAP[m.paradigm].shortName} · {m.year}</span>
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </search>

        <nav className="desktop-nav" aria-label="Primary">
          <a
            href="/"
            className="nav-link"
            aria-current={currentPath === '/' ? 'page' : undefined}
            onClick={(e) => { e.preventDefault(); onNavigate('/'); }}
          >
            Atlas
          </a>
          <a
            href="/finder"
            className="nav-link"
            aria-current={currentPath === '/finder' ? 'page' : undefined}
            onClick={(e) => { e.preventDefault(); onNavigate('/finder'); }}
          >
            Finder
          </a>
          <a
            href="/compare"
            className="nav-link"
            aria-current={currentPath.startsWith('/compare') ? 'page' : undefined}
            onClick={(e) => { e.preventDefault(); onNavigate('/compare'); }}
          >
            Compare
          </a>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            onClick={onToggleTheme}
          >
            {theme === 'dark' ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
          </button>
          <button
            type="button"
            id="drawer-open"
            className="icon-btn menu-btn"
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="nav-drawer"
            onClick={onOpenDrawer}
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
