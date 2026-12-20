interface ProbabilityMeterProps {
  percent: number;
  threshold: number;
  fillClass: string;
}

export function ProbabilityMeter({ percent, threshold, fillClass }: ProbabilityMeterProps) {
  const thresholdPercent = Math.round(threshold * 100);

  return (
    <div className="rounded-xl border border-rule bg-panel p-4">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <span className="text-sm text-ink-soft">Deepfake probability</span>
        <span className="font-display text-2xl font-semibold tabular-nums">{percent.toFixed(1)}%</span>
      </div>
      <div
        role="meter"
        aria-label="Deepfake probability"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="relative h-2.5 w-full rounded-full bg-rule"
      >
        <div className="absolute inset-0 overflow-hidden rounded-full">
          <div
            className={`h-full transition-[width] duration-200 ${fillClass}`}
            style={{ width: `${Math.max(0, Math.min(100, percent))}%` }}
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute -top-1 -bottom-1 w-0.5 -translate-x-1/2 rounded-full bg-ink"
          style={{ left: `${thresholdPercent}%` }}
        />
      </div>
      <p className="mt-3 flex items-center gap-2 text-meta text-ink-soft tabular-nums">
        <span aria-hidden="true" className="h-3 w-0.5 rounded-full bg-ink" />
        Decision threshold {thresholdPercent}%
      </p>
    </div>
  );
}
