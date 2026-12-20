import { ChevronDown } from 'lucide-react';
import { MODELS, type PredictionModel } from '@/config/defaults';

interface ModelPickerProps {
  model: PredictionModel;
  disabled: boolean;
  onChange: (model: PredictionModel) => void;
}

export function ModelPicker({ model, disabled, onChange }: ModelPickerProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <label htmlFor="model-select" className="text-sm font-semibold">
        Model
      </label>
      <div className="relative">
        <select
          id="model-select"
          value={model.route}
          disabled={disabled}
          onChange={(event) => {
            const selected = MODELS.find((option) => option.route === event.target.value);
            if (selected) onChange(selected);
          }}
          className="h-10 min-w-60 cursor-pointer appearance-none rounded-lg border border-rule-strong bg-panel pr-10 pl-3.5 text-sm font-medium text-ink transition-colors hover:border-ink-faint focus:border-marker disabled:cursor-not-allowed disabled:opacity-50"
        >
          {MODELS.map((option) => (
            <option key={option.route} value={option.route}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-soft"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
