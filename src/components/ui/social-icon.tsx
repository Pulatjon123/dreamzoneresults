import { useId, type ReactNode } from 'react';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';

/** White rounded icon button that grows on hover (adapted from the 21st.dev "Social Icon" component). */
function IconLink({ href, label, external = true, large = false, children }: { href: string; label: string; external?: boolean; large?: boolean; children: ReactNode }) {
  return (
    <a
      href={href}
      aria-label={label}
      title={label}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className={cn('inline-flex shrink-0 items-center justify-center rounded-xl border border-ink-200 bg-white shadow-sm transition-all duration-300 hover:scale-[1.2] hover:bg-ink-100 focus-visible:scale-[1.2] motion-reduce:transition-none motion-reduce:hover:scale-100', large ? 'h-14 w-[4.5rem] [&_svg]:h-7 [&_svg]:w-7' : 'h-11 w-14')}
    >
      {children}
    </a>
  );
}

const svg = { viewBox: '0 0 24 24', className: 'h-5 w-5', 'aria-hidden': true } as const;

const CallIcon = () => (
  <svg {...svg}>
    <path fill="#22C55E" d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24 11.4 11.4 0 0 0 3.57.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2Z" />
  </svg>
);

const TelegramIcon = () => (
  <svg {...svg}>
    <circle cx="12" cy="12" r="12" fill="#29A9EB" />
    <path fill="#fff" d="M5.43 11.87c3.5-1.52 5.83-2.53 7-3.01 3.33-1.39 4.02-1.63 4.48-1.64.1 0 .32.02.46.14.12.1.16.23.17.33.02.09.04.31.02.48-.18 1.9-.96 6.5-1.36 8.62-.17.9-.5 1.2-.82 1.23-.7.06-1.23-.46-1.9-.9-1.06-.7-1.65-1.12-2.68-1.8-1.18-.78-.42-1.21.26-1.91.18-.18 3.25-2.98 3.31-3.23.01-.03.01-.15-.06-.21-.07-.06-.17-.04-.25-.02-.1.02-1.79 1.14-5.06 3.34-.48.33-.91.49-1.3.48-.43-.01-1.25-.24-1.87-.44-.75-.25-1.35-.38-1.3-.8.03-.21.33-.43.9-.66Z" />
  </svg>
);

const InstagramIcon = () => {
  const id = useId();
  return (
    <svg {...svg}>
      <defs>
        <radialGradient id={id} cx="0.3" cy="1.07" r="1.1">
          <stop offset="0" stopColor="#FFDD55" />
          <stop offset=".25" stopColor="#FF8A3D" />
          <stop offset=".5" stopColor="#F5394F" />
          <stop offset=".75" stopColor="#C837AB" />
          <stop offset="1" stopColor="#5B51D8" />
        </radialGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill={`url(#${id})`} />
      <rect x="4.5" y="4.5" width="15" height="15" rx="4.5" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3.6" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="16.4" cy="7.6" r="1.1" fill="#fff" />
    </svg>
  );
};

const LocationIcon = () => (
  <svg {...svg}>
    <path fill="#EA4335" d="M12 1.5a8 8 0 0 0-8 8c0 5.7 6.4 11.6 7.4 12.5a.9.9 0 0 0 1.2 0c1-.9 7.4-6.8 7.4-12.5a8 8 0 0 0-8-8Z" />
    <circle cx="12" cy="9.5" r="3" fill="#fff" />
  </svg>
);

/** Call, Telegram, Instagram and Location, in one row. Instagram and Location are left out when not given. */
export function SocialIcons({ call, telegram, instagram, location, large, className }: { call: string; telegram: string; instagram?: string; location?: string; large?: boolean; className?: string }) {
  const { t } = useI18n();
  return (
    <div className={cn('flex items-center', large ? 'gap-4' : 'gap-3', className)}>
      <IconLink large={large} href={call} label={t('Call us: {phone}', { phone: call.replace('tel:', '') })} external={false}><CallIcon /></IconLink>
      <IconLink large={large} href={telegram} label="Telegram"><TelegramIcon /></IconLink>
      {instagram && <IconLink large={large} href={instagram} label="Instagram"><InstagramIcon /></IconLink>}
      {location && <IconLink large={large} href={location} label={t('Location on the map')}><LocationIcon /></IconLink>}
    </div>
  );
}
