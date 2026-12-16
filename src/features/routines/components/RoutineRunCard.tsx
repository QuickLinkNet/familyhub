import { KeyboardArrowDownRounded } from '@mui/icons-material';
import { Box, Card, CardContent, IconButton, Stack, Typography } from '@mui/material';
import { useState, type CSSProperties } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { resolveMemberColor } from '../../../theme/memberPalette';
import type { AuthRole } from '../../auth/types/auth';
import { ProgressRing } from '../../../components/atoms/ProgressRing';
import { RoutineStepRow } from '../../tasks/components/RoutineStepRow';
import type { RoutineRun } from '../types/routine';

interface RoutineRunCardProps {
  run: RoutineRun;
  userId: string | null;
  userRole: AuthRole | null;
  defaultExpanded?: boolean;
}

export function RoutineRunCard({ run, userId, userRole, defaultExpanded = true }: RoutineRunCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const color = resolveMemberColor(run.assignedMember);

  return (
    <Card
      className={`fh-routine-card${expanded ? ' is-expanded' : ''}`}
      component="article"
      style={{ '--task-member-color': color } as CSSProperties}
    >
      <CardContent>
        <Stack direction="row" alignItems="center" gap={1.2}>
          <MemberAvatar name={run.assignedMember.name} color={run.assignedMember.color} sx={{ width: 34, height: 34 }} />
          <BoxTitle
            title={run.title}
            meta={`${run.assignedMember.name} · ${run.progress.completed} von ${run.progress.total}`}
          />
          <ProgressRing completed={run.progress.completed} total={run.progress.total} color={color} />
          <IconButton
            className="fh-routine-expand"
            aria-label={`${run.title} Schritte anzeigen`}
            aria-expanded={expanded}
            onClick={() => setExpanded(value => !value)}
          >
            <KeyboardArrowDownRounded />
          </IconButton>
        </Stack>
        <Stack className="fh-routine-steps" spacing={0.75} role="list" aria-label={`${run.title} Schritte`}>
          {run.steps.map(step => (
            <Box key={step.id} role="listitem" className="fh-task-list-item">
              <RoutineStepRow
                runId={run.id}
                step={step}
                member={run.assignedMember}
                userId={userId}
                userRole={userRole}
              />
            </Box>
          ))}
        </Stack>
        {userRole === 'CHILD' && userId !== run.assignedMember.id && (
          <Typography className="fh-task-lock-hint">Nur {run.assignedMember.name} hakt diese Schritte ab.</Typography>
        )}
      </CardContent>
    </Card>
  );
}

function BoxTitle({ title, meta }: { title: string; meta: string }) {
  return (
    <Stack className="fh-routine-title" sx={{ flex: 1, minWidth: 0 }}>
      <Typography component="strong">{title}</Typography>
      <Typography component="small">{meta}</Typography>
    </Stack>
  );
}
