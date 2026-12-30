import { TrackChangesRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { MemberAvatar } from '../../../../components/atoms/MemberAvatar';
import { ChoiceChips } from '../../../../components/molecules/ChoiceChips';
import { StatePanel } from '../../../../components/molecules/StatePanel';
import { useBoards, type BoardId } from '../career/useBoards';
import type { HoleId } from '../model/hole';
import { HOLE_IDS, holeOf } from '../model/holes';
import { strokesText } from '../model/standings';

const METERS = { long: 'Weitester Schlag', putt: 'Längster Putt' };
const isHole = (id: BoardId): id is HoleId => !(id in METERS);
const LISTS = [...HOLE_IDS.map(id => ({ value: id as BoardId, label: holeOf(id).name })), ...Object.entries(METERS).map(([value, label]) => ({ value: value as BoardId, label }))];
const hintFor = (id: BoardId) => (isHole(id) ? `Bahn ${holeOf(id).number}, Par ${holeOf(id).par}. Die wenigsten Schläge führen.` : 'Über alle Bahnen, in Metern.');

/** Wer führt in der Familie? Je Bahn und für zwei Rekorde in Metern. */
export function FamilyBoard({ myId, first }: { myId: string; first: HoleId }) {
  const [id, setId] = useState<BoardId>(first);
  const { boards, failed, reload } = useBoards();
  const rows = boards?.[id];
  return (
    <section className="golf-setup" aria-labelledby="golf-board">
      <h2 id="golf-board">Familien-Bestenliste</h2>
      <ChoiceChips label="Bestenliste" options={LISTS} value={id} onChange={setId} />
      <p className="fh-lobby-hint">{hintFor(id)}</p>
      {failed && <StatePanel emoji="📡" title="Die Bestenliste ist gerade nicht zu erreichen." action={<Button onClick={reload}>Nochmal versuchen</Button>} />}
      {rows?.length === 0 && <StatePanel emoji="⛳" title="Hier steht noch niemand. Der erste Platz ist frei!" />}
      {rows && rows.length > 0 && (
        <ol className="golf-ranking">
          {rows.map(({ memberId, name, color, value, bare }, index) => (
            <li key={memberId} className={index === 0 ? 'is-first' : undefined}>
              <span>{index + 1}.</span>
              <MemberAvatar name={name} color={color} />
              <strong>{memberId === myId ? `${name} (du)` : name}</strong>
              <span className="golf-ranking-score">{bare && <TrackChangesRounded titleAccess="Ohne Zielhilfe" />}<span>{isHole(id) ? strokesText(value) : `${value} m`}</span></span>
            </li>
          ))}
        </ol>
      )}
      {rows?.some(row => row.bare) && <p className="fh-lobby-hint golf-board-key"><TrackChangesRounded aria-hidden="true" /> ohne Zielhilfe geschafft</p>}
    </section>
  );
}
