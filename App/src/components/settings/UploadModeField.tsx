import { CONCURRENCY_RANGE } from '@/config/defaults';
import { cn } from '@/lib/cn';
import type { ApiConfig, RequestMode } from '@/types/detection';
import { INPUT_CLASS } from '../ui/Field';
import type { UpdateDraft } from './types';

const MODES: ReadonlyArray<{ id: RequestMode; label: string; description: string }> = [
  {
    id: 'single',
    label: 'One request per file',
    description:
      'Sends each video in its own multipart POST request with individual upload progress.',
  },
  {
    id: 'batch',
    label: 'Single batch request',
    description: 'Bundles every queued video into one multipart POST request under the batch field name.',
  },
];

const CONCURRENCY_OPTIONS = Array.from(
  { length: CONCURRENCY_RANGE.max - CONCURRENCY_RANGE.min + 1 },
  (_, index) => CONCURRENCY_RANGE.min + index
);

export function UploadModeField({ draft, update }: { draft: ApiConfig; update: UpdateDraft }) {
  const isSingle = draft.mode === 'single';
  const activeMode = MODES.find((mode) => mode.id === draft.mode) ?? MODES[0];

  return (
    <fieldset>
      <legend className="text-sm font-semibold">Upload mode</legend>
      <div className="mt-2.5 grid grid-cols-2 gap-1 rounded-lg bg-bench p-1">
        {MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            aria-pressed={draft.mode === mode.id}
            onClick={() => update('mode', mode.id)}
            className={cn(
              'cursor-pointer rounded-md px-3 py-2 text-meta font-medium transition-colors',
              draft.mode === mode.id ? 'bg-ink text-bench' : 'text-ink-soft hover:bg-raised hover:text-ink'
            )}
          >
            {mode.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-meta leading-relaxed text-ink-soft">{activeMode.description}</p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="field-name" className="block text-meta font-medium text-ink-soft">
            {isSingle ? 'File field name' : 'Batch field name'}
          </label>
          <input
            id="field-name"
            type="text"
            value={isSingle ? draft.fileFieldName : draft.batchFieldName}
            onChange={(event) =>
              update(isSingle ? 'fileFieldName' : 'batchFieldName', event.target.value)
            }
            className={cn(INPUT_CLASS, 'mt-1.5 font-mono text-meta')}
          />
        </div>

        {isSingle && (
          <div>
            <label htmlFor="concurrency" className="block text-meta font-medium text-ink-soft">
              Parallel uploads
            </label>
            <select
              id="concurrency"
              value={draft.concurrency}
              onChange={(event) => update('concurrency', Number(event.target.value))}
              className={cn(INPUT_CLASS, 'mt-1.5 text-meta')}
            >
              {CONCURRENCY_OPTIONS.map((count) => (
                <option key={count} value={count}>
                  {count === 1 ? '1 at a time' : `${count} concurrent`}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </fieldset>
  );
}
