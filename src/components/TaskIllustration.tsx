import { TaskArtId } from '../types/app';

export function BatteryGauge({
  balanceSeconds,
  dailyLimitMin,
}: {
  balanceSeconds: number;
  dailyLimitMin: number;
}) {
  const maxSeconds = Math.max(900, dailyLimitMin * 60);
  const ratio = Math.min(1, Math.max(0, balanceSeconds / maxSeconds));
  const isEmpty = balanceSeconds <= 0;
  const fillHeight = Math.round(ratio * 46);

  return (
    <svg width="46" height="70" viewBox="0 0 46 70" fill="none" aria-hidden="true">
      {/* Battery cap */}
      <rect x="15" y="2" width="16" height="6" rx="3" fill="#CBD5E1" />
      {/* Outer shell */}
      <rect
        x="4"
        y="9"
        width="38"
        height="58"
        rx="11"
        fill="#FFFFFF"
        stroke={isEmpty ? '#F87171' : '#94A3B8'}
        strokeWidth="3"
      />
      {/* Liquid charge fill */}
      {isEmpty ? (
        <rect x="9" y="57" width="28" height="5" rx="2.5" fill="#EF4444" />
      ) : (
        <rect
          x="9"
          y={15 + (46 - Math.max(8, fillHeight))}
          width="28"
          height={Math.max(8, fillHeight)}
          rx="6"
          fill="#22C55E"
          style={{ transition: 'all 350ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      )}
    </svg>
  );
}

export function TaskIllustration({ artId, size = 62 }: { artId: TaskArtId; size?: number }) {
  switch (artId) {
    case 'pushup':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <rect x="12" y="56" width="56" height="8" rx="4" fill="#F45D86" />
          <circle cx="58" cy="30" r="7.5" fill="#1E293B" />
          <path
            d="M20 53 L52 36 M50 38 L54 55"
            stroke="#1E293B"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M31 28 Q37 22 44 25" stroke="#F45D86" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M27 36 Q33 30 39 33" stroke="#F45D86" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'book':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <rect x="12" y="20" width="56" height="40" rx="8" fill="#E11D48" />
          <path
            d="M17 24 C27 20, 36 22, 40 27 C44 22, 53 20, 63 24 L63 54 C53 50, 44 52, 40 57 C36 52, 27 50, 17 54 Z"
            fill="#FFFDF7"
            stroke="#A85566"
            strokeWidth="2.5"
          />
          <line x1="40" y1="27" x2="40" y2="57" stroke="#E2D5C8" strokeWidth="2.5" />
          <path d="M48 48 L56 48 L56 64 L52 60 L48 64 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
        </svg>
      );
    case 'study':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <rect x="16" y="50" width="48" height="14" rx="5" fill="#F97316" stroke="#C2410C" strokeWidth="2.5" />
          <rect x="20" y="36" width="42" height="14" rx="5" fill="#10B981" stroke="#047857" strokeWidth="2.5" />
          <rect x="18" y="22" width="44" height="14" rx="5" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2.5" />
          <circle cx="40" cy="16" r="8" fill="#EF4444" />
          <path d="M40 8 Q45 4 47 8" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'sport':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <rect x="24" y="35" width="32" height="10" rx="5" fill="#94A3B8" />
          <rect x="14" y="22" width="12" height="36" rx="6" fill="#F45D86" stroke="#BE185D" strokeWidth="2.5" />
          <rect x="54" y="22" width="12" height="36" rx="6" fill="#F45D86" stroke="#BE185D" strokeWidth="2.5" />
          <rect x="7" y="29" width="8" height="22" rx="4" fill="#FB7185" />
          <rect x="65" y="29" width="8" height="22" rx="4" fill="#FB7185" />
        </svg>
      );
    case 'walk':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <path
            d="M16 52 C16 36, 30 24, 42 26 L56 42 C64 44, 68 48, 68 54 C68 58, 64 60, 58 60 L20 60 C17 60, 16 56, 16 52 Z"
            fill="#38BDF8"
            stroke="#0284C7"
            strokeWidth="3"
          />
          <rect x="16" y="54" width="52" height="7" rx="3.5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M35 36 L44 33 M39 42 L48 39" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'homework':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <rect x="18" y="16" width="38" height="48" rx="7" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
          <path d="M25 12 V20 M33 12 V20 M41 12 V20 M49 12 V20" stroke="#7C3AED" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M26 30 H48 M26 39 H44 M26 48 H40" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M46 52 L63 35 L68 40 L51 57 L44 59 Z" fill="#FACC15" stroke="#A16207" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case 'focus':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="24" fill="#FEE2E2" stroke="#EF4444" strokeWidth="4" />
          <circle cx="40" cy="40" r="14" fill="#FFFFFF" stroke="#EF4444" strokeWidth="4" />
          <circle cx="40" cy="40" r="5" fill="#EF4444" />
          <path d="M42 38 L62 18" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
          <polygon points="56,16 66,14 64,24" fill="#16A34A" />
        </svg>
      );
    case 'meditate':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <circle cx="40" cy="42" r="24" fill="#EDE9FE" />
          <path
            d="M46 22 A18 18 0 1 0 60 50 A14 14 0 1 1 46 22 Z"
            fill="#FACC15"
            stroke="#CA8A04"
            strokeWidth="2.5"
          />
          <circle cx="52" cy="28" r="2.5" fill="#A855F7" />
          <circle cx="58" cy="36" r="2" fill="#F45D86" />
        </svg>
      );
  }
}
