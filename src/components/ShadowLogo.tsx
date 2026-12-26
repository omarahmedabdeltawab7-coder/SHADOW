interface ShadowLogoProps {
  className?: string;
}

export function ShadowLogo({ className = 'h-10 w-auto' }: ShadowLogoProps) {
  return (
    <svg
      viewBox="0 0 290 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="SHADOW"
      className={className}
    >
      {/* Upper sweeping spiky cybersigilism arc */}
      <path
        d="M54 36C86 15 152 12 212 26C226 29 233 22 222 15C201 2 150 13 114 25C91 33 70 35 54 36Z"
        fill="currentColor"
      />
      <path
        d="M92 22C98 14 107 13 115 18C107 19 100 22 92 22Z"
        fill="currentColor"
      />

      {/* Top 4-point star */}
      <path
        d="M145 2L148.5 19L164 22.5L148.5 26L145 43L141.5 26L126 22.5L141.5 19L145 2Z"
        fill="currentColor"
      />

      {/* Lower sweeping spiky cybersigilism arc */}
      <path
        d="M236 60C204 81 138 84 78 70C64 67 57 74 68 81C89 94 140 83 176 71C199 63 220 61 236 60Z"
        fill="currentColor"
      />
      <path
        d="M198 74C192 82 183 83 175 78C183 77 190 74 198 74Z"
        fill="currentColor"
      />

      {/* Bottom 4-point star */}
      <path
        d="M145 53L148.5 70L164 73.5L148.5 77L145 94L141.5 77L126 73.5L141.5 70L145 53Z"
        fill="currentColor"
      />

      {/* Left & Right horizontal 4-point star flares */}
      <path
        d="M6 48L24 45L27 36L30 45L46 48L30 51L27 60L24 51L6 48Z"
        fill="currentColor"
      />
      <path
        d="M284 48L266 45L263 36L260 45L244 48L260 51L263 60L266 51L284 48Z"
        fill="currentColor"
      />

      {/* Sharp Gothic-flared SHADOW letters */}
      <text
        x="145"
        y="60"
        textAnchor="middle"
        fill="currentColor"
        style={{
          fontFamily: '"Bricolage Grotesque", Georgia, serif',
          fontWeight: 800,
          fontSize: '40px',
          letterSpacing: '0.07em',
        }}
      >
        SHADOW
      </text>

      {/* Signature razor slash across wordmark */}
      <path
        d="M48 47C100 42.5 190 52.5 242 48C190 49.5 100 44.5 48 47Z"
        fill="currentColor"
        opacity="0.92"
      />
    </svg>
  );
}
