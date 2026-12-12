import React, { useState } from 'react';
import { Check, Lock, Palette, Play, Plus, Unlock, X, Zap } from 'lucide-react';
import { AppState, FocusTask, LockedApp, TaskCategory } from '../types/app';
import { WorldScene } from './WorldScene';
import { BatteryGauge, TaskIllustration } from './TaskIllustration';
import { dailyBreakBudget } from '../data/vault';
import { formatDurationClock, getEarnMultiplier } from '../data/defaults';

interface VaultDashboardProps {
  state: AppState;
  now: number;
  isUnlocked: boolean;
  activeApp: LockedApp | null;
  onStartTask: (task: FocusTask) => void;
  onOpenAppShield: (app: LockedApp) => void;
  onLockAllNow: () => void;
  onGoToTasks: () => void;
  onGoToRules: () => void;
  onAddQuickTask: (title: string, durationMin: number, category: TaskCategory) => void;
}

export function VaultDashboard({
  state,
  now,
  isUnlocked,
  activeApp,
  onStartTask,
  onOpenAppShield,
  onLockAllNow,
  onGoToTasks,
  onGoToRules,
  onAddQuickTask,
}: VaultDashboardProps) {
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskMin, setNewTaskMin] = useState(15);

  const todayTasks = state.tasks.filter((t) => t.inTodayPlan);
  const completedCount = todayTasks.filter((t) => t.completedToday).length;
  const lockedApps = state.lockedApps.filter((a) => a.locked);
  const multiplier = getEarnMultiplier(state.rules.earnRatio);
  const budget = dailyBreakBudget(state, now);
  const remaining = Math.max(0, Math.ceil(((state.unlockedUntil ?? now) - now)/1000));
  const isEmpty = state.balanceSeconds <= 0;

  const mascotMood = isEmpty ? 'sad' : isUnlocked ? 'excited' : 'happy';

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    onAddQuickTask(trimmed, newTaskMin, 'is');
    setNewTaskTitle('');
    setNewTaskMin(15);
    setShowQuickAdd(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: World Hero + Floating Battery Card (Reference signature!) */}
      <div className="lg:col-span-6 space-y-0">
        <WorldScene
          characterId={state.characterId}
          worldId={state.worldId}
          outfitId={state.outfitId}
          mood={mascotMood}
          streakDays={state.streakDays}
          mascotSize={148}
          topRightAction={
            <button
              type="button"
              onClick={onGoToRules}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm text-xs font-bold text-[#17202E] shadow-sm hover:scale-105 transition-transform cursor-pointer whitespace-nowrap max-w-full"
            >
              <Palette className="w-3.5 h-3.5 text-[#F45D86] shrink-0" />
              <span className="truncate">Karakter &amp; Dünya</span>
            </button>
          }
        />

        {/* Overlapping Chunky White Battery Card */}
        <section className="relative z-20 -mt-6 mx-1.5 sm:mx-3 p-4 sm:p-6 rounded-[28px] bg-white shadow-[0_14px_34px_rgba(23,32,46,0.09)] border border-slate-100 space-y-5">
          <div className="flex items-center gap-3.5 sm:gap-4">
            <div className="shrink-0">
              <BatteryGauge
                balanceSeconds={state.balanceSeconds}
                dailyLimitMin={state.profile.dailyLimitMin}
              />
            </div>

            <div className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-slate-400 truncate">
                {isUnlocked
                  ? `${activeApp?.name || 'Uygulama'} molası · ${formatDurationClock(remaining)}`
                  : 'Pilinde'}
              </span>
              <p
                className={`font-display font-extrabold text-[26px] sm:text-4xl tracking-tight tabular-nums leading-tight whitespace-nowrap ${
                  isEmpty ? 'text-[#E53E49]' : 'text-[#17202E]'
                }`}
              >
                {formatDurationClock(state.balanceSeconds)}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {state.rules.nightLockEnabled
                  ? `Gece kilidi: ${state.rules.nightLockStart} – ${state.rules.nightLockEnd}`
                  : `Günlük mola sınırı: ${state.profile.dailyLimitMin} dk`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-1.5 rounded-2xl bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-600" aria-label="Bugünkü mola bütçesi">
            <span>Bugün: {formatDurationClock(budget.used)} / {formatDurationClock(budget.limit)}</span>
            <span>Yeni molaya: {formatDurationClock(budget.available)}</span>
            {budget.reserved > 0 && <span className="w-full text-slate-500">Devam eden molaya ayrılan: {formatDurationClock(budget.reserved)}</span>}
          </div>

          {/* Primary Chunky Green "Pil kazan" + Circular Unlock/Lock Button */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onGoToTasks}
              className="flex-1 h-14 rounded-2xl btn-tactile-green text-white font-display font-extrabold text-lg inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Zap className="w-5 h-5 fill-yellow-300 text-yellow-300" />
              Pil kazan
            </button>

            {isUnlocked ? (
              <button
                type="button"
                onClick={onLockAllNow}
                aria-label="Hemen kilitle"
                title="Hemen kilitle"
                className="w-14 h-14 rounded-full bg-[#1C2634] text-white shadow-[0_4px_0_#0F1620] flex items-center justify-center shrink-0 hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
              >
                <Lock className="w-6 h-6" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const first = lockedApps[0];
                  if (first) onOpenAppShield(first);
                  else onGoToRules();
                }}
                aria-label={lockedApps.length ? 'Mola planla' : 'Mola uygulaması seç'}
                title="Mola planı"
                className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                  isEmpty
                    ? 'bg-[#B98693] text-white shadow-[0_4px_0_#926470]'
                    : 'btn-tactile-coral text-white'
                }`}
              >
                <Unlock className="w-6 h-6" />
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Right Column: Bugün Görevleri + Kilitli Uygulamalar */}
      <div className="lg:col-span-6 space-y-6">
        {/* Bugün Section */}
        <section className="space-y-3.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-display text-2xl font-extrabold text-[#17202E]">Bugün</h2>
            <div className="flex items-center gap-2">
              <span className="w-7 h-2 rounded-full bg-slate-200 overflow-hidden">
                <span
                  className="block h-full bg-[#22B84A] rounded-full transition-all duration-300"
                  style={{
                    width: `${
                      todayTasks.length > 0 ? (completedCount / todayTasks.length) * 100 : 0
                    }%`,
                  }}
                />
              </span>
              <span className="text-xs font-mono font-bold text-slate-500 tabular-nums">
                {completedCount}/{todayTasks.length}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {todayTasks.length === 0 && !showQuickAdd && (
              <div className="p-4 rounded-[22px] bg-white border border-slate-100 text-center text-xs font-semibold text-slate-400">
                Bugün için görev seçilmedi. Aşağıdan yeni görev ekle veya Şarj et sekmesinden seç.
              </div>
            )}
            {todayTasks.map((task) => {
              const reward = Math.max(
                1,
                Math.floor(
                  (task.mode === 'reps' ? task.defaultReps || 15 : task.defaultDurationMin) *
                    multiplier
                )
              );
              return (
                <div
                  key={task.id}
                  className="p-4 rounded-[24px] bg-white shadow-[0_6px_20px_rgba(23,32,46,0.06)] border border-slate-100 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-12 h-12 rounded-2xl bg-[#F6F8FC] flex items-center justify-center shrink-0">
                      <TaskIllustration artId={task.artId} size={42} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`font-display font-bold text-base truncate ${
                          task.completedToday ? 'line-through text-slate-400' : 'text-[#17202E]'
                        }`}
                      >
                        {task.title}{' '}
                        {task.mode === 'reps'
                          ? `${task.defaultReps || 15}x`
                          : `${task.defaultDurationMin} dk`}
                      </p>
                      <p className="text-xs text-slate-500 font-medium truncate">
                        Herhangi bir saat ·{' '}
                        <span className="text-[#22B84A] font-bold">+{reward} dk</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartTask(task)}
                    aria-label={`${task.title} görevini başlat`}
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer ${
                      task.completedToday
                        ? 'bg-[#22B84A] text-white shadow-[0_3px_0_#168A35]'
                        : 'bg-[#1C2634] text-white shadow-[0_3px_0_#0F1620]'
                    }`}
                  >
                    {task.completedToday ? (
                      <Check className="w-5 h-5 stroke-[3]" />
                    ) : (
                      <Play className="w-5 h-5 fill-white" />
                    )}
                  </button>
                </div>
              );
            })}

            {showQuickAdd ? (
              <form
                onSubmit={handleQuickAdd}
                className="p-4 rounded-[24px] bg-white shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Görev yaz (örn. 20 sayfa oku)"
                  maxLength={40}
                  autoFocus
                  className="min-w-0 flex-1 h-11 px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#22B84A]"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={newTaskMin}
                    onChange={(e) => setNewTaskMin(Number(e.target.value))}
                    aria-label="Süre"
                    className="h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold flex-1 sm:flex-none"
                  >
                    {[10, 15, 20, 30, 45].map((m) => (
                      <option key={m} value={m}>
                        {m} dk
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="h-11 px-4 rounded-xl bg-[#22B84A] text-white font-bold text-sm cursor-pointer whitespace-nowrap"
                  >
                    Ekle
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowQuickAdd(false)}
                    aria-label="Vazgeç"
                    className="w-11 h-11 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowQuickAdd(true)}
                className="w-full h-14 rounded-[22px] border-2 border-dashed border-slate-300 text-slate-500 hover:border-slate-400 hover:text-slate-700 font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Görev ekle
              </button>
            )}
          </div>
        </section>

        {/* Locked Apps Interactive Strip */}
        <section className="p-4 sm:p-5 rounded-[28px] bg-white shadow-[0_6px_20px_rgba(23,32,46,0.06)] border border-slate-100 space-y-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-display text-lg font-extrabold text-[#17202E]">
                Mola planındaki uygulamalar
              </h2>
              <p className="text-xs text-slate-500">
                Bir uygulama seçerek mola süresi ayır
              </p>
            </div>
            <span className="text-xs font-bold text-[#F45D86] tabular-nums whitespace-nowrap shrink-0 pt-0.5">
              {lockedApps.length} seçili
            </span>
          </div>

          {lockedApps.length === 0 ? (
            <div className="p-4 rounded-2xl bg-[#F8FAFC] text-center space-y-2">
              <p className="text-xs font-semibold text-slate-500">
                Mola planında henüz uygulama yok.
              </p>
              <button
                type="button"
                onClick={onGoToRules}
                className="h-9 px-4 rounded-xl bg-[#1C2634] text-white text-xs font-bold cursor-pointer"
              >
                Uygulama seç
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {lockedApps.map((app) => {
                const isOpenNow = isUnlocked && activeApp?.id === app.id;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => onOpenAppShield(app)}
                    className={`min-w-0 p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      isOpenNow
                        ? 'bg-emerald-50 border-[#22B84A]'
                        : 'bg-[#F8FAFC] border-slate-100 hover:border-[#F45D86]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="w-9 h-9 rounded-xl text-white font-display font-extrabold text-xs flex items-center justify-center shrink-0"
                        style={{ backgroundColor: app.brandColor }}
                      >
                        {app.shortCode}
                      </span>
                      {isOpenNow ? (
                        <Unlock className="w-4 h-4 text-[#22B84A] shrink-0" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                    </div>
                    <p className="mt-2 font-bold text-xs text-[#17202E] truncate">{app.name}</p>
                    <p className="text-[11px] font-semibold text-slate-400 truncate">
                      {isOpenNow ? 'Molada' : 'Mola kapalı'}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
