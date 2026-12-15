import { useId } from 'react';
import { LOGO } from '@/config/logo';

/** Round Dream Zone badge: light-blue disc with the white D + bird. */
export function LogoMark({ size = 40, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} role="img" aria-label="Dream Zone logotipi">
      <defs>
        <linearGradient id={`dz-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={LOGO.colors.from} />
          <stop offset="1" stopColor={LOGO.colors.to} />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="50" fill={`url(#dz-${id})`} />
      <circle cx="50" cy="50" r="46.5" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
      <g fill="#fff">
        <path d={LOGO.upper} />
        <path d={LOGO.lower} />
        <path d={LOGO.bird} />
      </g>
    </svg>
  );
}
