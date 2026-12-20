import { formatBytes, formatDuration, formatLatency, formatResolution } from '@/lib/format';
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
      <div className="overflow-hidden rounded border border-rule bg-bench">
        <video
          src={item.objectUrl}
          controls
          preload="metadata"
          className="aspect-video w-full object-contain"
        />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
        {facts.map(([term, value]) => (
          <div key={term}>
            <dt className="text-ink-soft">{term}</dt>
            <dd className="mt-0.5 truncate font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function ResultDetails({ result }: { result: DetectionResult }) {
  const style = VERDICT_STYLES[result.verdict];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-rule pb-3">
        <div className={`flex items-center gap-2 ${style.text}`}>
          <style.Icon className="h-5 w-5" aria-hidden="true" />
          <span className="font-display text-xl font-semibold">
            {verdictText(result.rawLabel, result.verdict)}
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs text-ink-soft tabular-nums">
          {result.modelName && <span>{result.modelName}</span>}
          {result.processingMs !== null && (
            <span>{formatLatency(result.processingMs)} latency</span>
          )}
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
    <div className="border-t border-rule bg-bench/60 px-5 py-5">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <VideoPreview item={item} />

        <div className="min-w-0">
          {item.status === 'failed' && item.error && (
            <div className="rounded border border-flagged/30 bg-flagged/5 p-4">
              <p className="text-sm font-medium text-flagged">Request error</p>
              <p className="mt-1 text-sm leading-relaxed">{item.error}</p>
            </div>
          )}

          {item.result ? (
            <ResultDetails result={item.result} />
          ) : (
            item.status !== 'failed' && (
              <div className="rounded border border-rule bg-panel p-4">
                <p className="text-sm font-medium">No result yet</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">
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
