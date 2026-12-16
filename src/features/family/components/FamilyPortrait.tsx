import { ButtonBase } from '@mui/material';
import { useRef, type KeyboardEvent } from 'react';
import { useElementSize } from '../../../hooks/useElementSize';
import { paletteAccent } from '../../../theme/paletteAccent';
import { familyRoleLabels } from '../constants/familyOptions';
import type { FamilyView } from '../hooks/useFamilyView';
import type { FamilyMember } from '../types/familyMember';
import { ageOf, yearsLabel } from '../utils/birthdays';
import { portraitLayout } from '../utils/portraitLayout';
import { BirthdayGarland } from './BirthdayGarland';
import { FamilyFigure, FigureDefs } from './FamilyFigure';
import { FamilyLandscape, GhostFigures } from './FamilyLandscape';

interface FamilyPortraitProps {
  view: FamilyView;
  /** Umrandete Person, am Handy nur solange ihr Blatt offen ist. */
  marked: FamilyMember | null;
}

/** Die Familie vor dem Haus. Das Bild ist Zierde, bedient wird über die Namen. */
export function FamilyPortrait({ view, marked }: FamilyPortraitProps) {
  const { ref, width, height } = useElementSize<HTMLDivElement>();
  const names = useRef<HTMLDivElement>(null);
  const layout = portraitLayout(view.members, width, height, view.today);
  const places = new Map(layout.figures.map(place => [place.member.id, place]));
  const crowned = new Set(view.birthdays.filter(({ days }) => days === 0).map(({ member }) => member.id));

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    const buttons = [...(names.current?.querySelectorAll('button') ?? [])];
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    if (!step || index < 0) return;
    event.preventDefault();
    buttons[(index + step + buttons.length) % buttons.length].focus();
  };

  return (
    <section className={`fh-glass fh-portrait${layout.namesBelow ? ' has-names-below' : ''}`} aria-label="Familienbild">
      <div ref={ref} className="fh-portrait-picture">
        {width > 0 && (
          <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
            <FigureDefs id="fh-portrait" size={Math.max(0.5, layout.scale / 313)} />
            <FamilyLandscape width={width} height={height} ground={layout.ground} scale={layout.scale} />
            {view.members.length === 0 && <GhostFigures width={width} ground={layout.ground} scale={layout.scale} />}
            {layout.figures.map(({ member, ...place }) => (
              <FamilyFigure
                key={member.id}
                defs="fh-portrait"
                name={member.name}
                color={member.color}
                avatarUrl={member.avatarUrl}
                {...place}
                selected={member.id === marked?.id}
                paused={!member.isActive}
                crowned={crowned.has(member.id)}
                onSelect={() => view.select(member.id)}
              />
            ))}
          </svg>
        )}
        <BirthdayGarland birthdays={view.birthdays} today={view.today} />
      </div>
      {width > 0 && view.members.length > 0 && (
        <div ref={names} className="fh-portrait-names" role="group" aria-label="Personen" onKeyDown={onKeyDown}>
          {view.ordered.map(member => {
            const age = ageOf(member, view.today);
            const note = !member.isActive ? 'pausiert' : age === null ? null : yearsLabel(age);
            return (
              <ButtonBase
                key={member.id}
                className={`fh-portrait-name${member.id === marked?.id ? ' is-selected' : ''}`}
                style={{ ...paletteAccent(member.color).css, ...(layout.namesBelow ? {} : { left: places.get(member.id)?.x }) }}
                aria-pressed={member.id === marked?.id}
                aria-label={[member.name, note, familyRoleLabels[member.role]].filter(Boolean).join(', ')}
                onClick={() => view.select(member.id)}
              >
                <b>{member.name}</b>
                {note && <small>{note}</small>}
              </ButtonBase>
            );
          })}
        </div>
      )}
    </section>
  );
}
