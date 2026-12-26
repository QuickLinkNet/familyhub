import type { ReactNode } from 'react';

export interface GuideStep {
  title: string;
  text: string;
  /** Rechts: ein Symbol oder gleich der passende Knopf. */
  aside: ReactNode;
}

/** Drei nummerierte Schritte untereinander. */
export function GuideSteps({ steps }: { steps: GuideStep[] }) {
  return (
    <ol className="fh-guide-steps">
      {steps.map(({ title, text, aside }, index) => (
        <li key={title}><b aria-hidden="true">{index + 1}</b><div><h3>{title}</h3><p>{text}</p></div>{aside}</li>
      ))}
    </ol>
  );
}

export const GuideIcon = ({ children }: { children: ReactNode }) => <span className="fh-guide-icon" aria-hidden="true">{children}</span>;
