import { Box, useMediaQuery, useTheme } from '@mui/material';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BackLink } from '../../../components/atoms/BackLink';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { LoadErrorPanel } from '../../../components/molecules/StatePanel';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { useActionFeedback } from '../../../hooks/useActionFeedback';
import { useAdminStatus } from '../hooks/useAdminStatus';
import { fieldIds, type FieldId } from '../types/field';
import { AdminField } from './AdminField';
import { FuseBox } from './FuseBox';

const isField = (value: string | null): value is FieldId => fieldIds.some(id => id === value);

/** Schaltkasten und das gewählte Feld. Wird nur mit Admin-Rechten eingehängt, erst hier wird etwas geladen. */
export function AdminBoard() {
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'), { noSsr: true });
  const [params, setParams] = useSearchParams();
  const { fields, data, now, heading, loading, allFailed, retry } = useAdminStatus();
  const { message, isError, show, run } = useActionFeedback();
  const wanted = params.get('feld');
  const fromGoogle = params.get('google');

  // Das Startfeld steht einmal fest. Sonst spränge die Ansicht weg, sobald das Gelbe behoben ist.
  const [start, setStart] = useState<FieldId | null>(null);
  useEffect(() => { if (!loading && !start) setStart(fields.find(field => field.state === 'warn')?.id ?? 'google'); }, [loading, start, fields]);
  const selected = isField(wanted) ? wanted : mobile ? null : start;

  useEffect(() => {
    if (!fromGoogle) return;
    if (fromGoogle === 'connected') show('Google ist verbunden. Der Hauptkalender ist schon an.');
    else show('Die Anmeldung bei Google hat nicht geklappt. Bitte noch einmal versuchen.', true);
    setParams({ feld: 'google' }, { replace: true });
  // Nur die Rückkehr von Google zählt.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromGoogle]);

  if (allFailed) {
    return <Box><PageHeading eyebrow="System" title="Administration" /><LoadErrorPanel description="Die Administration konnte nicht geladen werden." onRetry={retry} /></Box>;
  }
  const field = fields.find(item => item.id === selected);
  const showPanel = !loading && field;
  return (
    <Box className="fh-admin">
      {mobile && field
        ? <BackLink to="/admin">Administration</BackLink>
        : <PageHeading eyebrow={loading ? 'Administration' : `Administration · ${heading.eyebrow}`} title={loading ? 'Administration' : heading.title} accent={loading ? undefined : heading.accent} />}
      {!(mobile && showPanel) && <FuseBox fields={fields} loading={loading} selected={selected ?? undefined} asLinks={mobile} onSelect={id => setParams({ feld: id }, { replace: true })} />}
      {showPanel && <AdminField key={field.id} field={field} data={data} now={now} run={run} onRetry={retry} />}
      <UndoToast message={message} error={isError} />
    </Box>
  );
}
