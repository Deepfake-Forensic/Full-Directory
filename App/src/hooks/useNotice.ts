import { useCallback, useState } from 'react';

export interface Notice {
  tone: 'info' | 'warning' | 'success';
  text: string;
  action?: { label: string; onClick: () => void };
}

export function useNotice() {
  const [notice, setNotice] = useState<Notice | null>(null);
  const show = useCallback((next: Notice) => setNotice(next), []);
  const dismiss = useCallback(() => setNotice(null), []);
  return { notice, show, dismiss };
}
