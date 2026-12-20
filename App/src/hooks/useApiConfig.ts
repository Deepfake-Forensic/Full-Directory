import { useCallback, useState } from 'react';
import { loadSavedApiConfig, saveApiConfig } from '@/config/storage';
import { isValidEndpointUrl } from '@/lib/endpoint';
import type { ApiConfig } from '@/types/detection';

export function useApiConfig() {
  const [config, setConfig] = useState<ApiConfig>(loadSavedApiConfig);

  const updateConfig = useCallback((next: ApiConfig) => {
    setConfig(next);
    saveApiConfig(next);
  }, []);

  return {
    config,
    updateConfig,
    isEndpointConfigured: isValidEndpointUrl(config.endpoint),
  };
}
