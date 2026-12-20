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
        'flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded text-ink-soft transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        tone === 'danger'
          ? 'hover:bg-flagged/10 hover:text-flagged'
          : 'hover:bg-rule/50 hover:text-ink',
        className
      )}
      {...rest}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
