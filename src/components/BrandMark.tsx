interface BrandMarkProps {
  variant?: 'light' | 'dark' | 'auto';
  compact?: boolean;
}

export function BrandMark({ variant = 'auto', compact = false }: BrandMarkProps) {
  const primaryText =
    variant === 'dark'
      ? 'text-white'
      : variant === 'light'
        ? 'text-[#171C24]'
        : 'text-[#171C24] dark:text-white';

  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 select-none group">
      <svg
        width="36"
        height="36"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-200 group-hover:scale-[1.04]"
      >
        <defs>
          <linearGradient id="pcShellGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2A3342" />
            <stop offset="55%" stopColor="#171C24" />
            <stop offset="100%" stopColor="#0D1117" />
          </linearGradient>
          <linearGradient id="pcRedGrad" x1="12" y1="8" x2="28" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E11D38" />
            <stop offset="100%" stopColor="#B51224" />
          </linearGradient>
          <linearGradient id="pcRimGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E8EDF2" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#94A3B8" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#B51224" stopOpacity="0.6" />
          </linearGradient>
        </defs>

        {/* Precision hexagonal industrial core badge */}
        <path
          d="M20 2.5L35 11V29L20 37.5L5 29V11L20 2.5Z"
          fill="url(#pcShellGrad)"
          stroke="url(#pcRimGrad)"
          strokeWidth="1.5"
        />

        {/* Inner circuit power ring */}
        <path
          d="M20 7.2L30.8 13.4V26.6L20 32.8L9.2 26.6V13.4L20 7.2Z"
          stroke="#FFFFFF"
          strokeOpacity="0.12"
          strokeWidth="1"
        />

        {/* Dual battery terminal notches */}
        <rect x="13" y="5.5" width="4.5" height="2" rx="1" fill="#B51224" />
        <rect x="22.5" y="5.5" width="4.5" height="2" rx="1" fill="#CBD5E1" fillOpacity="0.7" />

        {/* Dynamic crimson energy core bolt */}
        <path
          d="M22.2 10.5L13.5 21.2H19.4L17.4 29.5L26.5 18.4H20.4L22.2 10.5Z"
          fill="url(#pcRedGrad)"
        />
        <path
          d="M22.2 10.5L13.5 21.2H19.4L17.4 29.5L26.5 18.4H20.4L22.2 10.5Z"
          stroke="#FFFFFF"
          strokeOpacity="0.35"
          strokeWidth="0.6"
        />
      </svg>

      {!compact && (
        <span className="flex flex-col leading-none">
          <span className={`font-display text-[17px] sm:text-[18px] font-extrabold tracking-tight ${primaryText}`}>
            POWER<span className="text-[#B51224]">CORE</span>
          </span>
          <span className="font-display text-[10px] font-bold tracking-[0.26em] text-[#5B6470] dark:text-[#94A3B8] mt-0.5">
            ENERGY
          </span>
        </span>
      )}
    </span>
  );
}
