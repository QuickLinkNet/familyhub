import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CssBaseline } from '@mui/material';
import { RouterProvider } from 'react-router-dom';
import { appRouter } from './app/router';
import { keepUpdated } from './app/updates/keepUpdated';
import { AppearanceProvider } from './app/providers/AppearanceProvider';
import { AppErrorBoundary } from './components/organisms/AppErrorBoundary';
import '@fontsource/instrument-serif/400.css';
import '@fontsource-variable/nunito-sans/wght.css';
import '@fontsource/caveat/600.css';
import './styles.css';
import './styles/atelier-tokens.css';
import './styles/atelier.css';
import './styles/atelier-login.css';
import './styles/atelier-kit.css';
import './styles/atelier-dashboard.css';
import './styles/atelier-calendar.css';
import './styles/atelier-tasks.css';
import './styles/atelier-shopping.css';
import './styles/atelier-meals.css';
import './styles/atelier-notes.css';
import './styles/atelier-wall.css';
import './styles/atelier-household.css';
import './styles/atelier-lists.css';
import './styles/atelier-goals.css';
import './styles/atelier-rewards.css';
import './styles/atelier-memories.css';
import './styles/atelier-shared-links.css';
import './styles/atelier-family.css';
import './styles/atelier-settings.css';
import './styles/atelier-help.css';
import './styles/atelier-admin.css';
import './styles/atelier-school.css';
import './styles/atelier-recipe.css';
import './styles/atelier-door.css';
import './theme/doorTokens.css';
import './styles/atelier-frontdoor.css';
import './styles/atelier-sentence.css';
import './styles/atelier-games.css';
import './styles/atelier-memory.css';
import './theme/safariTokens.css';
import './styles/safari.css';
import './styles/atelier-board.css';
import './styles/atelier-board-cards.css';
import './styles/atelier-planner.css';
import './styles/atelier-planner-parts.css';
import './styles/atelier-kid-nav.css';
import './styles/atelier-kid-home.css';
import './styles/atelier-kid-cards.css';
import './styles/atelier-swipe.css';
import './theme/cinemaTokens.css';
import './styles/atelier-cinema.css';
import './styles/atelier-cinema-lists.css';
import './styles/atelier-cinema-screen.css';
import './styles/atelier-cinema-title.css';
import './styles/atelier-cinema-stage.css';
import './styles/atelier-cinema-review.css';
import './theme/magnetTokens.css';
import './styles/atelier-magnet.css';
import './styles/atelier-magnet-catch.css';
import './styles/atelier-poll.css';
import './styles/atelier-poll-winner.css';
import './theme/scannerTokens.css';
import './styles/atelier-product.css';
import './styles/atelier-shopping-list.css';
import './styles/atelier-scanner.css';
import './styles/atelier-scanner-sheet.css';
import './styles/atelier-guide.css';
import './theme/musicTokens.css';
import './styles/atelier-music.css';
import './theme/callTokens.css';
import './styles/atelier-calls.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000, refetchOnWindowFocus: false }
  }
});

keepUpdated();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppearanceProvider>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <AppErrorBoundary>
          <RouterProvider router={appRouter} />
        </AppErrorBoundary>
      </QueryClientProvider>
    </AppearanceProvider>
  </StrictMode>
);
