import { cn } from '@/lib/cn';
import type { ApiConfig } from '@/types/detection';
import { INPUT_CLASS } from '../ui/Field';
import type { UpdateDraft } from './types';

export function AuthField({ draft, update }: { draft: ApiConfig; update: UpdateDraft }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">Authentication header</legend>
      <p className="mt-1 text-meta text-ink-soft">
        Optional. Token values stay in browser memory and are cleared on refresh.
      </p>
      <div className="mt-3 grid grid-cols-[8rem_minmax(0,1fr)] gap-3">
        <input
          type="text"
          aria-label="Auth header name"
          value={draft.authHeaderName}
          onChange={(event) => update('authHeaderName', event.target.value)}
          placeholder="Authorization"
          className={cn(INPUT_CLASS, 'font-mono text-meta')}
        />
        <input
          type="password"
          aria-label="Auth header value"
          value={draft.authToken}
          onChange={(event) => update('authToken', event.target.value)}
          placeholder="Bearer token (optional)"
          autoComplete="off"
          className={cn(INPUT_CLASS, 'font-mono text-meta')}
        />
      </div>
    </fieldset>
  );
}
