import { Check, ChevronRight, Copy } from 'lucide-react';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { Button } from '../ui/Button';

export function RawJson({ payload }: { payload: unknown }) {
  const { copied, copy } = useCopyToClipboard();
  const text = JSON.stringify(payload, null, 2);

  return (
    <details className="group">
      <summary className="-ml-2 inline-flex cursor-pointer list-none items-center gap-1.5 rounded-lg px-2 py-1.5 text-meta font-semibold text-ink-soft transition-colors hover:bg-raised hover:text-ink [&::-webkit-details-marker]:hidden">
        <ChevronRight
          className="h-4 w-4 transition-transform group-open:rotate-90"
          aria-hidden="true"
        />
        Raw JSON response
      </summary>
      <div className="relative mt-2">
        <Button
          size="sm"
          icon={copied ? Check : Copy}
          onClick={() => void copy(text)}
          className="absolute top-2.5 right-2.5"
        >
          {copied ? 'Copied' : 'Copy JSON'}
        </Button>
        <pre className="max-h-64 overflow-auto rounded-xl border border-rule bg-bench p-4 pt-14 font-mono text-meta leading-relaxed">
          {text}
        </pre>
      </div>
    </details>
  );
}
