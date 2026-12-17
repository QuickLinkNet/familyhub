import { paletteAccent } from '../../../theme/paletteAccent';
import type { FamilyRole } from '../types/familyMember';
import { FamilyFigure, FigureDefs } from './FamilyFigure';

/** Eine winkende Figur als Vorschau im Formular. */
export function FigurePreview({ name, color, role }: { name: string; color: string; role: FamilyRole }) {
  const share = role === 'CHILD' ? 0.86 : 1;
  return (
    <div className="fh-figure-preview" style={paletteAccent(color).css} aria-hidden="true">
      <svg viewBox="0 0 150 210">
        <FigureDefs id="fh-preview" size={0.8} />
        <FamilyFigure defs="fh-preview" name={name.trim()} color={color} x={75} ground={196} scale={186} share={share} left={{ x: 14, y: 196 - 110 * share }} right={{ x: 126, y: 150 }} />
      </svg>
    </div>
  );
}
