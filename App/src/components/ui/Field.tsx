import type { ReactNode } from 'react';

export const INPUT_CLASS =
  'h-10 w-full rounded-lg border border-rule-strong bg-bench px-3 text-sm text-ink transition-colors placeholder:text-ink-faint hover:border-ink-faint focus:border-marker';

interface FieldProps {
  label: string;
  htmlFor: string;
  hint?: ReactNode;
  children: ReactNode;
}

export function Field({ label, htmlFor, hint, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      {hint && <p className="mt-1 text-meta leading-relaxed text-ink-soft">{hint}</p>}
      <div className="mt-2.5">{children}</div>
    </div>
  );
}
