import type { ReactNode } from 'react';

interface KpiItem {
  label: string;
  value: string;
}

interface LabShellProps {
  title: string;
  kpis?: KpiItem[];
  caption: string;
  controls?: ReactNode;
  children: ReactNode;
}

export function LabShell({ title, kpis = [], caption, controls, children }: LabShellProps) {
  return (
    <figure className="lab-shell" aria-label={title}>
      <div className="lab-header">
        <span className="lab-title">{title}</span>
        {kpis.length > 0 && (
          <div className="lab-kpis">
            {kpis.map((k) => (
              <span key={k.label} className="kpi-pill">
                {k.label}: <strong>{k.value}</strong>
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="lab-canvas-area">{children}</div>
      {controls && <div className="lab-controls">{controls}</div>}
      <figcaption className="lab-caption">{caption}</figcaption>
    </figure>
  );
}
