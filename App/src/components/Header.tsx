import { Button } from './ui/Button';
import { Logo } from './Logo';

export function Header({ onCheck, checking }: { onCheck: () => void; checking: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-bench/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-6 px-6">
        <a href="#top" className="flex items-center gap-2.5">
          <Logo className="h-7 w-7" />
          <span className="font-display text-xl font-semibold tracking-tight">DeepTrace</span>
        </a>
        <Button size="sm" disabled={checking} onClick={onCheck}>
          {checking ? 'Checking service...' : 'Check service'}
        </Button>
      </div>
    </header>
  );
}
