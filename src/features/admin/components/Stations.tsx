import { ChevronRightRounded } from '@mui/icons-material';
import type { SvgIconComponent } from '@mui/icons-material';
import { Fragment } from 'react';
import type { LampState } from '../types/field';
import { StatusLamp } from './StatusLamp';

export interface Station { title: string; icon: SvgIconComponent; state: LampState; note: string }

/** Der Weg einer Nachricht oder eines Anrufs, Lampe für Lampe. */
export function Stations({ stations }: { stations: Station[] }) {
  return (
    <ol className="fh-stations">
      {stations.map((station, index) => (
        <Fragment key={index}>
          {index > 0 && <li className="is-arrow" aria-hidden="true"><ChevronRightRounded /></li>}
          <li><StatusLamp state={station.state} icon={station.icon} /><b>{station.title}</b><small className={station.state === 'warn' ? 'is-warn' : undefined}>{station.note}</small></li>
        </Fragment>
      ))}
    </ol>
  );
}
