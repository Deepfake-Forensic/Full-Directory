import { useCallback, useState } from 'react';
import { testEndpointConnection, type EndpointTestResult } from '@/lib/endpoint';
import type { ApiConfig } from '@/types/detection';

export function useEndpointTest() {
  const [isTesting, setIsTesting] = useState(false);
  const [result, setResult] = useState<EndpointTestResult | null>(null);

  const test = useCallback(async (config: ApiConfig) => {
    setIsTesting(true);
    setResult(null);
    setResult(await testEndpointConnection(config));
    setIsTesting(false);
  }, []);

  const clear = useCallback(() => setResult(null), []);

  return { isTesting, result, test, clear };
}
