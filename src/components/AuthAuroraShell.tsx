import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Gavel } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import { APP_CONFIG } from '@/constants/Config';

type AuthAuroraShellProps = {
  children: ReactNode;
  showBackLink?: boolean;
};

const AuthAuroraShell = ({ children, showBackLink = false }: AuthAuroraShellProps) => {
  return (
    <div className="app-bg relative min-h-screen overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-32 h-96 w-96 rounded-full bg-primary/40 blur-3xl animate-blob motion-reduce:animate-none" />
        <div className="absolute -right-20 top-1/4 h-[28rem] w-[28rem] rounded-full bg-accent/60 blur-3xl animate-blob animation-delay-2000 motion-reduce:animate-none" />
        <div className="absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-primary/30 blur-3xl animate-blob animation-delay-4000 motion-reduce:animate-none" />
      </div>

      {showBackLink && (
        <Link
          to="/"
          className="fixed left-4 top-4 z-50 flex items-center gap-1.5 rounded-full bg-card/50 px-3 py-1.5 text-sm text-muted-foreground backdrop-blur-md transition-colors duration-200 hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>
      )}
      <ThemeToggle />

      <div className="relative z-10 flex min-h-screen items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/15 text-primary shadow-sm ring-1 ring-border/40 backdrop-blur-md">
              <Gavel className="h-5 w-5" />
            </div>
            <span className="font-heading text-lg font-bold text-foreground">
              {APP_CONFIG.APP_NAME}
            </span>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-card/45 shadow-2xl backdrop-blur-2xl backdrop-saturate-150">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />
            <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[120%] -translate-x-1/2 rounded-full bg-white/10 blur-2xl" />
            <div className="relative p-6 sm:p-8">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthAuroraShell;
