import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import type { EndpointTestResult } from '@/lib/endpoint';
import { cn } from '@/lib/cn';
import { Button } from '../ui/Button';
import { Field, INPUT_CLASS } from '../ui/Field';

interface EndpointFieldProps {
  value: string;
  error: string | null;
  isTesting: boolean;
  testResult: EndpointTestResult | null;
  onChange: (value: string) => void;
  onTest: () => void;
}

export function EndpointField({
  value,
  error,
  isTesting,
  testResult,
  onChange,
  onTest,
}: EndpointFieldProps) {
  return (
    <Field
      label="Endpoint URL"
      htmlFor="endpoint-url"
      hint={
        <>
          Videos are sent only when you add your own POST endpoint and select Analyze. You can also
          set a default in{' '}
          <code className="font-mono text-[11px] text-ink">src/config/defaults.ts</code>.
        </>
      }
    >
      <input
        id="endpoint-url"
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="https://your-model-api.example.com/predict"
        spellCheck={false}
        aria-invalid={error !== null}
        className={cn(INPUT_CLASS, 'font-mono text-meta', error && 'border-flagged')}
      />
      {error && <p className="mt-1.5 text-meta text-flagged">{error}</p>}

      <Button size="sm" className="mt-3" disabled={isTesting || !value.trim()} onClick={onTest}>
        {isTesting && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
        Test connection
      </Button>

      {testResult && (
        <div
          role="status"
          className={cn(
            'mt-3 flex items-start gap-2 rounded border px-3 py-2.5 text-meta leading-relaxed',
            testResult.ok
              ? 'border-authentic/30 bg-authentic/5 text-authentic'
              : 'border-flagged/30 bg-flagged/5 text-flagged'
          )}
        >
          {testResult.ok ? (
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{testResult.message}</span>
        </div>
      )}
    </Field>
  );
}
