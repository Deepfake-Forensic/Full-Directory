import { AlertCircle, X } from 'lucide-react';
import type { Notice as NoticeState } from '@/hooks/useNotice';
import { cn } from '@/lib/cn';
import { IconButton } from './ui/IconButton';
import { LinkButton } from './ui/LinkButton';

const TONE_BORDER: Record<NoticeState['tone'], string> = {
  info: 'border-l-ink-soft',
  success: 'border-l-authentic',
  warning: 'border-l-uncertain',
};

interface NoticeProps {
  notice: NoticeState;
  onDismiss: () => void;
}

export function Notice({ notice, onDismiss }: NoticeProps) {
  return (
    <div
      role="status"
      className={cn(
        'mb-5 flex flex-wrap items-center justify-between gap-3 rounded border border-l-4 border-rule bg-panel py-2.5 pr-2.5 pl-4 text-sm text-ink',
        TONE_BORDER[notice.tone]
      )}
    >
      <div className="flex items-center gap-2.5">
        {notice.tone === 'warning' && (
          <AlertCircle className="h-4 w-4 shrink-0 text-uncertain" aria-hidden="true" />
        )}
        <span>{notice.text}</span>
      </div>
      <div className="flex items-center gap-2">
        {notice.action && (
          <LinkButton className="text-xs font-medium" onClick={notice.action.onClick}>
            {notice.action.label}
          </LinkButton>
        )}
        <IconButton label="Dismiss message" icon={X} onClick={onDismiss} />
      </div>
    </div>
  );
}
