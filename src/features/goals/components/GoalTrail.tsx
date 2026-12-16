import { CheckRounded } from '@mui/icons-material';
import { useMediaQuery, useTheme } from '@mui/material';
import type { CSSProperties } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import type { FamilyGoal } from '../types/familyGoal';
import { stoneSteps, trailFormats, trailPoint } from '../utils/trail';
import { GoalLandscape } from './GoalLandscape';

interface GoalTrailProps {
  goal: FamilyGoal;
  walker: { name: string; color?: string | null } | null;
  celebrate: boolean;
}

/** Landschaft mit Trittsteinen, Figur und Ziel. Alles liegt in Prozent auf derselben Fläche wie der Weg. */
export function GoalTrail({ goal, walker, celebrate }: GoalTrailProps) {
  const format = useMediaQuery(useTheme().breakpoints.down('sm')) ? 'compact' : 'wide';
  const { width, height, maxStones } = trailFormats[format];
  const { currentValue: done, targetValue: target } = goal;
  const reached = done >= target;
  const label = `${done} von ${target} Schritten geschafft${walker ? `, zuletzt ${walker.name}` : ''}`;
  return (
    <div className="fh-trail" role="img" aria-label={label}>
      <div className="fh-trail-stage" style={{ '--trail-ratio': width / height } as CSSProperties}>
        <GoalLandscape format={format} share={done / target} />
        {stoneSteps(target, maxStones).map(step => (
          <span key={step} className={`fh-trail-stone${step <= done ? ' is-done' : ''}`} style={trailPoint(format, step / target)}>
            {step > done ? step : step !== done && <CheckRounded />}
          </span>
        ))}
        <span className={`fh-trail-goal${reached ? ' is-reached' : ''}`} style={trailPoint(format, 1)}>{goal.icon}</span>
        {!reached && done > 0 && walker && <span className="fh-trail-walker" style={trailPoint(format, done / target)}><MemberAvatar name={walker.name} color={walker.color} /></span>}
      </div>
      {celebrate && <div className="fh-confetti">{Array.from({ length: 26 }, (_, index) => <i key={index} style={{ left: `${(index * 61.8 + 7) % 97}%`, top: `${(index * index * 13 + index * 5) % 60}%`, rotate: `${index * 41}deg` }} />)}</div>}
    </div>
  );
}
