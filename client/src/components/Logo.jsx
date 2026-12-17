export default function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <g transform="rotate(-40 16 16)">
        <rect x="3" y="10" width="26" height="12" rx="6" fill="#7c83ff" />
        <path d="M16 10h7a6 6 0 0 1 0 12h-7z" fill="#ff8fb1" />
        <rect x="7" y="12.4" width="9" height="2.2" rx="1.1" fill="#fff" opacity=".35" />
      </g>
    </svg>
  );
}
