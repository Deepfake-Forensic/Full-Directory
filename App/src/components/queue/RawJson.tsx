import { Check, Copy } from 'lucide-react';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';

export function RawJson({ payload }: { payload: unknown }) {
  const { copied, copy } = useCopyToClipboard();
  const text = JSON.stringify(payload, null, 2);

  return (
    <details className="group">
      <summary className="cursor-pointer text-xs font-medium text-ink-soft underline decoration-rule-strong underline-offset-4 hover:text-ink">
        Raw JSON response
      </summary>
      <div className="mt-2.5">
        <button
          type="button"
          onClick={() => void copy(text)}
          className="mb-2 inline-flex cursor-pointer items-center gap-1 text-xs font-medium hover:underline"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {copied ? 'Copied' : 'Copy JSON'}
        </button>
        <pre className="max-h-56 overflow-auto rounded border border-rule bg-panel p-3.5 font-mono text-xs leading-relaxed">
          {text}
        </pre>
      </div>
    </details>
  );
}
