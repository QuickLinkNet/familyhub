import type { ReactNode } from 'react';
import type { HouseholdCategory } from '../types/household';

/** Zeichnungen der sechs Bereiche. Die Farben stehen als `--art-*` in atelier-household.css. */
const drawings: Record<HouseholdCategory, ReactNode> = {
  LAUNDRY: (
    <>
      <path d="M14 20q94 16 188 0" className="ln"/>
      <path d="M40 24l-5 26h10l3-9 3 9h10l-5-26z" fill="var(--art-jeans)"/>
      <path d="M86 28h26v26H86z" fill="var(--art-blush)"/>
      <path d="M134 27v18a7 7 0 0 0 7 7h9v-9h-6V27z" fill="var(--art-lilac)"/>
      <rect x="112" y="62" width="64" height="66" rx="9" fill="var(--art-paper)" className="ed"/>
      <circle cx="144" cy="99" r="20" fill="var(--art-glass)" className="ed"/>
      <path d="M127 101q8-7 17 0t17 0a17 17 0 0 1-34 0z" fill="var(--art-blue)"/>
      <circle cx="123" cy="71" r="2.5" fill="var(--art-clay)"/>
      <path d="M134 71h30" className="ln"/>
      <path d="M38 98h52l-6 30H44z" fill="var(--art-straw)" className="ed"/>
      <path d="M42 98q8-16 22-9 14-8 22 9z" fill="var(--art-linen)" className="ed"/>
      <path d="M42 108h44M43 118h41" className="ln"/>
    </>
  ),
  PETS: (
    <>
      <rect x="26" y="30" width="38" height="30" rx="4" fill="var(--art-paper)" className="ed"/>
      <path d="M32 54l9-12 7 8 5-5 6 9z" fill="var(--art-mint)"/>
      <ellipse cx="128" cy="122" rx="58" ry="10" fill="var(--art-wood)"/>
      <path d="M98 120c-4-34 10-48 28-48 22 0 34 20 30 48z" fill="var(--art-clay)"/>
      <path d="M104 78l-5-24 15 9q10-4 20 0l15-9-4 24c4 22-41 22-41 0z" fill="var(--art-fur)"/>
      <path d="M116 76v3M132 76v3" stroke="var(--art-ink)" strokeWidth="3" strokeLinecap="round"/>
      <path d="M121 84q3 3 6 0" stroke="var(--art-ink)" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <path d="M155 118c20 2 26-14 18-26" stroke="var(--art-clay)" strokeWidth="9" fill="none" strokeLinecap="round"/>
      <path d="M70 119q0-8 4-8h108q4 0 4 8 0 9-12 9H82q-12 0-12-9z" fill="var(--art-sand)" className="ed"/>
      <path d="M22 116h36l-5 12H27z" fill="var(--art-blue)"/>
      <path d="M27 116q13-9 26 0z" fill="var(--art-brown)"/>
    </>
  ),
  CLEANING: (
    <>
      <circle cx="150" cy="42" r="21" fill="var(--art-glass)" className="ed"/>
      <path d="M140 48l14-16M150 52l10-12" stroke="var(--art-white)" strokeWidth="3" strokeLinecap="round"/>
      <path d="M26 84h122q4 0 4 6c0 22-14 32-32 32H56c-18 0-32-10-32-32q0-6 2-6z" fill="var(--art-paper)" className="ed"/>
      <path d="M50 122l-5 6M126 122l5 6" className="ln"/>
      <path d="M36 84V56q0-10 10-10t10 9" className="ln" strokeWidth="3"/>
      <g fill="var(--art-white)" className="ed">
        <circle cx="76" cy="80" r="9"/>
        <circle cx="92" cy="76" r="12"/>
        <circle cx="110" cy="80" r="9"/>
        <circle cx="98" cy="58" r="4"/>
        <circle cx="120" cy="62" r="3"/>
      </g>
      <path d="M168 98h30l-4 30h-22z" fill="var(--art-blue)"/>
      <path d="M168 98q15-24 30 0" className="ln"/>
      <path d="M170 106h26" stroke="var(--art-white)" strokeOpacity=".6" strokeWidth="3"/>
    </>
  ),
  PLANTS: (
    <>
      <rect x="44" y="18" width="128" height="72" rx="6" fill="var(--art-sky)" className="ed"/>
      <path d="M108 18v72M44 54h128" className="ln"/>
      <path d="M34 92h148v8H34z" fill="var(--art-straw)"/>
      <path d="M54 72h22l-3 20H57z" fill="var(--art-clay)"/>
      <path d="M65 72c-16-4-18-20-16-28 12 4 18 14 16 28zM65 72c14-6 16-18 13-28-11 5-15 15-13 28z" fill="var(--art-leaf)"/>
      <path d="M98 76h20l-3 16h-14z" fill="var(--art-blue)"/>
      <path d="M108 76V50M108 62c10 0 14-6 14-13-9 0-14 5-14 13zM108 68c-10 0-14-6-14-13 9 0 14 5 14 13z" fill="var(--art-leaf-light)" stroke="var(--art-leaf)" strokeWidth="2"/>
      <path d="M140 74h24l-4 18h-16z" fill="var(--art-gold)"/>
      <g fill="var(--art-leaf-dark)">
        <ellipse cx="152" cy="62" rx="7" ry="14"/>
        <ellipse cx="142" cy="66" rx="5" ry="11" transform="rotate(-28 142 66)"/>
        <ellipse cx="162" cy="66" rx="5" ry="11" transform="rotate(28 162 66)"/>
      </g>
      <path d="M30 108h30v20H30z" fill="var(--art-mint)" className="ed"/>
      <path d="M60 116l18-10M30 112q-12 0-10 8t10 6" className="ln" strokeWidth="3"/>
    </>
  ),
  TRASH: (
    <>
      <g className="ed">
        <path d="M22 72h46l-5 56H27z" fill="var(--art-steel)"/>
        <path d="M84 72h46l-5 56H89z" fill="var(--art-crate)"/>
        <path d="M146 72h46l-5 56h-36z" fill="var(--art-bin)"/>
      </g>
      <g className="ed">
        <rect x="17" y="62" width="56" height="11" rx="5" fill="var(--art-steel-dark)"/>
        <rect x="79" y="62" width="56" height="11" rx="5" fill="var(--art-crate-dark)"/>
        <rect x="141" y="62" width="56" height="11" rx="5" fill="var(--art-bin-dark)"/>
      </g>
      <path d="M45 88v24M37 94v18M53 94v18" stroke="var(--art-white)" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round"/>
      <path d="M107 112c-12-3-12-16-8-22 10 3 14 12 8 22zM107 112c6-1 10-6 10-12-7 1-10 6-10 12z" fill="var(--art-leaf-pale)"/>
      <path d="M160 104l9-14 9 14z" fill="none" stroke="var(--art-white)" strokeOpacity=".8" strokeWidth="3.5" strokeLinejoin="round"/>
      <path d="M96 62q2-16 12-14t10 14" fill="var(--art-mint)"/>
    </>
  ),
  OTHER: (
    <>
      <rect x="24" y="22" width="106" height="56" rx="6" fill="var(--art-sand)" className="ed"/>
      <g fill="var(--art-nail)">
        <circle cx="36" cy="32" r="1.8"/>
        <circle cx="76" cy="32" r="1.8"/>
        <circle cx="118" cy="32" r="1.8"/>
        <circle cx="36" cy="68" r="1.8"/>
        <circle cx="118" cy="68" r="1.8"/>
      </g>
      <path d="M52 40v30" stroke="var(--art-rust)" strokeWidth="5" strokeLinecap="round"/>
      <path d="M40 34h22q4 0 4 5v3H40z" fill="var(--art-steel-dark)"/>
      <path d="M94 70V48" stroke="var(--art-blue)" strokeWidth="6" strokeLinecap="round"/>
      <path d="M85 34a10 10 0 1 0 18 0v8l-9 4-9-4z" fill="var(--art-blue)"/>
      <path d="M168 0v30" className="ln"/>
      <path d="M150 48q0-18 18-18t18 18z" fill="var(--art-leaf)" className="ed"/>
      <circle cx="168" cy="50" r="6" fill="var(--art-glow)"/>
      <rect x="98" y="92" width="88" height="36" rx="6" fill="var(--art-clay)" className="ed"/>
      <path d="M98 106h88" stroke="var(--art-white)" strokeOpacity=".5" strokeWidth="2"/>
      <rect x="135" y="101" width="14" height="10" rx="2.5" fill="var(--art-paper)"/>
      <path d="M126 92v-6q0-5 5-5h22q5 0 5 5v6" className="ln" strokeWidth="3.5"/>
    </>
  ),
};

export function RoomArt({ category }: { category: HouseholdCategory }) {
  return <svg className="fh-room-art" viewBox="0 0 216 132" aria-hidden="true">{drawings[category]}</svg>;
}
