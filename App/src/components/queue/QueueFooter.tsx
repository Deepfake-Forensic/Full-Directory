import { Download, RotateCw, Trash2 } from 'lucide-react';
import type { QueueCounts } from '@/lib/queue';
import { Button } from '../ui/Button';

interface QueueFooterProps {
  counts: QueueCounts;
  isRunning: boolean;
  onClear: () => void;
  onRetryFailed: () => void;
  onExportCsv: () => void;
  onExportJson: () => void;
}

export function QueueFooter({
  counts,
  isRunning,
  onClear,
  onRetryFailed,
  onExportCsv,
  onExportJson,
}: QueueFooterProps) {
  const hasResults = counts.completed > 0;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-xl border-t border-rule bg-bench/40 px-5 py-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="danger-ghost" size="sm" icon={Trash2} disabled={isRunning} onClick={onClear}>
          Clear queue
        </Button>
        {counts.failed > 0 && !isRunning && (
          <Button variant="accent" size="sm" icon={RotateCw} onClick={onRetryFailed}>
            Retry failed ({counts.failed})
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" icon={Download} disabled={!hasResults} onClick={onExportCsv}>
          Export CSV
        </Button>
        <Button size="sm" icon={Download} disabled={!hasResults} onClick={onExportJson}>
          Export JSON
        </Button>
      </div>
    </div>
  );
}
