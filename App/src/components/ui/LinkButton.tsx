import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export function LinkButton({ className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        'cursor-pointer rounded-sm font-semibold text-marker underline decoration-marker/40 underline-offset-4 transition-colors hover:text-marker-hover hover:decoration-marker-hover',
        className
      )}
      {...rest}
    />
  );
}
