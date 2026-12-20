interface ProbabilityMeterProps {
  percent: number;
  threshold: number;
  fillClass: string;
}

export function ProbabilityMeter({ percent, threshold, fillClass }: ProbabilityMeterProps) {
  const thresholdPercent = Math.round(threshold * 100);

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="text-ink-soft">Deepfake probability</span>
        <span className="font-medium tabular-nums">
          {percent.toFixed(1)}% (threshold {thresholdPercent}%)
        </span>
      </div>
      <div
        role="meter"
        aria-label="Deepfake probability"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="relative h-2 w-full overflow-hidden rounded-full bg-rule"
      >
        <div
          className={`h-full transition-[width] duration-200 ${fillClass}`}
          style={{ width: `${Math.max(0, Math.min(100, percent))}%` }}
        />
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 w-px bg-ink/70"
          style={{ left: `${thresholdPercent}%` }}
        />
      </div>
    </div>
  );
}
