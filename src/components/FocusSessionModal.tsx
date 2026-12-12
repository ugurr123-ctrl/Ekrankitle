import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Plus, RotateCcw, X, Zap } from 'lucide-react';
import { CharacterId, EarnRatio, FocusTask, OutfitId } from '../types/app';
import { formatDurationClock, getEarnMultiplier } from '../data/defaults';
import { MascotCompanion } from './MascotCompanion';
import { TaskIllustration } from './TaskIllustration';

interface FocusSessionModalProps {
  task: FocusTask | null;
  characterId: CharacterId;
  outfitId: OutfitId;
  earnRatio: EarnRatio;
  onClose: () => void;
  onComplete: (task: FocusTask, earnedMinutes: number) => void;
}

const DURATION_PRESETS = [5, 10, 15, 20, 25, 30, 45];
const REP_PRESETS = [10, 15, 20, 30];

export function FocusSessionModal({
  task,
  characterId,
  outfitId,
  earnRatio,
  onClose,
  onComplete,
}: FocusSessionModalProps) {
  const [targetMin, setTargetMin] = useState(15);
  const [targetReps, setTargetReps] = useState(15);
  const [currentReps, setCurrentReps] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const startedAt = useRef<number | null>(null);
  const elapsedRef = useRef(0);
  const [completedMinutes, setCompletedMinutes] = useState<number | null>(null);

  useEffect(() => {
    if (!task) return;
    setTargetMin(task.defaultDurationMin || 15);
    setTargetReps(task.defaultReps || 15);
    setCurrentReps(0);
    setElapsedSeconds(0);
    elapsedRef.current=0; startedAt.current=null;
    setIsRunning(false);
    setCompletedMinutes(null);
  }, [task]);

  useEffect(() => {
    if (!task) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [task, onClose]);

  const multiplier = getEarnMultiplier(earnRatio);
  const totalTargetSeconds = targetMin * 60;
  const remainingSeconds = Math.max(0, totalTargetSeconds - elapsedSeconds);

  useEffect(() => {
    if (!task || task.mode !== 'timer' || !isRunning || completedMinutes !== null) return;
    const tick = () => {
      if(startedAt.current===null)return;
      const next=Math.min(totalTargetSeconds,Math.max(elapsedRef.current,Math.floor((Date.now()-startedAt.current)/1000)));
      if(next!==elapsedRef.current){ elapsedRef.current=next;setElapsedSeconds(next); }
      if(next===totalTargetSeconds){
        startedAt.current=null;setIsRunning(false);
        setCompletedMinutes(Math.max(1,Math.floor(targetMin*multiplier)));
      }
    };
    const interval=window.setInterval(tick,250);
    document.addEventListener('visibilitychange',tick);
    return ()=>{window.clearInterval(interval);document.removeEventListener('visibilitychange',tick)};
  }, [task,isRunning,totalTargetSeconds,targetMin,multiplier,completedMinutes]);

  function toggleTimer(){
    if(startedAt.current!==null){
      const exact=Math.floor((Date.now()-startedAt.current)/1000);
      elapsedRef.current=Math.min(totalTargetSeconds,Math.max(elapsedRef.current,exact));
      setElapsedSeconds(elapsedRef.current);
      if(elapsedRef.current===totalTargetSeconds)setCompletedMinutes(Math.max(1,Math.floor(targetMin*multiplier)));
      startedAt.current=null;setIsRunning(false);
    }else{
      startedAt.current=Date.now()-elapsedRef.current*1000;setIsRunning(true);
    }
  }

  if (!task) return null;

  const isRepMode = task.mode === 'reps';
  const progress = isRepMode
    ? Math.min(1, currentReps / Math.max(1, targetReps))
    : Math.min(1, elapsedSeconds / Math.max(1, totalTargetSeconds));

  const projectedReward = isRepMode
    ? Math.max(1, Math.round(targetReps * multiplier))
    : Math.max(1, Math.round(targetMin * multiplier));

  const handleAddReps = (amount: number) => {
    const next = Math.min(targetReps, currentReps + amount);
    setCurrentReps(next);
    if (next >= targetReps) {
      setCompletedMinutes(Math.max(1, Math.round(next * multiplier)));
    }
  };

  const handleFinishEarly = () => {
    if (isRepMode) {
      if (currentReps <= 0) return;
      setCompletedMinutes(Math.max(1, Math.round(currentReps * multiplier)));
    } else {
      if (elapsedSeconds < 60) return;
      const doneMin = Math.floor(elapsedSeconds / 60);
      startedAt.current=null; setIsRunning(false);
      setCompletedMinutes(Math.max(1, Math.floor(doneMin * multiplier)));
    }
  };

  const ringRadius = 78;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progress);

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="focus-session-title"
    >
      <div className="w-full max-w-md max-h-[92dvh] rounded-[32px] bg-white shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-[#F6F8FC] border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="shrink-0">
              <TaskIllustration artId={task.artId} size={38} />
            </div>
            <div className="min-w-0 flex-1">
              <h2
                id="focus-session-title"
                className="font-display font-extrabold text-lg text-[#17202E] truncate"
              >
                {task.title}
              </h2>
              <p className="text-xs font-bold text-[#22B84A] truncate">
                +{projectedReward} dk pil kazanımı
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="w-10 h-10 rounded-full bg-white text-slate-500 hover:text-slate-800 shadow-xs flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5 sm:space-y-6 overflow-y-auto">
          {completedMinutes !== null ? (
            <div className="py-3 text-center space-y-4">
              <div className="flex justify-center">
                <MascotCompanion
                  characterId={characterId}
                  mood="excited"
                  outfit={outfitId}
                  size={132}
                  speech={`Harika! +${completedMinutes} dk!`}
                />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-2xl font-extrabold text-[#17202E]">
                  Pil şarj oldu!
                </h3>
                <p className="text-sm text-slate-500">
                  Tamamladığın görev için{' '}
                  <strong className="text-[#22B84A]">+{completedMinutes} dakika</strong> hazır.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onComplete(task, completedMinutes);
                  onClose();
                }}
                className="w-full h-14 rounded-2xl btn-tactile-green text-white font-display font-extrabold text-lg cursor-pointer"
              >
                Piline ekle (+{completedMinutes} dk)
              </button>
            </div>
          ) : (
            <>
              {!isRunning && elapsedSeconds === 0 && currentReps === 0 && (
                <div className="space-y-2 text-center">
                  <span className="text-xs font-bold text-slate-400">
                    {isRepMode ? 'Hedef tekrar seç' : 'Süre seç'}
                  </span>
                  <div className="flex flex-wrap justify-center gap-2">
                    {(isRepMode ? REP_PRESETS : DURATION_PRESETS).map((val) => {
                      const active = isRepMode ? targetReps === val : targetMin === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => (isRepMode ? setTargetReps(val) : setTargetMin(val))}
                          className={`h-10 px-3.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#22B84A] text-white shadow-[0_3px_0_#168A35]'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {isRepMode ? `${val}x` : `${val} dk`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Chunky Colorful Ring */}
              <div className="flex justify-center">
                <div className="relative w-48 h-48 flex items-center justify-center">
                  <svg width="192" height="192" viewBox="0 0 192 192">
                    <circle
                      cx="96"
                      cy="96"
                      r={ringRadius}
                      fill="none"
                      stroke="#EEF2F6"
                      strokeWidth="12"
                    />
                    <circle
                      cx="96"
                      cy="96"
                      r={ringRadius}
                      fill="none"
                      stroke="#22B84A"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      transform="rotate(-90 96 96)"
                      style={{ transition: 'stroke-dashoffset 220ms ease' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    {isRepMode ? (
                      <>
                        <span className="font-display font-extrabold text-4xl text-[#17202E] tabular-nums">
                          {currentReps}/{targetReps}
                        </span>
                        <span className="text-xs font-bold text-slate-400 mt-1">Tekrar</span>
                      </>
                    ) : (
                      <>
                        <span className="font-mono font-bold text-2xl text-[#17202E] tabular-nums">
                          {formatDurationClock(remainingSeconds)}
                        </span>
                        <span className="text-xs font-bold text-[#22B84A] mt-1">
                          {isRunning ? 'Şarj ediliyor...' : 'Başlamaya hazır'}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {isRepMode ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => handleAddReps(1)}
                      className="h-14 px-3 rounded-2xl btn-tactile-green text-white font-display font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                      +1 Tekrar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddReps(5)}
                      className="h-14 px-3 rounded-2xl btn-tactile-coral text-white font-display font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Zap className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                      +5 Tekrar
                    </button>
                  </div>
                  {currentReps > 0 && (
                    <button
                      type="button"
                      onClick={handleFinishEarly}
                      className="w-full h-11 rounded-xl bg-slate-100 text-xs font-bold text-slate-600 hover:bg-slate-200 cursor-pointer"
                    >
                      Şimdi bitir (+{Math.max(1, Math.round(currentReps * multiplier))} dk al)
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={toggleTimer}
                      className="flex-1 h-14 rounded-2xl btn-tactile-green text-white font-display font-extrabold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-white" />}
                      {isRunning ? 'Duraklat' : elapsedSeconds > 0 ? 'Devam et' : 'Şarjı başlat'}
                    </button>

                    {elapsedSeconds > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsRunning(false);
                          setElapsedSeconds(0);
                          elapsedRef.current=0; startedAt.current=null;
                        }}
                        aria-label="Sıfırla"
                        className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200 cursor-pointer"
                      >
                        <RotateCcw className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {elapsedSeconds >= 60 && (
                      <button
                        type="button"
                        onClick={handleFinishEarly}
                        className="text-xs font-bold text-[#22B84A] hover:underline cursor-pointer"
                      >
                        Erken tamamla
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
