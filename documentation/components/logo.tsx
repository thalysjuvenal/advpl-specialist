interface LogoProps {
  className?: string;
  withWordmark?: boolean;
}

export function Logo({ className, withWordmark = true }: LogoProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 ${className ?? ''}`}
      {...(withWordmark ? {} : { role: 'img', 'aria-label': 'advpl-specialist' })}
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        aria-hidden="true"
        focusable="false"
        style={{ flexShrink: 0 }}
      >
        <rect width="28" height="28" rx="6" style={{ fill: 'var(--logo-mark-bg, #0C1514)' }} />
        <path
          d="M7 9.5 12.5 14 7 18.5"
          fill="none"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ stroke: 'var(--logo-mark-fg, #2DD4BF)' }}
        />
        <path
          d="M15 19h6"
          fill="none"
          strokeWidth="2.2"
          strokeLinecap="round"
          style={{ stroke: 'var(--logo-mark-fg, #2DD4BF)' }}
        />
      </svg>
      {withWordmark ? (
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            letterSpacing: '-0.03em',
          }}
        >
          advpl-specialist
        </span>
      ) : null}
    </span>
  );
}
