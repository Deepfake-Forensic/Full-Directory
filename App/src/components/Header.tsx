import { Activity, Loader2 } from 'lucide-react';
import { Button } from './ui/Button';
import { Logo } from './Logo';

export function Header({ onCheck, checking }: { onCheck: () => void; checking: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-bench/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-6 px-5 sm:px-8">
        <a href="#top" className="flex items-center gap-3 rounded-lg">
          <Logo className="h-8 w-8" />
          <span className="font-display text-xl font-semibold tracking-tight">DeepTrace</span>
        </a>
        <Button size="sm" aria-busy={checking} disabled={checking} onClick={onCheck}>
          {checking ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Activity className="h-4 w-4" aria-hidden="true" />
          )}
          {checking ? 'Checking service...' : 'Check service'}
        </Button>
      </div>
    </header>
  );
}
