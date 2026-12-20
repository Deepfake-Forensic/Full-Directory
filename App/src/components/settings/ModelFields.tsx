import { SAMPLING_OPTIONS, THRESHOLD_RANGE } from '@/config/defaults';
import { cn } from '@/lib/cn';
import type { ApiConfig, SamplingPreset } from '@/types/detection';
import { INPUT_CLASS } from '../ui/Field';
import type { UpdateDraft } from './types';

const CODE_CLASS = 'font-mono text-ink';

export function ModelFields({ draft, update }: { draft: ApiConfig; update: UpdateDraft }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">Model parameters</legend>
      <div className="mt-3 space-y-4">
        <div>
          <label htmlFor="sampling-preset" className="block text-meta font-medium text-ink-soft">
            Frame sampling
          </label>
          <select
            id="sampling-preset"
            value={draft.sampling}
            onChange={(event) => update('sampling', event.target.value as SamplingPreset)}
            className={cn(INPUT_CLASS, 'mt-1.5 text-meta')}
          >
            {SAMPLING_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.name} ({option.rate})
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between text-meta">
            <label htmlFor="threshold" className="font-medium text-ink-soft">
              Classification threshold
            </label>
            <span className="font-medium tabular-nums">{Math.round(draft.threshold * 100)}%</span>
          </div>
          <input
            id="threshold"
            type="range"
            min={THRESHOLD_RANGE.min}
            max={THRESHOLD_RANGE.max}
            step={THRESHOLD_RANGE.step}
            value={draft.threshold}
            onChange={(event) => update('threshold', Number(event.target.value))}
            className="mt-2 w-full accent-ink"
          />
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 text-meta text-ink-soft">
          <input
            type="checkbox"
            checked={draft.includeMetadataFields}
            onChange={(event) => update('includeMetadataFields', event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-ink"
          />
          <span>
            Send <code className={CODE_CLASS}>sampling</code>,{' '}
            <code className={CODE_CLASS}>threshold</code> and{' '}
            <code className={CODE_CLASS}>filename</code> fields in the form data
          </span>
        </label>
      </div>
    </fieldset>
  );
}
