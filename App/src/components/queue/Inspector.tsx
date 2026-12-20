import { formatBytes, formatDuration, formatLatency, formatResolution } from '@/lib/format';
import { cn } from '@/lib/cn';
import type { DetectionResult, VideoQueueItem } from '@/types/detection';
import { ProbabilityMeter } from './ProbabilityMeter';
import { RawJson } from './RawJson';
import { VERDICT_STYLES, verdictText } from './verdict';

function VideoPreview({ item }: { item: VideoQueueItem }) {
  const facts: Array<[string, string]> = [
    ['MIME type', item.mimeType || 'unknown'],
    ['Dimensions', formatResolution(item.width, item.height) ?? '-'],
    ['Duration', formatDuration(item.durationSec)],
    ['File size', formatBytes(item.size)],
  ];

  return (
    <div>
      <div className="overflow-hidden rounded-xl border border-rule bg-bench">
        <video
          src={item.objectUrl}
          controls
          preload="metadata"
          className="aspect-video w-full object-contain"
        />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-2">
        {facts.map(([term, value]) => (
          <div key={term} className="min-w-0 rounded-lg bg-panel px-3 py-2">
            <dt className="text-meta text-ink-soft">{term}</dt>
            <dd className="mt-0.5 truncate text-sm font-semibold tabular-nums" title={value}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function ResultDetails({ result }: { result: DetectionResult }) {
  const style = VERDICT_STYLES[result.verdict];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className={cn(
            'inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-display text-xl font-semibold',
            style.badge
          )}
        >
          <style.Icon className="h-5 w-5" aria-hidden="true" />
          {verdictText(result.rawLabel, result.verdict)}
        </span>
        <div className="flex flex-col items-end text-meta text-ink-soft tabular-nums">
          {result.modelName && <span className="font-medium text-ink">{result.modelName}</span>}
          {result.processingMs !== null && <span>{formatLatency(result.processingMs)} latency</span>}
        </div>
      </div>

      {result.fakeProbabilityPercent !== null && (
        <ProbabilityMeter
          percent={result.fakeProbabilityPercent}
          threshold={result.threshold}
          fillClass={style.fill}
        />
      )}

      <RawJson payload={result.rawPayload} />
    </div>
  );
}

export function Inspector({ item }: { item: VideoQueueItem }) {
  return (
    <div className="border-t border-rule bg-bench/50 px-5 py-6">
      <div className="grid grid-cols-1 gap-7 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <VideoPreview item={item} />

        <div className="min-w-0">
          {item.status === 'failed' && item.error && (
            <div className="rounded-xl border border-flagged/30 bg-flagged/10 p-4">
              <p className="text-sm font-semibold text-flagged">Request error</p>
              <p className="mt-1.5 text-sm leading-relaxed">{item.error}</p>
              <p className="mt-2 text-meta text-ink-soft">Use Retry on this row to send the video again.</p>
            </div>
          )}

          {item.result ? (
            <ResultDetails result={item.result} />
          ) : (
            item.status !== 'failed' && (
              <div className="rounded-xl border border-rule bg-panel p-5">
                <p className="text-sm font-semibold">No result yet</p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                  Analyze this video to see the verdict, confidence
                  and the raw API response here.
                </p>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
