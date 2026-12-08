import { ArrowForwardRounded, EventRounded, PhotoLibraryRounded, VideocamRounded } from '@mui/icons-material';
import { Box, Card, CardActionArea, CardContent, Chip, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { memoryMediaUrl } from '../api/memoryApi';
import type { MemoryEvent } from '../types/memory';

interface MemoryEventCardProps { event: MemoryEvent; }
function formatDate(value: string): string { return new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium' }).format(new Date(`${value}T12:00:00`)); }

export function MemoryEventCard({ event }: MemoryEventCardProps) {
  return (
    <Card variant="outlined" sx={{ height: '100%', borderColor: 'divider', transition: 'transform 160ms ease, box-shadow 160ms ease', '&:hover': { transform: 'translateY(-2px)', boxShadow: 3 } }}>
      <CardActionArea component={Link} to={`/memories/${event.id}`} sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
        {event.coverMediaId && <Box component="img" src={memoryMediaUrl(event.coverMediaId)} alt="" loading="lazy" sx={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', display: 'block' }} />}
        <CardContent sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 1.5, p: { xs: 2, md: 2.5 } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
            <Stack direction="row" alignItems="center" gap={1.25}>
              <EventRounded color="secondary" aria-hidden="true" />
              <Typography component="h2" variant="h6" fontWeight={700}>{event.title}</Typography>
            </Stack>
            <ArrowForwardRounded color="action" aria-hidden="true" />
          </Stack>
          <Typography color="text.secondary" variant="body2">{formatDate(event.eventDate)}</Typography>
          {event.description && <Typography color="text.secondary" sx={{ display: '-webkit-box', overflow: 'hidden', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2 }}>{event.description}</Typography>}
          <Stack direction="row" gap={1} mt="auto" flexWrap="wrap">
            <Chip size="small" icon={<PhotoLibraryRounded />} label={`${event.mediaCount} ${event.mediaCount === 1 ? 'Erinnerung' : 'Erinnerungen'}`} />
            {event.mediaCount > 0 && <Chip size="small" variant="outlined" icon={<VideocamRounded />} label="Album öffnen" />}
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
