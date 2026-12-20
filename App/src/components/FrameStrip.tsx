import { cn } from '@/lib/cn';

const FRAME_COUNT = 6;

export function FrameStrip({ scanning }: { scanning: boolean }) {
  return (
    <div aria-hidden="true" className="relative overflow-hidden rounded-lg">
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
        {Array.from({ length: FRAME_COUNT }, (_, index) => (
          <div key={index} className="frame-cell aspect-video rounded-md border border-rule" />
        ))}
      </div>
      <span
        className={cn(
          'pointer-events-none absolute inset-y-0 left-0 w-28 -translate-x-full border-r-2 border-marker bg-linear-to-r from-transparent to-marker/35',
          scanning ? 'animate-scan-loop' : 'animate-scan-once'
        )}
      />
    </div>
  );
}
