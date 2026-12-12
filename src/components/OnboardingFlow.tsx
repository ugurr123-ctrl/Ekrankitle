import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronLeft, Eraser, Flame, Lock, Sparkles } from 'lucide-react';
import {
  AGE_RANGES,
  CHARACTERS,
  HARDEST_TIMES,
  LIFE_GOALS,
  OUTFITS,
  PAIN_POINTS,
  WORLDS,
  calculateMonthlySavedHours,
  calculateYearsLost,
  formatCompactMinutes,
  formatTurkishDate,
  getCharacterName,
} from '../data/defaults';
import { CharacterId, LockedApp, OutfitId, UserProfile, WorldId } from '../types/app';
import { MascotCompanion } from './MascotCompanion';
import { WorldScene } from './WorldScene';
import { TaskIllustration } from './TaskIllustration';

interface OnboardingFlowProps {
  initialProfile: UserProfile;
  initialCharacterId: CharacterId;
  initialWorldId: WorldId;
  initialOutfitId: OutfitId;
  initialApps: LockedApp[];
  onComplete: (
    profile: UserProfile,
    characterId: CharacterId,
    worldId: WorldId,
    outfitId: OutfitId,
    selectedAppIds: string[]
  ) => void;
  onQuickStart: () => void;
}

const NOTIFICATIONS_STACK = [
  { app: 'Instagram', code: 'IG', bg: '#E1306C', text: '9 kişi fotoğrafını beğendi.', rot: '-2deg' },
  { app: 'X', code: 'X', bg: '#111827', text: 'Herkes bunu konuşuyor.', rot: '1.5deg' },
  { app: 'Snapchat', code: 'SC', bg: '#EAB308', text: 'Serin 2 saat içinde bitiyor.', rot: '-1.5deg' },
  { app: 'YouTube', code: 'YT', bg: '#EF4444', text: 'Beğenebileceğin yeni bir video var.', rot: '2deg' },
  { app: 'TikTok', code: 'TT', bg: '#0F172A', text: 'Senin için 12 yeni video var.', rot: '-1deg' },
];

