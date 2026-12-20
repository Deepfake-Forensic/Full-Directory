import { CheckCircle2, HelpCircle, ShieldAlert, type LucideIcon } from 'lucide-react';
import type { VerdictLabel } from '@/types/detection';

interface VerdictStyle {
  label: string;
  text: string;
  fill: string;
  Icon: LucideIcon;
}

export const VERDICT_STYLES: Record<VerdictLabel, VerdictStyle> = {
  authentic: { label: 'Authentic', text: 'text-authentic', fill: 'bg-authentic', Icon: CheckCircle2 },
  deepfake: { label: 'Deepfake', text: 'text-flagged', fill: 'bg-flagged', Icon: ShieldAlert },
  uncertain: { label: 'Uncertain', text: 'text-uncertain', fill: 'bg-uncertain', Icon: HelpCircle },
  unknown: { label: 'Completed', text: 'text-ink-soft', fill: 'bg-ink-soft', Icon: CheckCircle2 },
};

export const ROW_GRID = 'sm:grid-cols-[minmax(0,1fr)_8.5rem_8.5rem_9rem]';

export const verdictText = (rawLabel: string, verdict: VerdictLabel): string => {
  const text = rawLabel || VERDICT_STYLES[verdict].label;
  return text.charAt(0).toUpperCase() + text.slice(1);
};
