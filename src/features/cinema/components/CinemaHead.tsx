import { ConfirmationNumberOutlined, LightbulbOutlined, LiveTvRounded, LockRounded, MovieOutlined, SearchRounded } from '@mui/icons-material';
import { Button, ButtonBase } from '@mui/material';
import { Link } from 'react-router-dom';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { TitleKind } from '../types/cinema';
import { CinemaMenu } from './CinemaMenu';

export type CinemaTab = 'list' | 'review';

interface CinemaHeadProps {
  tab: CinemaTab;
  onTab: (tab: CinemaTab) => void;
  kind: TitleKind;
  onKind: (kind: TitleKind) => void;
}

export function CinemaHead({ tab, onTab, kind, onKind }: CinemaHeadProps) {
  const { open, lightsOff, toggleLights, partner } = useCinemaRoom();
  return (
    <>
      <PageHeading
        eyebrow={<><LockRounded />{partner ? 'Nur für euch zwei' : 'Nur für dich'}</>}
        title={partner ? 'Unser' : 'Mein'}
        accent="Heimkino"
        actions={<>
          <ButtonBase className="fh-cinema-search fh-only-wide" onClick={() => open({ kind: 'add' })}><SearchRounded />Film oder Serie eintippen …</ButtonBase>
          <Button className="fh-cinema-night fh-compact-action" variant="contained" component={Link} to="/cinema/night" aria-label="Kinoabend" startIcon={<ConfirmationNumberOutlined />}><span>Kinoabend</span></Button>
        </>}
      />
      <div className="fh-cinema-bar">
        <ChoiceChips className="fh-segment" label="Ansicht" value={tab} onChange={onTab} options={[{ value: 'list', label: 'Merkliste' }, { value: 'review', label: 'Rückblick' }]} />
        <ChoiceChips className="fh-segment fh-cinema-kind" label="Filme oder Serien" value={kind} onChange={onKind} options={[{ value: 'movie', label: 'Filme', icon: <MovieOutlined /> }, { value: 'series', label: 'Serien', icon: <LiveTvRounded /> }]} />
        <span className="fh-cinema-tools">
          {toggleLights && <Button startIcon={<LightbulbOutlined />} aria-pressed={lightsOff} onClick={toggleLights}>{lightsOff ? 'Licht an' : 'Licht aus'}</Button>}
          <CinemaMenu />
        </span>
      </div>
    </>
  );
}
