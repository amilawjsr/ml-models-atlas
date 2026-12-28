import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { getModelsByParadigm, PARADIGMS } from '../data';

interface NavDrawerProps {
  open: boolean;
  onClose: () => void;
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function NavDrawer({ open, onClose, currentPath, onNavigate }: NavDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const wasVisibleRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!dialog || !scroller || !sheet) return;

    const visibleThreshold = 1 / Math.max(320, window.innerWidth);
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (entry.intersectionRatio >= 0.5) {
          wasVisibleRef.current = true;
        } else if (wasVisibleRef.current && entry.intersectionRatio < visibleThreshold && dialog.open) {
          wasVisibleRef.current = false;
          dialog.close();
          onClose();
        }
      },
      { root: dialog, threshold: [visibleThreshold, 0.5, 1] },
    );
    observer.observe(sheet);

    const onScrollFallback = () => {
      if (sheet.offsetWidth > 0) {
        const ratio = 1 - scroller.scrollLeft / sheet.offsetWidth;
        dialog.style.setProperty('--drawer-backdrop', String(Math.max(0, Math.min(1, ratio))));
      }
    };
    const supportsTimeline = CSS.supports('animation-timeline: scroll()');
    if (!supportsTimeline) {
      scroller.addEventListener('scroll', onScrollFallback, { passive: true });
    }

    return () => {
      observer.disconnect();
      if (!supportsTimeline) scroller.removeEventListener('scroll', onScrollFallback);
    };
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    const scroller = scrollerRef.current;
    if (!dialog || !scroller) return;

    if (open && !dialog.open) {
      wasVisibleRef.current = false;
      dialog.showModal();
      if (!CSS.supports('scroll-initial-target', 'nearest')) {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' as ScrollBehavior });
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            scroller.scrollTo({ left: 0, behavior: 'auto' });
          }),
        );
      } else {
        scroller.scrollTo({ left: 0, behavior: 'auto' });
      }
    }
  }, [open]);

  const triggerClose = () => {
    const scroller = scrollerRef.current;
    if (!scroller) {
      wasVisibleRef.current = false;
      dialogRef.current?.close();
      onClose();
      return;
    }
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
    window.setTimeout(() => {
      if (dialogRef.current?.open) {
        wasVisibleRef.current = false;
        dialogRef.current.close();
        onClose();
      }
    }, 380);
  };

  const go = (path: string) => {
    onNavigate(path);
    triggerClose();
  };

  return (
    <dialog
      ref={dialogRef}
      id="nav-drawer"
      className="Drawer"
      aria-label="Atlas navigation drawer"
      onClick={(e) => {
        if (sheetRef.current && !sheetRef.current.contains(e.target as Node)) {
          triggerClose();
        }
      }}
      onCancel={(e) => {
        if (e.cancelable) {
          e.preventDefault();
          triggerClose();
        }
      }}
    >
      <div ref={scrollerRef} className="Drawer-scroller">
        <nav ref={sheetRef} className="Drawer-sheet" aria-label="Mobile menu">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', borderBlockEnd: '1px solid var(--border)' }}>
            <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem' }}>ML Visual Atlas</strong>
            <button type="button" className="icon-btn" aria-label="Close menu" autoFocus onClick={triggerClose}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <a href="/" className="rail-link" aria-current={currentPath === '/' ? 'page' : undefined} onClick={(e) => { e.preventDefault(); go('/'); }}>
                Overview & Taxonomy Map
              </a>
              <a href="/finder" className="rail-link" aria-current={currentPath === '/finder' ? 'page' : undefined} onClick={(e) => { e.preventDefault(); go('/finder'); }}>
                Problem → Model Finder
              </a>
              <a href="/compare" className="rail-link" aria-current={currentPath.startsWith('/compare') ? 'page' : undefined} onClick={(e) => { e.preventDefault(); go('/compare'); }}>
                Compare Any 2 Models
              </a>
            </div>

            {PARADIGMS.map((p) => (
              <div key={p.id} className="rail-group" data-paradigm={p.id} style={{ marginBlockEnd: 0 }}>
                <div className="rail-heading">{p.shortName}</div>
                <ul>
                  {getModelsByParadigm(p.id).map((m) => (
                    <li key={m.id}>
                      <a
                        href={`/model/${m.id}`}
                        className="rail-link"
                        aria-current={currentPath === `/model/${m.id}` ? 'page' : undefined}
                        onClick={(e) => { e.preventDefault(); go(`/model/${m.id}`); }}
                      >
                        <span className="chip-dot" aria-hidden="true" />
                        <span>{m.name}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>
      </div>
    </dialog>
  );
}
