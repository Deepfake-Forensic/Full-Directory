import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { DEFAULT_API_CONFIG } from '@/config/defaults';
import { clearSavedApiConfig, sanitizeApiConfig } from '@/config/storage';
import { useEndpointTest } from '@/hooks/useEndpointTest';
import { isValidEndpointUrl } from '@/lib/endpoint';
import type { ApiConfig } from '@/types/detection';
import { Button } from '../ui/Button';
import { IconButton } from '../ui/IconButton';
import { AuthField } from './AuthField';
import { EndpointField } from './EndpointField';
import { ModelFields } from './ModelFields';
import { UploadModeField } from './UploadModeField';
import type { UpdateDraft } from './types';

interface SettingsFormProps {
  config: ApiConfig;
  onClose: () => void;
  onSave: (next: ApiConfig) => void;
}

export function SettingsForm({ config, onClose, onSave }: SettingsFormProps) {
  const [draft, setDraft] = useState<ApiConfig>(config);
  const [urlError, setUrlError] = useState<string | null>(null);
  const endpointTest = useEndpointTest();

  const update: UpdateDraft = (key, value) => {
    setDraft((previous) => ({ ...previous, [key]: value }));
    if (key === 'endpoint') {
      setUrlError(null);
      endpointTest.clear();
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const endpoint = draft.endpoint.trim();
    if (endpoint && !isValidEndpointUrl(endpoint)) {
      setUrlError('Enter a valid https://, http:// or relative /path URL.');
      return;
    }
    onSave({ ...draft, ...sanitizeApiConfig(draft) });
    onClose();
  };

  const handleReset = () => {
    clearSavedApiConfig();
    setDraft({ ...DEFAULT_API_CONFIG });
    setUrlError(null);
    endpointTest.clear();
  };

  return (
    <form onSubmit={handleSubmit} className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-rule px-6 py-4">
        <div>
          <h2 id="api-settings-title" className="font-display text-xl font-semibold">
            API settings
          </h2>
          <p className="mt-0.5 text-xs text-ink-soft">Connect your detection endpoint</p>
        </div>
        <IconButton label="Close API settings" icon={X} onClick={onClose} />
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6 [&>*+*]:border-t [&>*+*]:border-rule [&>*+*]:pt-6">
        <div>
          <EndpointField
            value={draft.endpoint}
            error={urlError}
            isTesting={endpointTest.isTesting}
            testResult={endpointTest.result}
            onChange={(value) => update('endpoint', value)}
            onTest={() => void endpointTest.test(draft)}
          />
        </div>
        <div>
          <UploadModeField draft={draft} update={update} />
        </div>
        <div>
          <AuthField draft={draft} update={update} />
        </div>
        <div>
          <ModelFields draft={draft} update={update} />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-rule bg-bench/60 px-6 py-4">
        <button
          type="button"
          onClick={handleReset}
          className="cursor-pointer text-xs font-medium text-ink-soft hover:text-ink"
        >
          Reset defaults
        </button>
        <div className="flex items-center gap-2.5">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">
            Save settings
          </Button>
        </div>
      </div>
    </form>
  );
}
