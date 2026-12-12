import { useEffect } from 'react';
import { Lock, Unlock, X, Zap } from 'lucide-react';
import { CharacterId, LockedApp, OutfitId } from '../types/app';
import { formatDurationClock } from '../data/defaults';
import { MascotCompanion } from './MascotCompanion';

interface AppLockShieldModalProps {
  app: LockedApp | null;
  characterId: CharacterId;
  outfitId: OutfitId;
  balanceSeconds: number;
  maxMinutes: number;
  blockedReason: string | null;
  remainingSeconds: number;
  isCurrentlyUnlocked: boolean;
  onClose: () => void;
  onUnlockForMinutes: (app: LockedApp, minutes: number) => void;
  onLockNow: () => void;
  onGoEarnTime: () => void;
}

export function AppLockShieldModal({
  app,
  characterId,
  outfitId,
  balanceSeconds,
  maxMinutes,
  blockedReason,
  remainingSeconds,
  isCurrentlyUnlocked,
  onClose,
  onUnlockForMinutes,
  onLockNow,
  onGoEarnTime,
}: AppLockShieldModalProps) {
  useEffect(() => {
    if (!app) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [app, onClose]);

  if (!app) return null;

  const availableMin = maxMinutes;
  const hasBalance = availableMin >= 1;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lock-shield-title"
    >
      {/* Signature Dark Phone-Shield Card inspired by screenshot 13 */}
      <div className="relative w-full max-w-sm max-h-[92dvh] overflow-y-auto rounded-[36px] bg-[#1D1B18] text-white border border-white/10 shadow-2xl px-5 sm:px-6 py-7 sm:py-8 text-center space-y-5 sm:space-y-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Kapat"
          className="absolute top-4 right-4 sm:top-5 sm:right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center text-white/75 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* App identifier */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/8 text-xs font-bold text-white/80 max-w-[calc(100%-3.5rem)]">
          <span
            className="w-5 h-5 rounded-md text-[10px] flex items-center justify-center text-white shrink-0"
            style={{ backgroundColor: app.brandColor }}
          >
            {app.shortCode}
          </span>
          <span id="lock-shield-title" className="truncate">
            {app.name}
          </span>
        </div>

        {/* Expressive Companion */}
        <div className="flex justify-center py-1">
          <MascotCompanion
            characterId={characterId}
            mood={isCurrentlyUnlocked ? 'excited' : hasBalance ? 'happy' : 'sad'}
            outfit={outfitId}
            size={130}
          />
        </div>

        {isCurrentlyUnlocked ? (
          <div className="space-y-5">
            <div className="space-y-1">
              <h3 className="font-display text-2xl font-extrabold">{app.name} molası sürüyor</h3>
              <p className="text-sm text-white/65">
                Kalan mola süren:{' '}
                <span className="font-mono font-bold text-[#4ADE80]">
                  {formatDurationClock(remainingSeconds)}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onLockNow();
                onClose();
              }}
              className="w-full h-13 rounded-2xl btn-tactile-coral text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-5 h-5" />
              Hemen kilitle
            </button>
          </div>
        ) : !hasBalance ? (
          <div className="space-y-5">
            <div className="space-y-1.5">
              <h3 className="font-display text-2xl font-extrabold">Şu anda mola açılamıyor</h3>
              <p className="text-sm text-white/60 leading-relaxed">
                {blockedReason ?? 'Mola başlatılamıyor.'}
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoEarnTime();
                }}
                className="w-full h-13 rounded-2xl btn-tactile-coral text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Zap className="w-5 h-5 fill-yellow-300 text-yellow-300" />
                Şarj et
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full h-11 text-sm font-semibold text-white/60 hover:text-white cursor-pointer"
              >
                Kapat
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="space-y-1">
              <h3 className="font-display text-2xl font-extrabold">Ne kadar açalım?</h3>
              <p className="text-sm text-white/65">
                Pilinde{' '}
                <span className="font-mono font-bold text-[#4ADE80]">
                  {formatDurationClock(balanceSeconds)}
                </span>{' '}
                hazır bekliyor.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {[...new Set([1, 5, 10, 15, Math.min(15, availableMin)])].sort((a,b)=>a-b).map((mins) => {
                const disabled = availableMin < mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      onUnlockForMinutes(app, mins);
                      onClose();
                    }}
                    className={`h-12 rounded-2xl font-mono font-bold text-sm transition-colors ${
                      disabled
                        ? 'bg-white/5 text-white/25 cursor-not-allowed'
                        : 'bg-white/12 hover:bg-[#22B84A] text-white cursor-pointer'
                    }`}
                  >
                    {mins} dk
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                onUnlockForMinutes(app, Math.max(1, availableMin));
                onClose();
              }}
              className="w-full h-13 rounded-2xl btn-tactile-green text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Unlock className="w-5 h-5" />
              Tüm pil ile aç ({availableMin} dk)
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full h-10 text-sm font-semibold text-white/55 hover:text-white cursor-pointer"
            >
              Kilitli kalsın
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
