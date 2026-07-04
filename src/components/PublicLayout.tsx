import { ReactNode, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Spade, Home, LayoutDashboard, LogIn, UserPlus, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import ErrorBoundary from '@/components/ErrorBoundary';
import { cn } from '@/lib/utils';

interface PublicLayoutProps {
  // Optional. The app-tsx-codegen uses PublicLayout as a pathless layout-route
  // element (`<Route element={<PublicLayout />}>`), where the public Landing
  // and any other marketing pages render through <Outlet />. Direct callers
  // that wrap a page with <PublicLayout>...</PublicLayout> are also supported
  // via `children` for backwards-compat.
  children?: ReactNode;
}

/**
 * Public marketing shell wrapping every unauthenticated-facing route (the
 * Landing page at `/` plus any other public pages). The header ALWAYS exposes
 * the auth entry points — "Log in" / "Sign up" for anonymous visitors, or a
 * "Dashboard" link once authenticated — so the landing page is never a dead
 * end and a logged-in user can always get back into the app.
 *
 * The layout step (Step 1) MAY enrich the <nav> with links to additional
 * marketing pages and brand the logo, but MUST keep these auth CTAs and the
 * <Outlet />.
 */
const PublicLayout = ({ children }: PublicLayoutProps) => {
  const { isAuthenticated } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navLinks = isAuthenticated
    ? [{ to: '/', label: 'Dashboard', icon: LayoutDashboard }]
    : [
        { to: '/login', label: 'Log in', icon: LogIn },
        { to: '/signup', label: 'Sign up', icon: UserPlus },
      ];

  return (
    <div className="app-bg flex min-h-screen flex-col bg-background">
      {/* Horizontal top nav bar — persistent header (desktop + mobile) */}
      <header className="sticky top-0 z-40 border-b border-border/40 bg-card/60 backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground font-heading">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-primary/15 text-primary shadow-sm">
              <Spade className="h-5 w-5 fill-current" />
            </span>
            Judgement
          </Link>

          {/* Desktop horizontal nav */}
          <nav className="hidden items-center gap-1 md:flex">
            <Link
              to="/"
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
            >
              <Home className="h-4 w-4" />
              Home
            </Link>
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={label}
                to={to}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </nav>

          {/* Mobile hamburger trigger */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-foreground transition-transform duration-150 active:scale-[0.98] md:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </header>

      {/* Mobile full-screen push drawer */}
      <div
        className={cn(
          'fixed inset-0 z-50 bg-background/95 backdrop-blur-xl transition-transform duration-300 ease-out md:hidden',
          drawerOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
      >
        <div className="flex h-16 items-center justify-between border-b border-border/40 px-4">
          <Link to="/" onClick={() => setDrawerOpen(false)} className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground font-heading">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-primary/15 text-primary shadow-sm">
              <Spade className="h-5 w-5 fill-current" />
            </span>
            Judgement
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-foreground transition-transform duration-150 active:scale-[0.98]"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        <nav className="flex flex-col gap-2 p-4">
          <Link
            to="/"
            onClick={() => setDrawerOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-foreground transition-colors duration-150 hover:bg-muted"
          >
            <Home className="h-5 w-5" />
            Home
          </Link>
          {isAuthenticated ? (
            <Button asChild size="lg" className="mt-2 rounded-full transition-transform duration-150 active:scale-[0.98]">
              <Link to="/" onClick={() => setDrawerOpen(false)}>Dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="lg" className="mt-2 justify-start rounded-full transition-transform duration-150 active:scale-[0.98]">
                <Link to="/login" onClick={() => setDrawerOpen(false)}>Log in</Link>
              </Button>
              <Button asChild size="lg" className="rounded-full transition-transform duration-150 active:scale-[0.98]">
                <Link to="/signup" onClick={() => setDrawerOpen(false)}>Sign up</Link>
              </Button>
            </>
          )}
        </nav>
      </div>

      <main className="flex-1">
        <ErrorBoundary catchAsyncErrors>
          {children ?? <Outlet />}
        </ErrorBoundary>
      </main>

      <footer className="border-t border-border/40 bg-card/40 py-6 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-sm text-muted-foreground md:flex-row md:px-6">
          <span>© {new Date().getFullYear()} Judgement. All rights reserved.</span>
          <nav className="flex items-center gap-4">
            <Link to="/" className="hover:text-foreground">Home</Link>
            {!isAuthenticated && (
              <>
                <Link to="/login" className="hover:text-foreground">Log in</Link>
                <Link to="/signup" className="hover:text-foreground">Sign up</Link>
              </>
            )}
          </nav>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
