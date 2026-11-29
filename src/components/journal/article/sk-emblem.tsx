// Scalloped "SK" emblem used as the curator avatar (no stock photos, per the journal design).
export function SkEmblem({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-10 shrink-0 items-center justify-center rounded-full border border-bistre/15 bg-cream text-bistre ${className}`}
    >
      <svg className="size-7" viewBox="0 0 40 40" fill="none">
        <path
          d="M14.57 6.88 A6.8 6.8 0 0 1 25.43 6.88 A6.8 6.8 0 0 1 33.12 14.57 A6.8 6.8 0 0 1 33.12 25.43 A6.8 6.8 0 0 1 25.43 33.12 A6.8 6.8 0 0 1 14.57 33.12 A6.8 6.8 0 0 1 6.88 25.43 A6.8 6.8 0 0 1 6.88 14.57 A6.8 6.8 0 0 1 14.57 6.88 Z"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <text
          x="20"
          y="24.2"
          textAnchor="middle"
          fontFamily="var(--font-fraunces), Georgia, serif"
          fontSize="12.5"
          fontWeight="500"
          letterSpacing="-0.03em"
          fill="currentColor"
        >
          SK
        </text>
      </svg>
    </span>
  );
}
