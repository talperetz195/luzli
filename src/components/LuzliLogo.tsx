import React from 'react';

export function LuzliMark({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Upper-left sky blue arc */}
      <path
        d="M16 40C16 26.7452 26.7452 16 40 16"
        stroke="#BDD2E4"
        strokeWidth="12"
        strokeLinecap="round"
      />
      {/* Upper-right warm sand accent */}
      <path
        d="M52 18C61.5 22 67 31 65 40"
        fill="#DFCBB0"
      />
      {/* Bottom-left sage olive leaf */}
      <path
        d="M11 42C11 58.5 24 70 40 70C39 54 27 42 11 42Z"
        fill="#6E855B"
      />
      {/* Bottom-right soft blush leaf */}
      <path
        d="M69 42C69 58.5 56 70 40 70C41 54 53 42 69 42Z"
        fill="#F0C9C2"
      />
      {/* Center overlapping olive leaf detail */}
      <path
        d="M40 70C41 58 49 49 58 46C55 58 48 66 40 70Z"
        fill="#5C744A"
      />
      {/* Clock center circle */}
      <circle cx="40" cy="40" r="8" fill="#DFCBB0" />
      {/* Clock hands */}
      <path
        d="M40 24V40"
        stroke="#BDD2E4"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M40 40L49 48"
        stroke="#6E855B"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LuzliLogo({
  compact = false,
  showTagline = true,
}: {
  compact?: boolean;
  showTagline?: boolean;
}) {
  return (
    <div className="flex flex-col items-center text-center select-none">
      <LuzliMark size={compact ? 38 : 56} />
      <span
        className={`font-display font-bold tracking-tight text-[#3A492E] leading-none mt-1.5 ${
          compact ? 'text-xl' : 'text-3xl'
        }`}
      >
        luzli
      </span>
      {showTagline && (
        <span className="text-xs text-[#6B7462] mt-1">
          לוז שמותאם אישית אלייך
        </span>
      )}
    </div>
  );
}

export function DailyBalanceRing({
  completedRatio,
  freeMinutes,
}: {
  completedRatio: number;
  freeMinutes: number;
}) {
  const clamped = Math.max(0.08, Math.min(1, completedRatio));
  const r1 = 26;
  const c1 = 2 * Math.PI * r1;
  const r2 = 18;
  const c2 = 2 * Math.PI * r2;

  return (
    <div className="flex items-center gap-3">
      <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
        <svg width="64" height="64" viewBox="0 0 64 64" className="-rotate-90" aria-hidden="true">
          <circle cx="32" cy="32" r={r1} stroke="#E5DEC9" strokeWidth="6" fill="none" />
          <circle
            cx="32"
            cy="32"
            r={r1}
            stroke="#6E855B"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${c1 * clamped} ${c1}`}
          />
          <circle cx="32" cy="32" r={r2} stroke="#EFE5D3" strokeWidth="5" fill="none" />
          <circle
            cx="32"
            cy="32"
            r={r2}
            stroke="#BDD2E4"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${c2 * 0.65} ${c2}`}
          />
        </svg>
        <span className="absolute text-xs font-semibold text-[#3A492E] tabular-nums">
          {freeMinutes}׳
        </span>
      </div>
      <div className="text-right">
        <div className="text-xs text-[#6B7462]">זמן פנוי היום</div>
        <div className="text-sm font-semibold text-[#3A492E] tabular-nums">
          {freeMinutes} דקות פנויות
        </div>
      </div>
    </div>
  );
}
