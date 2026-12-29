import { InfoOutlined } from '@mui/icons-material';
import { Button, Skeleton } from '@mui/material';
import { useState } from 'react';
import { FormField } from '../../../components/molecules/FormField';
import { NumberStepper } from '../../../components/molecules/NumberStepper';
import { LoadErrorPanel } from '../../../components/molecules/StatePanel';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { EarnedSwitches } from '../access/EarnedSwitches';
import type { GameName } from './gameKeeper';
import type { MemberGame } from './gameProgressApi';
import { useCatchUpGame, useMemberGames } from './useMemberGames';

const titles: Partial<Record<GameName, string>> = { sternhafen: '🚀 Sternhafen', wolkenwerft: '☁️ Wolkenwerft' };

/** Eltern sehen die Spielstände eines Kindes und tragen fehlende Level nach. Weniger werden sie hier nie. */
export function GameProgressDialog({ member, onClose }: { member: { id: string; name: string }; onClose: () => void }) {
  const games = useMemberGames(member.id);
  const catchUp = useCatchUpGame(member.id);
  const [wanted, setWanted] = useState<Partial<Record<GameName, number>>>({});
  const valueOf = ({ game, upTo }: MemberGame) => Math.max(upTo, wanted[game] ?? 0);
  const changed = (games.data ?? []).filter(entry => valueOf(entry) > entry.upTo);
  const save = async () => {
    try {
      for (const entry of changed) await catchUp.mutateAsync({ game: entry.game, upTo: valueOf(entry) });
      onClose();
    } catch { /* Die Meldung steht im Dialog. */ }
  };
  return (
    <ResponsiveDialog
      open
      width={480}
      eyebrow="Spielstände"
      title={member.name}
      onClose={onClose}
      onSubmit={() => void save()}
      error={catchUp.isError ? errorMessage(catchUp.error, 'Der Spielstand konnte nicht gespeichert werden.') : null}
      actions={<>
        <Button onClick={onClose}>Schließen</Button>
        <Button type="submit" variant="contained" disabled={!changed.length || catchUp.isPending}>{catchUp.isPending ? 'Wird gespeichert …' : 'Nachtragen'}</Button>
      </>}
    >
      {games.isError && <LoadErrorPanel description="Die Spielstände konnten nicht geladen werden." onRetry={() => void games.refetch()} />}
      {games.isLoading && <Skeleton variant="rounded" height={180} />}
      {games.data?.map(entry => (
        <FormField key={entry.game} label={titles[entry.game] ?? entry.game} note={`${entry.solved} von ${entry.levels} geschafft`}>
          <NumberStepper label={`${titles[entry.game]}: geschafft bis Level`} unit={`von ${entry.levels}`} value={valueOf(entry)} min={entry.upTo} max={entry.levels}
            onChange={level => setWanted(current => ({ ...current, [entry.game]: level }))} />
        </FormField>
      ))}
      {games.data && <p className="fh-form-hint"><InfoOutlined /> Fehlt etwas? Stell ein, bis zu welchem Level alles geschafft ist.</p>}
      <EarnedSwitches member={member} />
    </ResponsiveDialog>
  );
}
