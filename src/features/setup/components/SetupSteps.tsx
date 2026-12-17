import { CheckRounded } from '@mui/icons-material';

const titles = ['Zuhause', 'Familie', 'Einziehen'];

/** Drei Schritte, am Handy drei Striche. */
export function SetupSteps({ step }: { step: number }) {
  return (
    <ol className="fh-setup-steps" aria-label={`Schritt ${step + 1} von ${titles.length}`}>
      {titles.map((title, index) => (
        <li key={title} className={index < step ? 'is-done' : undefined} aria-current={index === step ? 'step' : undefined}>
          <i aria-hidden="true">{index < step ? <CheckRounded /> : index + 1}</i>
          <span>{title}</span>
        </li>
      ))}
    </ol>
  );
}
