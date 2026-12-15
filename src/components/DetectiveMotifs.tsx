import React from 'react';

interface IconProps {
  className?: string;
}

export const RevolverIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 64 40" fill="none" className={className} aria-hidden="true">
    <path
      d="M6 15H39L43 11H58V16H47L44 20H37L34 29C33.2 31.4 30.8 33 28.2 33H24L25.5 23H19L16.5 34.5C15.9 37 13.7 38.5 11.2 38.5H6.5C5.2 38.5 4.3 37.3 4.7 36L8.2 23.5L5.5 19.5V15Z"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <circle cx="31" cy="17.5" r="4.5" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="23.5" cy="24.5" r="2.2" stroke="currentColor" strokeWidth="1.6" />
    <line x1="45" y1="13.5" x2="56" y2="13.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const CrossedPistolsCrest: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <circle cx="32" cy="32" r="29" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.45" strokeDasharray="3 3" />
    <circle cx="32" cy="32" r="24" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" />
    {/* Left-tilted flintlock/revolver */}
    <g transform="rotate(-28 32 32)">
      <path
        d="M12 29H44L48 26H54V30H46L44 33H33L31 39H26L27 33H20L17 42H12.5L15 33L12 31V29Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="31" cy="31" r="2.2" fill="currentColor" />
    </g>
    {/* Right-tilted mirrored pistol */}
    <g transform="translate(64 0) scale(-1 1) rotate(-28 32 32)">
      <path
        d="M12 29H44L48 26H54V30H46L44 33H33L31 39H26L27 33H20L17 42H12.5L15 33L12 31V29Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="31" cy="31" r="2.2" fill="currentColor" />
    </g>
    <circle cx="32" cy="14" r="2" fill="currentColor" />
  </svg>
);

export const MagnifyingLensSeal: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <circle cx="17" cy="17" r="10.5" stroke="currentColor" strokeWidth="2.2" />
    <circle cx="17" cy="17" r="6.5" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" strokeOpacity="0.65" />
    <path d="M13 17H21M17 13V21" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.6" />
    <path d="M25 25L35 35" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
  </svg>
);

export const FingerprintMotif: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path d="M12 18C12 13.6 15.6 10 20 10C24.4 10 28 13.6 28 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    <path d="M15 22C15 16.5 17.2 13.5 20 13.5C22.8 13.5 25 16.5 25 22C25 26.5 23 30 20 32" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    <path d="M9.5 23C9.5 14 14 7 20 7C26 7 30.5 14 30.5 23C30.5 27.5 28.5 31.5 25.5 34" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.7" strokeLinecap="round" />
    <path d="M18 19V25C18 28 16.5 30.5 14 32" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

export const RevolverCylinderBadge: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <circle cx="18" cy="18" r="14" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="18" cy="18" r="2.2" fill="currentColor" />
    <circle cx="18" cy="9.5" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="25.4" cy="13.8" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="25.4" cy="22.2" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="18" cy="26.5" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="10.6" cy="22.2" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="10.6" cy="13.8" r="2.5" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const DynamicMovingArrow: React.FC<{ direction?: 'right' | 'down'; label?: string }> = ({
  direction = 'right',
  label,
}) => {
  if (direction === 'down') {
    return (
      <div className="flex flex-col items-center justify-center py-1 select-none" aria-hidden="true">
        <div className="w-px h-5 bg-gradient-to-b from-[#C9A45C]/30 to-[#C9A45C]" />
        <div className="animate-arrow-glide-down text-[#C9A45C] text-xs font-mono leading-none">▼</div>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1.5 select-none px-2" aria-hidden="true">
      <div className="h-[1.5px] w-10 md:w-14 bg-gradient-to-r from-[#C9A45C]/25 via-[#C9A45C] to-[#C9A45C]/90 relative overflow-hidden">
        <span className="absolute inset-y-0 left-0 w-3 bg-[#FFF1C9] animate-arrow-beam" />
      </div>
      <div className="flex items-center -space-x-1 animate-arrow-glide text-[#C9A45C]">
        <svg viewBox="0 0 12 12" className="w-3 h-3 fill-none stroke-current" strokeWidth="2">
          <path d="M3 2l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <svg viewBox="0 0 12 12" className="w-3 h-3 fill-none stroke-current opacity-65" strokeWidth="2">
          <path d="M3 2l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {label && <span className="text-[10px] font-mono uppercase tracking-wider text-[#C9A45C]/80 ml-1">{label}</span>}
    </div>
  );
};
