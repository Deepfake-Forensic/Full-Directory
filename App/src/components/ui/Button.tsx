import type { ButtonHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger' | 'danger-ghost';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: LucideIcon;
}

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-marker text-bench shadow-[inset_0_1px_0_rgb(255_255_255/0.4)] hover:bg-marker-hover active:bg-marker',
  accent: 'border border-marker/50 bg-marker/10 text-marker hover:border-marker hover:bg-marker/20',
  secondary: 'border border-rule-strong bg-raised text-ink hover:border-ink-faint hover:bg-rule',
  ghost: 'text-ink-soft hover:bg-raised hover:text-ink',
  danger: 'border border-flagged/60 bg-flagged/10 text-flagged hover:bg-flagged/20',
  'danger-ghost': 'text-ink-soft hover:bg-flagged/10 hover:text-flagged',
};

const SIZES: Record<Size, string> = {
  sm: 'h-9 gap-1.5 px-3.5 text-meta',
  md: 'h-10 gap-2 px-4 text-sm',
  lg: 'h-12 gap-2.5 px-6 text-base',
};

const ICON_SIZES: Record<Size, string> = {
  sm: 'h-4 w-4',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  icon: Icon,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg font-semibold transition-colors disabled:pointer-events-none disabled:opacity-40',
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...rest}
    >
      {Icon && <Icon className={ICON_SIZES[size]} aria-hidden="true" />}
      {children}
    </button>
  );
}