export function OnboardingFlow({
  initialProfile,
  initialCharacterId,
  initialWorldId,
  initialOutfitId,
  initialApps,
  onComplete,
  onQuickStart,
}: OnboardingFlowProps) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [ageRange, setAgeRange] = useState('');
  const [currentDailyHours, setCurrentDailyHours] = useState(initialProfile.currentDailyHours || 6);
  const [painPoints, setPainPoints] = useState<string[]>([]);
  const [hardestTime, setHardestTime] = useState('');
  const [goals, setGoals] = useState<string[]>([]);
  const [dailyLimitMin, setDailyLimitMin] = useState(initialProfile.dailyLimitMin || 60);
  const [characterId, setCharacterId] = useState<CharacterId>(initialCharacterId);
  const [worldId, setWorldId] = useState<WorldId>(initialWorldId);
  const [outfitId, setOutfitId] = useState<OutfitId>(initialOutfitId);
  const [selectedApps] = useState<string[]>(
    initialApps.filter((a) => a.locked).map((a) => a.id)
  );

  const [hasSigned, setHasSigned] = useState(Boolean(initialProfile.signatureDataUrl));
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(
    initialProfile.signatureDataUrl
  );
  const signatureRef = useRef<string | null>(initialProfile.signatureDataUrl);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const totalSteps = 12;
  const displayName = name.trim() || 'Dostum';
  const yearsLost = calculateYearsLost(ageRange, currentDailyHours);
  const yearsSaved = Math.max(
    1,
    yearsLost - calculateYearsLost(ageRange, Math.max(0.25, dailyLimitMin / 60))
  );
  const monthlySaved = calculateMonthlySavedHours(currentDailyHours, dailyLimitMin);
  const todayFormatted = formatTurkishDate();

  const isDarkStep = step === 10 || step === 11 || (step === 9 && worldId === 'noir');
  const isDesolateStep = step === 6 || step === 7;

  useEffect(() => {
    if (step !== 10 || !canvasRef.current) return;
    const setupCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#17202E';

      const currentSig = signatureRef.current;
      if (currentSig) {
        const img = new Image();
        img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height);
        img.src = currentSig;
      }
    };

    const raf = window.requestAnimationFrame(setupCanvas);
    window.addEventListener('resize', setupCanvas);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', setupCanvas);
    };
  }, [step]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPointerPos(e, canvas);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    isDrawingRef.current = true;
    setHasSigned(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const pos = getPointerPos(e, canvasRef.current);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current || !canvasRef.current) return;
    isDrawingRef.current = false;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    signatureRef.current = dataUrl;
    setSignatureDataUrl(dataUrl);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    signatureRef.current = null;
    setHasSigned(false);
    setSignatureDataUrl(null);
  };

  const toggleMulti = (list: string[], id: string, setter: (v: string[]) => void) => {
    if (list.includes(id)) {
      setter(list.filter((i) => i !== id));
    } else {
      setter([...list, id]);
    }
  };

  const finish = () => {
    onComplete(
      {
        name: displayName,
        ageRange,
        currentDailyHours,
        dailyLimitMin,
        painPoints,
        hardestTime,
        goals,
        signatureDataUrl,
        pledgeDate: todayFormatted,
        onboardingCompleted: true,
      },
      characterId,
      worldId,
      outfitId,
      selectedApps
    );
  };

  const pageBackground = isDarkStep
    ? 'linear-gradient(180deg, #0B0F17 0%, #161D2B 100%)'
    : isDesolateStep
      ? 'linear-gradient(180deg, #BBD6E6 0%, #D9D3C3 52%, #CEC5B4 100%)'
      : 'linear-gradient(180deg, #9FD8FA 0%, #CEEBF9 55%, #E3F5FE 100%)';

  return (
    <div
      className="min-h-screen w-full relative overflow-hidden flex flex-col items-center transition-colors duration-500"
      style={{ background: pageBackground }}
    >
      {/* Decorative drifting clouds for bright sky steps */}
      {!isDarkStep && !isDesolateStep && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="animate-cloud absolute top-28 -left-10 w-44 h-16 rounded-full bg-white/55 blur-[1px]" />
          <div className="animate-cloud absolute top-1/2 -right-12 w-52 h-20 rounded-full bg-white/45 blur-[1px]" />
          <div className="animate-cloud absolute bottom-32 left-12 w-36 h-14 rounded-full bg-white/40 blur-[1px]" />
        </div>
      )}

      {/* Top Navigation & Progress Bar */}
      <header className="relative z-20 w-full max-w-xl px-5 pt-5 pb-2 flex items-center gap-3.5">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            aria-label="Geri"
            className="w-11 h-11 rounded-full bg-white text-[#17202E] shadow-sm flex items-center justify-center shrink-0 hover:scale-105 transition-transform cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-9 h-9 rounded-2xl bg-[#1C2634] text-white flex items-center justify-center shadow-sm">
              <Lock className="w-4 h-4" />
            </span>
            <span className="font-display font-extrabold text-lg text-[#17202E]">OdakKasa</span>
          </div>
        )}

        {step > 0 ? (
          <div className="flex-1 h-2.5 rounded-full bg-white/60 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#22B84A] transition-all duration-300"
              style={{ width: `${(step / (totalSteps - 1)) * 100}%` }}
            />
          </div>
        ) : (
          <div className="flex-1" />
        )}

        <button
          type="button"
          onClick={onQuickStart}
          className={`min-h-[40px] px-3 text-xs sm:text-sm font-bold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isDarkStep
              ? 'text-white/75 hover:text-white hover:bg-white/10'
              : 'text-[#17202E]/70 hover:text-[#17202E] hover:bg-white/50'
          }`}
        >
          Atla
        </button>
      </header>

      {/* Main Centered Playful Card Column */}
      <main className="relative z-20 flex-1 w-full max-w-xl px-5 py-4 pb-10 flex flex-col justify-between">
        {/* STEP 0: WELCOME HERO */}
        {step === 0 && (
          <div className="flex-1 flex flex-col items-center justify-between gap-5 py-1">
            <div className="w-full space-y-3.5">
              <WorldScene
                characterId={characterId}
                worldId={worldId}
                outfitId="crown"
                mood="excited"
                streakDays={13}
                compact
                mascotSize={138}
              />

              {/* Quick Character Selector right on Welcome */}
              <div className="p-3 rounded-[24px] bg-white/90 shadow-sm space-y-2">
                <p className="text-center text-xs font-bold text-slate-500">
                  Odak dostunu seç:{' '}
                  <span className="text-[#17202E]">{getCharacterName(characterId)}</span>
                </p>
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                  {CHARACTERS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCharacterId(c.id)}
                      className={`min-w-0 p-1 sm:p-1.5 rounded-2xl flex flex-col items-center gap-0.5 transition-all cursor-pointer border-2 overflow-hidden ${
                        characterId === c.id
                          ? 'border-[#F45D86] bg-rose-50'
                          : 'border-transparent bg-slate-50 hover:bg-slate-100'
                      }`}
                    >
                      <div className="w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center">
                        <MascotCompanion characterId={c.id} fluid animate={false} />
                      </div>
                      <span className="text-[10px] sm:text-[11px] font-bold text-[#17202E] truncate max-w-full">
                        {c.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="w-full text-center space-y-5">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#17202E] tracking-tight leading-tight">
                  Daha az kaydır.
                </h1>
                <p className="font-display text-4xl sm:text-5xl font-extrabold text-[#F45D86] tracking-tight leading-tight">
                  Daha çok yaşa.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full h-14 rounded-full btn-tactile-coral text-white font-display font-bold text-lg inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                Hadi başlayalım
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 1: NAME */}
        {step === 1 && (
          <div className="flex-1 flex flex-col justify-between gap-6 py-4">
            <div className="flex flex-col items-center text-center space-y-5">
              <MascotCompanion characterId={characterId} mood="happy" outfit={outfitId} size={130} speech="Sonunda tanışıyoruz." />
              <h1 className="font-display text-3xl font-extrabold text-[#17202E]">
                Sana nasıl sesleneyim?
              </h1>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setStep(2);
                }}
                placeholder="Adını yaz..."
                maxLength={28}
                autoFocus
                className="w-full h-16 px-6 rounded-[24px] bg-white text-center font-display text-2xl font-bold text-[#17202E] shadow-[0_8px_24px_rgba(23,32,46,0.08)] focus:outline-none focus:ring-4 focus:ring-[#22B84A]/30"
              />
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-full h-14 rounded-full btn-tactile-dark text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              Devam et
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* STEP 2: AGE */}
        {step === 2 && (
          <div className="flex-1 flex flex-col justify-between gap-6 py-2">
            <div className="flex flex-col items-center space-y-4">
              <MascotCompanion characterId={characterId} mood="happy" outfit={outfitId} size={112} speech="Hesabı sana göre yapacağım." />
              <h1 className="font-display text-3xl font-extrabold text-[#17202E] text-center">
                Kaç yaşındasın?
              </h1>

              <div className="w-full space-y-2.5 pt-1">
                {AGE_RANGES.map((item) => {
                  const selected = ageRange === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setAgeRange(item.id)}
                      className={`w-full min-h-[54px] px-5 rounded-[22px] bg-white shadow-[0_4px_14px_rgba(23,32,46,0.06)] flex items-center justify-between transition-all cursor-pointer border-2 ${
                        selected ? 'border-[#22B84A] scale-[1.01]' : 'border-transparent hover:border-slate-200'
                      }`}
                    >
                      <span className="font-bold text-[#17202E] text-base">{item.label}</span>
                      <span
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          selected ? 'border-[#22B84A] bg-[#22B84A] text-white' : 'border-slate-300'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              disabled={!ageRange}
              onClick={() => setStep(3)}
              className={`w-full h-14 rounded-full font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-opacity ${
                ageRange
                  ? 'btn-tactile-dark text-white cursor-pointer'
                  : 'bg-slate-900/20 text-slate-600/60 cursor-not-allowed'
              }`}
            >
              Devam et
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* STEP 3: PAIN POINTS */}
        {step === 3 && (
          <div className="flex-1 flex flex-col justify-between gap-6 py-2">
            <div className="flex flex-col items-center space-y-3.5">
              <MascotCompanion characterId={characterId} mood="happy" outfit={outfitId} size={112} speech="Çekinme, söyle." />
              <div className="text-center w-full">
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#17202E] leading-tight text-balance break-words">
                  {displayName}, kaydırmak senden neyi alıyor?
                </h1>
                <p className="text-sm text-[#17202E]/65 mt-1 font-medium">
                  Birden fazla seçebilirsin.
                </p>
              </div>

              <div className="w-full space-y-2.5 pt-1">
                {PAIN_POINTS.map((item) => {
                  const active = painPoints.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleMulti(painPoints, item.id, setPainPoints)}
                      className={`w-full min-h-[56px] px-5 rounded-[22px] bg-white shadow-[0_4px_14px_rgba(23,32,46,0.06)] flex items-center justify-between transition-all cursor-pointer border-2 ${
                        active ? 'border-[#22B84A]' : 'border-transparent hover:border-slate-200'
                      }`}
                    >
                      <span className="font-bold text-[#17202E] text-base">{item.label}</span>
                      <span
                        className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center ${
                          active ? 'border-[#22B84A] bg-[#22B84A] text-white' : 'border-slate-300'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              disabled={painPoints.length === 0}
              onClick={() => setStep(4)}
              className={`w-full h-14 rounded-full font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-opacity ${
                painPoints.length > 0
                  ? 'btn-tactile-dark text-white cursor-pointer'
                  : 'bg-slate-900/20 text-slate-600/60 cursor-not-allowed'
              }`}
            >
              Devam et
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* STEP 4: HARDEST TIME */}
        {step === 4 && (
          <div className="flex-1 flex flex-col justify-between gap-6 py-2">
            <div className="flex flex-col items-center space-y-4">
              <MascotCompanion characterId={characterId} mood="happy" outfit={outfitId} size={112} speech="O anı biliyorum." />
              <h1 className="font-display text-3xl font-extrabold text-[#17202E] text-center leading-tight">
                Bırakmak en çok ne zaman zor?
              </h1>

              <div className="w-full space-y-2.5 pt-1">
                {HARDEST_TIMES.map((item) => {
                  const selected = hardestTime === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setHardestTime(item.id)}
                      className={`w-full min-h-[56px] px-5 rounded-[22px] bg-white shadow-[0_4px_14px_rgba(23,32,46,0.06)] flex items-center justify-between transition-all cursor-pointer border-2 ${
                        selected ? 'border-[#22B84A]' : 'border-transparent hover:border-slate-200'
                      }`}
                    >
                      <span className="font-bold text-[#17202E] text-base">{item.label}</span>
                      <span
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          selected ? 'border-[#22B84A] bg-[#22B84A] text-white' : 'border-slate-300'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              disabled={!hardestTime}
              onClick={() => setStep(5)}
              className={`w-full h-14 rounded-full font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-opacity ${
                hardestTime
                  ? 'btn-tactile-dark text-white cursor-pointer'
                  : 'bg-slate-900/20 text-slate-600/60 cursor-not-allowed'
              }`}
            >
              Devam et
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* STEP 5: LIFE GOALS 2x3 TILE GRID */}
        {step === 5 && (
          <div className="flex-1 flex flex-col justify-between gap-6 py-2">
            <div className="flex flex-col items-center space-y-4">
              <MascotCompanion characterId={characterId} mood="excited" outfit={outfitId} size={112} speech="İşin güzel kısmı bu." />
              <div className="text-center">
                <h1 className="font-display text-3xl font-extrabold text-[#17202E] leading-tight">
                  Neye daha çok vaktin olsun isterdin?
                </h1>
                <p className="text-sm text-[#17202E]/65 mt-1 font-medium">
                  Birden fazla seçebilirsin.
                </p>
              </div>

              <div className="w-full grid grid-cols-2 gap-3 pt-1">
                {LIFE_GOALS.map((goal) => {
                  const active = goals.includes(goal.id);
                  return (
                    <button
                      key={goal.id}
                      type="button"
                      onClick={() => toggleMulti(goals, goal.id, setGoals)}
                      className={`min-w-0 h-full p-3.5 sm:p-4 rounded-[24px] bg-white shadow-[0_6px_18px_rgba(23,32,46,0.06)] flex flex-col items-center justify-center gap-2 text-center transition-all cursor-pointer border-2 ${
                        active ? 'border-[#22B84A] bg-[#F2FCF5]' : 'border-transparent hover:border-slate-200'
                      }`}
                    >
                      <TaskIllustration artId={goal.art} size={48} />
                      <span className="font-bold text-xs sm:text-sm text-[#17202E] leading-snug">
                        {goal.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              disabled={goals.length === 0}
              onClick={() => setStep(6)}
              className={`w-full h-14 rounded-full font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-opacity ${
                goals.length > 0
                  ? 'btn-tactile-dark text-white cursor-pointer'
                  : 'bg-slate-900/20 text-slate-600/60 cursor-not-allowed'
              }`}
            >
              Devam et
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* STEP 6: SHOCK STATISTIC (19 YIL) */}
        {step === 6 && (
          <div className="flex-1 flex flex-col justify-between gap-5 py-2">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/85 text-sm font-bold text-[#17202E] shadow-xs">
                <span>Günde {currentDailyHours} saat...</span>
              </div>

              <div className="flex items-baseline justify-center gap-2">
                <span className="font-display font-extrabold text-7xl sm:text-8xl text-[#E53E49] leading-none tabular-nums">
                  {yearsLost}
                </span>
                <span className="font-display font-extrabold text-3xl sm:text-4xl text-[#E53E49]">
                  yıl
                </span>
              </div>

              <div className="space-y-1.5">
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#17202E] leading-tight">
                  hayatından kaydırmaya gidiyor.
                </h1>
                <p className="text-sm font-semibold text-[#17202E]/70">
                  80 yaşına kadar böyle sürerse. Uykudaki saatler hariç.
                </p>
              </div>

              {/* Interactive daily hours adjuster */}
              <div className="w-full max-w-sm px-4 py-3 rounded-2xl bg-white/65 backdrop-blur-xs space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-[#17202E]/75">
                  <span>Günlük ekran süreni ayarla</span>
                  <span className="font-mono">{currentDailyHours} saat</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={12}
                  step={1}
                  value={currentDailyHours}
                  onChange={(e) => setCurrentDailyHours(Number(e.target.value))}
                  className="w-full fun-slider"
                />
              </div>

              <WorldScene
                characterId={characterId}
                worldId={worldId}
                outfitId={outfitId}
                mood="sad"
                desolate
                compact
                mascotSize={140}
              />
            </div>

            <button
              type="button"
              onClick={() => setStep(7)}
              className="w-full h-14 rounded-full btn-tactile-dark text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              Peki ne kaçırıyorum?
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* STEP 7: NOTIFICATION OVERLOAD */}
        {step === 7 && (
          <div className="flex-1 flex flex-col justify-between gap-5 py-2">
            <div className="flex flex-col items-center space-y-5">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#17202E] text-center leading-tight text-balance">
                Zihnin sosyal medyanın altında böyle eziliyor
              </h1>

              <div className="w-full space-y-2.5 px-2 sm:px-3">
                {NOTIFICATIONS_STACK.map((n) => (
                  <div
                    key={n.app}
                    style={{ transform: `rotate(${n.rot})` }}
                    className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl bg-white/95 shadow-[0_6px_18px_rgba(23,32,46,0.1)] flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl text-white font-display font-extrabold text-xs flex items-center justify-center shrink-0"
                        style={{ backgroundColor: n.bg }}
                      >
                        {n.code}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm text-[#17202E] truncate">{n.app}</p>
                        <p className="text-xs text-slate-600 truncate">{n.text}</p>
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0 whitespace-nowrap">şimdi</span>
                  </div>
                ))}
              </div>

              <MascotCompanion characterId={characterId} mood="sad" outfit={outfitId} size={118} />
            </div>

            <button
              type="button"
              onClick={() => setStep(8)}
              className="w-full h-14 rounded-full btn-tactile-dark text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              Buna bir son verelim
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* STEP 8: DAILY LIMIT SLIDER */}
        {step === 8 && (
          <div className="flex-1 flex flex-col justify-between gap-6 py-2">
            <div className="flex flex-col items-center text-center space-y-5">
              <div className="space-y-1.5">
                <h1 className="font-display text-3xl font-extrabold text-[#17202E] leading-tight">
                  Günde ne kadar kaydırabilirsin?
                </h1>
                <p className="text-sm text-[#17202E]/70 font-medium">
                  Kaydırma uygulamalarındaki günlük toplam süre. Bitince kilitlenirler.
                </p>
              </div>

              <MascotCompanion characterId={characterId} mood="happy" outfit={outfitId} size={126} />

              <div className="space-y-1">
                <div className="flex items-baseline justify-center gap-2">
                  <span className="font-display font-extrabold text-6xl text-[#17202E] tabular-nums">
                    {dailyLimitMin}
                  </span>
                  <span className="font-display font-bold text-xl text-[#17202E]/65">dk / gün</span>
                </div>
                <p className="text-sm font-semibold text-[#17202E]/70">
                  {dailyLimitMin <= 45
                    ? 'Süper disiplin! Zamanının büyük kısmı senin.'
                    : dailyLimitMin <= 75
                      ? 'İyi seçim. Sevdiğin şeylere yeter.'
                      : 'Rahat başlangıç. İstersen sonra kısabilirsin.'}
                </p>
              </div>

              <div className="w-full space-y-2">
                <input
                  type="range"
                  min={15}
                  max={180}
                  step={15}
                  value={dailyLimitMin}
                  onChange={(e) => setDailyLimitMin(Number(e.target.value))}
                  className="w-full fun-slider"
                />
                <div className="flex justify-between text-xs font-bold text-[#17202E]/60">
                  <span>15 dk</span>
                  <span>3 saat</span>
                </div>
              </div>

              <div className="w-full grid grid-cols-3 gap-2.5 sm:gap-3 pt-3">
                {[
                  { min: 30, label: '30 dk', badge: false },
                  { min: 60, label: '1 saat', badge: true },
                  { min: 120, label: '2 saat', badge: false },
                ].map((preset) => {
                  const active = dailyLimitMin === preset.min;
                  return (
                    <button
                      key={preset.min}
                      type="button"
                      onClick={() => setDailyLimitMin(preset.min)}
                      className={`relative h-14 rounded-2xl font-display font-bold text-base transition-all cursor-pointer ${
                        active
                          ? 'bg-[#22B84A] text-white shadow-[0_4px_0_#168A35]'
                          : 'bg-white text-[#17202E] shadow-sm hover:bg-slate-50'
                      }`}
                    >
                      {preset.badge && (
                        <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#F45D86] text-white text-[10px] font-bold whitespace-nowrap">
                          Önerilen
                        </span>
                      )}
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStep(9)}
              className="w-full h-14 rounded-full btn-tactile-dark text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              Devam et
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* STEP 9: CHARACTER, WORLD & OUTFIT PICKER */}
        {step === 9 && (
          <div className="flex-1 flex flex-col justify-between gap-5 py-2">
            <div className="space-y-4">
              <div className="text-center">
                <h1
                  className={`font-display text-3xl font-extrabold leading-tight ${
                    worldId === 'noir' ? 'text-white' : 'text-[#17202E]'
                  }`}
                >
                  {getCharacterName(characterId)} için bir dünya seç
                </h1>
                <p
                  className={`text-sm font-medium mt-1 ${
                    worldId === 'noir' ? 'text-white/70' : 'text-[#17202E]/70'
                  }`}
                >
                  Bizden hediye. Karakter, dünya ve kombin senin olur.
                </p>
              </div>

              <WorldScene
                characterId={characterId}
                worldId={worldId}
                outfitId={outfitId}
                mood="happy"
                mascotSize={148}
              />

              {/* Selector Card */}
              <div className="p-4 sm:p-5 rounded-[28px] bg-white shadow-[0_10px_30px_rgba(23,32,46,0.12)] space-y-4">
                {/* Characters */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-display font-extrabold text-[#17202E]">Karakter</span>
                    <span className="text-slate-500 font-medium">
                      {getCharacterName(characterId)}
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                    {CHARACTERS.map((c) => {
                      const active = characterId === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setCharacterId(c.id)}
                          aria-label={c.name}
                          className={`min-w-0 p-1 sm:p-1.5 rounded-2xl bg-[#F8FAFC] flex flex-col items-center justify-center gap-0.5 border-[3px] transition-all cursor-pointer overflow-hidden ${
                            active
                              ? 'border-[#F45D86] bg-[#FFF1F5]'
                              : 'border-slate-100 hover:border-slate-200'
                          }`}
                        >
                          <div className="w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center">
                            <MascotCompanion characterId={c.id} outfit={outfitId} fluid animate={false} />
                          </div>
                          <span className="text-[10px] sm:text-[11px] font-bold text-[#17202E] truncate max-w-full">
                            {c.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Worlds */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-display font-extrabold text-[#17202E]">Dünya</span>
                    <span className="text-slate-500 font-medium">
                      {WORLDS.find((w) => w.id === worldId)?.name}
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
                    {WORLDS.map((w) => {
                      const active = worldId === w.id;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => setWorldId(w.id)}
                          aria-label={w.name}
                          className={`aspect-square w-full rounded-xl sm:rounded-2xl overflow-hidden border-[3px] transition-all cursor-pointer ${
                            active
                              ? 'border-[#F45D86]'
                              : 'border-slate-100 hover:border-slate-300'
                          }`}
                          style={{
                            background: `linear-gradient(180deg, ${w.skyTop} 0%, ${w.skyBottom} 62%, ${w.islandTop} 62%, ${w.islandTop} 100%)`,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Outfits */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-display font-extrabold text-[#17202E]">Kombin</span>
                    <span className="text-slate-500 font-medium">
                      {OUTFITS.find((o) => o.id === outfitId)?.name}
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
                    {OUTFITS.map((o) => {
                      const active = outfitId === o.id;
                      return (
                        <button
                          key={o.id}
                          type="button"
                          onClick={() => setOutfitId(o.id)}
                          aria-label={o.name}
                          className={`aspect-square w-full p-0.5 sm:p-1 rounded-xl sm:rounded-2xl bg-[#F8FAFC] flex items-center justify-center overflow-hidden border-[3px] transition-all cursor-pointer ${
                            active
                              ? 'border-[#F45D86] bg-[#FFF1F5]'
                              : 'border-slate-100 hover:border-slate-200'
                          }`}
                        >
                          <MascotCompanion
                            characterId={characterId}
                            outfit={o.id}
                            fluid
                            animate={false}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStep(10)}
              className="w-full h-14 rounded-full btn-tactile-dark text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              Devam et
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* STEP 10: SIGNATURE PLEDGE */}
        {step === 10 && (
          <div className="flex-1 flex flex-col justify-between gap-6 py-4">
            <div className="space-y-5">
              <div className="text-center space-y-1">
                <h1 className="font-display text-3xl font-extrabold text-white">Sözünü imzala</h1>
                <p className="text-sm text-white/65">Aşağıya parmağınla veya fareyle imza at.</p>
              </div>

              <div className="p-6 rounded-[28px] bg-white border-[3px] border-[#4ADE80] shadow-[0_0_40px_rgba(74,222,128,0.18)] space-y-4">
                <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                  <span>SÖZÜM</span>
                  <span>{todayFormatted}</span>
                </div>

                <div className="text-center space-y-1.5">
                  <p className="font-display text-xl sm:text-2xl font-extrabold text-[#17202E] leading-snug break-words">
                    Ben, <span className="text-[#F45D86]">{displayName}</span>, zamanımı geri
                    alıyorum.
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Düşünmeden değil, bilerek kaydıracağım. Pil bitince telefonu bırakacağım.
                  </p>
                </div>

                <div className="relative rounded-2xl bg-[#FFF9EC] border-2 border-dashed border-[#EADCC0] overflow-hidden">
                  <canvas
                    ref={canvasRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerLeave={handlePointerUp}
                    className="w-full h-44 touch-none cursor-crosshair block"
                  />
                  {!hasSigned && (
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-semibold text-amber-800/40">
                      İmzanı buraya çiz
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs font-bold">
                  <span className={hasSigned ? 'text-[#22B84A]' : 'text-slate-400'}>
                    {hasSigned ? 'İmzalandı' : 'İmza bekleniyor'}
                  </span>
                  <button
                    type="button"
                    onClick={clearSignature}
                    className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    Temizle
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStep(11)}
              className="w-full h-14 rounded-full btn-tactile-coral text-white font-display font-bold text-lg inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              Ben varım!
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* STEP 11: PERSONAL PLAN SUMMARY */}
        {step === 11 && (
          <div className="flex-1 flex flex-col justify-between gap-6 py-2">
            <div className="space-y-5">
              <div className="text-center space-y-2">
                <div className="flex justify-center">
                  <MascotCompanion characterId={characterId} mood="excited" outfit={outfitId} size={112} />
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight text-balance">
                  {displayName}, kişisel planın hazır
                </h1>
                <p className="text-sm text-white/65">
                  Böyle devam edersen kaybedeceğin {yearsLost} yılın {yearsSaved} yılını geri
                  alıyorsun.
                </p>
              </div>

              <div className="p-6 rounded-[28px] bg-white shadow-xl space-y-4">
                <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                  <span>PLANIN</span>
                  <span>{todayFormatted}</span>
                </div>

                <div className="divide-y divide-slate-100">
                  <div className="py-3.5 first:pt-1 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="w-10 h-10 rounded-xl bg-rose-50 text-[#F45D86] flex items-center justify-center shrink-0">
                        <Sparkles className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-[#F45D86]">HEDEFİN</p>
                        <p className="font-display font-bold text-[#17202E]">Saatlerimi geri almak</p>
                      </div>
                    </div>
                    <span className="w-6 h-6 rounded-full bg-[#22B84A] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center shrink-0">
                        <Lock className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-orange-500">KAYDIRMA</p>
                        <p className="font-display font-bold text-[#17202E]">
                          {currentDailyHours} saat → {formatCompactMinutes(dailyLimitMin)}
                        </p>
                        <p className="text-xs text-slate-500">
                          Fazlası kilitli. Gerçek görevle süre kazanırsın.
                        </p>
                      </div>
                    </div>
                    <span className="w-6 h-6 rounded-full bg-[#22B84A] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="w-10 h-10 rounded-xl bg-sky-50 text-sky-500 flex items-center justify-center shrink-0">
                        <Flame className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-sky-500">EN ZOR ANIN</p>
                        <p className="font-display font-bold text-[#17202E]">{hardestTime}</p>
                        <p className="text-xs text-slate-500">
                          Otomatik koruma devrede olacak.
                        </p>
                      </div>
                    </div>
                    <span className="w-6 h-6 rounded-full bg-[#22B84A] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="py-3.5 last:pb-1 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="w-10 h-10 rounded-xl bg-emerald-50 text-[#22B84A] flex items-center justify-center shrink-0">
                        <Check className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-[#22B84A]">GERİ ALDIĞIN</p>
                        <p className="font-display font-bold text-[#17202E]">
                          Ayda {monthlySaved} saat
                        </p>
                        <p className="text-xs text-slate-500">Telefona değil, kendine.</p>
                      </div>
                    </div>
                    <span className="w-6 h-6 rounded-full bg-[#22B84A] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={finish}
              className="w-full h-14 rounded-full btn-tactile-green text-white font-display font-bold text-lg inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              Planımı başlat
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
