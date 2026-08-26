export function Logo({ className }: { className?: string }) {
  return (
    <span className={className}>
      <svg
        viewBox="0 0 256 28"
        className="h-7 w-auto sm:h-8"
        role="img"
        aria-label="PASTA STACK"
      >
        <title>PASTA STACK</title>
        <circle cx="4.5" cy="16" r="1.55" fill="currentColor" />
        <circle cx="13" cy="9.5" r="1.7" fill="currentColor" />
        <circle cx="21.5" cy="16" r="1.55" fill="currentColor" />
        <path
          d="M4.5 16 L13 9.5 L21.5 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.7"
        />
        <text
          x="32"
          y="19.5"
          fill="currentColor"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontSize="15"
          letterSpacing="4.2"
        >
          PASTA STACK
        </text>
      </svg>
    </span>
  );
}

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" fill="#F3EFE8" />
      <circle cx="8" cy="19" r="1.7" fill="#161513" />
      <circle cx="16" cy="12" r="1.8" fill="#161513" />
      <circle cx="24" cy="19" r="1.7" fill="#161513" />
      <path
        d="M8 19 L16 12 L24 19"
        fill="none"
        stroke="#161513"
        strokeWidth="0.7"
      />
    </svg>
  );
}
