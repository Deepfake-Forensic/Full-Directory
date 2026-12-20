import type { ReactNode } from 'react';

export const INPUT_CLASS =
  'w-full rounded border border-rule-strong bg-panel px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-ink';

interface FieldProps {
  label: string;
  htmlFor: string;
  hint?: ReactNode;
  children: ReactNode;
}

export function Field({ label, htmlFor, hint, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-ink">
        {label}
      </label>
      {hint && <p className="mt-1 text-xs leading-relaxed text-ink-soft">{hint}</p>}
      <div className="mt-2">{children}</div>
    </div>
  );
}
