import { useCallback, useEffect, useRef, useState } from 'react';

const RESET_DELAY_MS = 1800;

export function useCopyToClipboard() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  const reset = useCallback(() => {
    window.clearTimeout(timer.current);
    setCopied(false);
  }, []);

  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      window.clearTimeout(timer.current);
      setCopied(true);
      timer.current = window.setTimeout(() => setCopied(false), RESET_DELAY_MS);
    } catch {
      setCopied(false);
    }
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return { copied, copy, reset };
}
