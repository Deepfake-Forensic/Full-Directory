import { CheckCircle2, HelpCircle, ShieldAlert, type LucideIcon } from 'lucide-react';
import type { VerdictLabel } from '@/types/detection';

interface VerdictStyle {
  label: string;
  text: string;
  fill: string;
  badge: string;
  Icon: LucideIcon;
}

export const VERDICT_STYLES: Record<VerdictLabel, VerdictStyle> = {
  authentic: {
    label: 'Authentic',
    text: 'text-authentic',
    fill: 'bg-authentic',
    badge: 'border-authentic/30 bg-authentic/10 text-authentic',
    Icon: CheckCircle2,
  },
  deepfake: {
    label: 'Deepfake',
    text: 'text-flagged',
    fill: 'bg-flagged',
    badge: 'border-flagged/35 bg-flagged/10 text-flagged',
    Icon: ShieldAlert,
  },
  uncertain: {
    label: 'Uncertain',
    text: 'text-uncertain',
    fill: 'bg-uncertain',
    badge: 'border-uncertain/35 bg-uncertain/10 text-uncertain',
    Icon: HelpCircle,
  },
  unknown: {
    label: 'Completed',
    text: 'text-ink-soft',
    fill: 'bg-ink-soft',
    badge: 'border-rule-strong bg-raised text-ink-soft',
    Icon: CheckCircle2,
  },
};

export const ROW_GRID = 'lg:grid-cols-[minmax(0,1fr)_9rem_9.5rem_11.5rem]';

export const verdictText = (rawLabel: string, verdict: VerdictLabel): string => {
  const text = rawLabel || VERDICT_STYLES[verdict].label;
  return text.charAt(0).toUpperCase() + text.slice(1);
};
