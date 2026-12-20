import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export function LinkButton({ className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        'cursor-pointer underline decoration-rule-strong underline-offset-4 transition-colors hover:decoration-ink',
        className
      )}
      {...rest}
    />
  );
}
