interface ScribbledPriceProps {
  value: number;
  dark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function ScribbledPrice({
  value,
  dark = false,
  size = 'sm',
}: ScribbledPriceProps) {
  const textSize =
    size === 'lg'
      ? 'text-4xl sm:text-5xl font-extrabold tracking-[0.08em]'
      : size === 'md'
        ? 'text-2xl font-extrabold tracking-[0.06em]'
        : 'text-lg sm:text-xl font-extrabold tracking-[0.05em]';

  const pad =
    size === 'lg' ? 'px-4 py-1.5' : size === 'md' ? 'px-3 py-1' : 'px-2 py-0.5';

  return (
    <span
      className={`relative inline-flex items-center justify-center min-w-[3.2em] select-none leading-none ${pad} ${
        dark ? 'rounded-md bg-white' : ''
      }`}
      aria-label={`Was ${value.toLocaleString()} EGP, crossed out`}
    >
      <span className={`tabular-nums font-display text-black ${textSize}`}>
        {value.toLocaleString()}
      </span>
      <svg
        viewBox="0 0 110 46"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <path
          d="M6 34 C28 24, 52 20, 104 12"
          stroke="#E11D74"
          strokeWidth={size === 'lg' ? '3.4' : '3.6'}
          strokeLinecap="round"
        />
        <path
          d="M8 15 C32 23, 62 25, 102 32"
          stroke="#E11D74"
          strokeWidth={size === 'lg' ? '2.6' : '2.8'}
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
