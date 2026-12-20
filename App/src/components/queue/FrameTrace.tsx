import { cn } from '@/lib/cn';

interface FrameTraceProps {
  scores: number[];
  threshold: number;
}

const HEIGHT = 56;
const MIN_WIDTH = 240;
const BAR_STEP = 6;

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));

export function FrameTrace({ scores, threshold }: FrameTraceProps) {
  const width = Math.max(MIN_WIDTH, scores.length * BAR_STEP);
  const step = width / scores.length;
  const thresholdY = HEIGHT - threshold * HEIGHT;

  return (
    <div className="overflow-x-auto rounded border border-rule bg-panel p-3">
      <svg
        viewBox={`0 0 ${width} ${HEIGHT}`}
        preserveAspectRatio="none"
        className="h-14 w-full min-w-60"
        role="img"
        aria-label="Frame-level deepfake score distribution"
      >
        {scores.map((raw, index) => {
          const score = clamp01(raw);
          const barHeight = Math.max(2, score * HEIGHT);
          const flagged = score >= threshold;
          return (
            <rect
              key={index}
              x={index * step}
              y={HEIGHT - barHeight}
              width={Math.max(2, step - 1)}
              height={barHeight}
              className={cn(flagged ? 'fill-flagged' : 'fill-ink-faint/45')}
            />
          );
        })}
        <line
          x1={0}
          y1={thresholdY}
          x2={width}
          y2={thresholdY}
          className="stroke-ink/60"
          strokeDasharray="3 3"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
