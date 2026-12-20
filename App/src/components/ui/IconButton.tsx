import type { ButtonHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  icon: LucideIcon;
  tone?: 'neutral' | 'danger';
}

export function IconButton({
  label,
  icon: Icon,
  tone = 'neutral',
  className,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-soft transition-colors disabled:pointer-events-none disabled:opacity-35',
        tone === 'danger'
          ? 'hover:bg-flagged/10 hover:text-flagged'
          : 'hover:bg-raised hover:text-ink aria-expanded:bg-raised aria-expanded:text-ink',
        className
      )}
      {...rest}
    >
      <Icon className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
    </button>
  );
}
