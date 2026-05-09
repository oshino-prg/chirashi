"use client";

function hashString(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (Math.imul(31, h) + input.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export type SlotIllustrationProps = {
  seed: string;
  hint?: string;
};

/** 非写実の図案プレースホルダー（MVP: ベクター図形のみ。実在パッケージの再現はしない） */
export function SlotIllustration({ seed, hint }: SlotIllustrationProps) {
  const raw = hashString(`${seed}|${hint ?? ""}`);
  const hue = raw % 360;
  const hueAccent = (raw * 17) % 360;
  const r1 = 14 + (raw % 18);
  const r2 = 8 + ((raw >> 2) % 14);
  const cx = 32 + (raw % 36);
  const cy = 36 + ((raw >> 4) % 32);
  const gx = `ch-g-${raw % 1_000_000}`;

  return (
    <svg
      viewBox="0 0 100 100"
      className="h-full w-full"
      role="img"
      aria-label="図案スタイルのプレースホルダー"
    >
      <defs>
        <linearGradient id={gx} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor={`hsl(${hue} 70% 92%)`} />
          <stop offset="100%" stopColor={`hsl(${hueAccent} 65% 82%)`} />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#${gx})`} />
      <circle
        cx={cx}
        cy={cy}
        r={r1}
        fill={`hsla(${hueAccent}, 75%, 35%, 0.22)`}
      />
      <circle
        cx={100 - cx}
        cy={100 - cy}
        r={r2}
        fill={`hsla(${hue}, 70%, 40%, 0.18)`}
      />
      <path
        d={`M ${20 + (raw % 12)} ${18 + ((raw >> 1) % 10)} Q 50 ${30 + (raw % 20)} ${80 - (raw % 15)} ${25 + ((raw >> 2) % 14)}`}
        stroke={`hsla(${(hue + 40) % 360}, 55%, 38%, 0.55)`}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}
