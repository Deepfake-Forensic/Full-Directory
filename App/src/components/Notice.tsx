import { AlertCircle, CheckCircle2, Info, X, type LucideIcon } from 'lucide-react';
import type { Notice as NoticeState } from '@/hooks/useNotice';
import { cn } from '@/lib/cn';
import { IconButton } from './ui/IconButton';
import { LinkButton } from './ui/LinkButton';

const TONES: Record<NoticeState['tone'], { box: string; iconClass: string; Icon: LucideIcon }> = {
  info: { box: 'border-rule-strong bg-raised', iconClass: 'text-ink-soft', Icon: Info },
  success: { box: 'border-authentic/30 bg-authentic/10', iconClass: 'text-authentic', Icon: CheckCircle2 },
  warning: { box: 'border-uncertain/35 bg-uncertain/10', iconClass: 'text-uncertain', Icon: AlertCircle },
};

interface NoticeProps {
  notice: NoticeState;
  onDismiss: () => void;
}

export function Notice({ notice, onDismiss }: NoticeProps) {
  const { box, iconClass, Icon } = TONES[notice.tone];

  return (
    <div
      role="status"
      className={cn(
        'mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border py-2.5 pr-2.5 pl-4 text-sm text-ink',
        box
      )}
    >
      <div className="flex items-start gap-3">
        <Icon className={cn('mt-0.5 h-[1.15rem] w-[1.15rem] shrink-0', iconClass)} aria-hidden="true" />
        <span className="leading-relaxed">{notice.text}</span>
      </div>
      <div className="flex items-center gap-2">
        {notice.action && (
          <LinkButton className="text-meta" onClick={notice.action.onClick}>
            {notice.action.label}
          </LinkButton>
        )}
        <IconButton label="Dismiss message" icon={X} onClick={onDismiss} />
      </div>
    </div>
  );
}
