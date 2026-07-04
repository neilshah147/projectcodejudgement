import { ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import ErrorBoundary from '@/components/ErrorBoundary';

interface AppLayoutProps {
  // Optional. The app-tsx-codegen uses AppLayout as a nested-route element
  // (`<Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>`),
  // where child routes render through <Outlet />. Direct callers that still
  // wrap a page with <AppLayout>...</AppLayout> are also supported via
  // `children` for backwards-compat.
  children?: ReactNode;
}

// This app has no dashboard/admin surface — the protected routes (Play vs
// Computer, Multiplayer Lobby, Multiplayer Game) are full-screen game boards.
// Per the layout spec's "no persistent navigation" archetype, AppLayout skips
// a sidebar/header entirely; each page owns its own back button / mode
// selector, and only the version badge persists across every game screen.
const AppLayout = ({ children }: AppLayoutProps) => {
  return (
    <div className="app-bg relative min-h-screen bg-background">
      <ErrorBoundary catchAsyncErrors>{children ?? <Outlet />}</ErrorBoundary>
      <span className="pointer-events-none fixed bottom-3 right-3 z-40 font-mono text-xs text-muted-foreground/70">
        v1.0
      </span>
    </div>
  );
};

export default AppLayout;
