export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="4" className="fill-marker" />
      <path
        d="M7 11V7h4M21 7h4v4M25 21v4h-4M11 25H7v-4"
        className="stroke-ink"
        strokeWidth="2"
        strokeLinecap="square"
      />
      <path
        d="M9 16h3.5l1.8-4.5 3.4 8 1.8-3.5H23"
        className="stroke-ink"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
