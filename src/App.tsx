import { useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Lock, Zap } from 'lucide-react';
import {
  AppState,
  CharacterId,
  FocusTask,
  LockedApp,
  NavTab,
  OutfitId,
  TaskArtId,
  TaskCategory,
  TaskMode,
  UserProfile,
  VaultRules,
  WorldId,
} from './types/app';
import {
  STORAGE_KEY,
  formatDurationClock,
  getCharacterName,
  loadPersistedState,
} from './data/defaults';
import { beginBreak, breakOptions, dateKey, settleBreak } from './data/vault';
import { OnboardingFlow } from './components/OnboardingFlow';
import { VaultDashboard } from './components/VaultDashboard';
import { TasksLibrary } from './components/TasksLibrary';
import { earnPuzzleReward } from './data/puzzle';
import { ProgressAnalytics } from './components/ProgressAnalytics';
import { RulesSettings } from './components/RulesSettings';
import { FocusSessionModal } from './components/FocusSessionModal';
import { AppLockShieldModal } from './components/AppLockShieldModal';
import { MascotCompanion } from './components/MascotCompanion';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadPersistedState());
  const [activeTab, setActiveTab] = useState<NavTab>('vault');
  const [activeFocusTask, setActiveFocusTask] = useState<FocusTask | null>(null);
  const [shieldApp, setShieldApp] = useState<LockedApp | null>(null);
  const [now, setNow] = useState(Date.now);
  const credited = useRef(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const isUnlocked = state.unlockedUntil !== null && state.unlockedUntil > now;
  useEffect(() => {
    const sync = () => {
      const stamp=Date.now();
      setNow(stamp);
      setState(prev=>settleBreak(prev,stamp));
    };
    const id=window.setInterval(sync,state.unlockedUntil===null?30000:1000);
    window.addEventListener('focus',sync);
    document.addEventListener('visibilitychange',sync);
    sync();
    return ()=>{window.clearInterval(id);window.removeEventListener('focus',sync);document.removeEventListener('visibilitychange',sync);};
  },[state.unlockedUntil]);

  const activeUnlockedApp = useMemo(() => {
    if (!state.activeUnlockedAppId) return null;
    return state.lockedApps.find((a) => a.id === state.activeUnlockedAppId) ?? null;
  }, [state.activeUnlockedAppId, state.lockedApps]);

  const handleCompleteOnboarding = (
    profile: UserProfile,
    characterId: CharacterId,
    worldId: WorldId,
    outfitId: OutfitId,
    selectedAppIds: string[]
  ) => {
    setState((prev) => ({
      ...prev,
      profile,
      characterId,
      worldId,
      outfitId,
      tasks: prev.tasks.map(t=>{
        const preferred = profile.goals[0]==='focus'?'ders':profile.goals[0]==='calm'?'zihin':'okuma';
        const starter = prev.tasks.find(x=>x.category===preferred);
        return starter?.id===t.id ? {...t,inTodayPlan:true} : t;
      }),
      lockedApps: prev.lockedApps.map((app) => ({
        ...app,
        locked: selectedAppIds.includes(app.id),
      })),
    }));
    setToastMessage(`Planın hazır! ${getCharacterName(characterId)} ile başlıyoruz.`);
  };

  const handleQuickStart = () => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        name: prev.profile.name || 'Dostum',
        onboardingCompleted: true,
      },
    }));
  };

  const startTask = (task: FocusTask) => {
    if(task.completedToday){setToastMessage('Bu görev bugün tamamlandı. Başka bir görev seç.');return;}
    credited.current=false;
    setActiveFocusTask(task);
  };
  const handleCompleteTask = (task: FocusTask, earnedMinutes: number) => {
    if(credited.current || !Number.isInteger(earnedMinutes) || earnedMinutes<1)return;
    credited.current=true;
    const date=new Date();
    const todayIdx=date.getDay();
    const nowTime = new Date().toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setState((previous) => {
      const prev=settleBreak(previous,date.getTime());
      const actual=prev.tasks.find(t=>t.id===task.id);
      if(!actual||actual.completedToday)return prev;
      const day=dateKey(date);
      const yesterday=new Date(date);yesterday.setDate(yesterday.getDate()-1);
      const streak=prev.lastEarnDate===day?prev.streakDays:prev.lastEarnDate===dateKey(yesterday)?prev.streakDays+1:1;
      return {
      ...prev,
      lastEarnDate:day, streakDays:streak, bestStreakDays:Math.max(streak,prev.bestStreakDays),
      balanceSeconds: prev.balanceSeconds + earnedMinutes * 60,
      completedTasksTotal: prev.completedTasksTotal + 1,
      tasks: prev.tasks.map((t) => (t.id === task.id ? { ...t, completedToday: true } : t)),
      weeklyStats: prev.weeklyStats.map((day, idx) =>
        idx === todayIdx
          ? { ...day, earnedMin: day.earnedMin + earnedMinutes, streakMet: true }
          : day
      ),
      logs: [
        {
          id: `log-${Date.now()}`,
          type: 'earn' as const,
          label: task.title,
          minutes: earnedMinutes,
          timestamp: `Bugün · ${nowTime}`,
          dayIndex: todayIdx,
        },
        ...prev.logs,
      ].slice(0, 40),
    };});
    setToastMessage(`+${earnedMinutes} dk piline eklendi!`);
  };

  const handleUnlockForMinutes = (app: LockedApp, minutes: number) => {
    const stamp=Date.now();
    const options=breakOptions(settleBreak(state,stamp),stamp,app.id);
    if(minutes>options.maxMinutes){setToastMessage(options.message??'Bu süre artık uygun değil.');return;}
    setNow(stamp);
    setState(prev=>beginBreak(prev,stamp,app.id,minutes));
    setToastMessage(`${app.name} için ${minutes} dk mola başladı.`);
  };
  const handleLockAllNow = () => {
    setState(prev=>settleBreak(prev,Date.now(),true));
    setToastMessage('Mola bitti. Kullanmadığın süre piline döndü.');
  };
  const shieldOptions = shieldApp ? breakOptions(settleBreak(state,now),now,shieldApp.id) : {maxMinutes:0,message:null};

  const handleAddQuickTask = (title: string, durationMin: number, category: TaskCategory) => {
    const nextTask: FocusTask = {
      id: `custom-${Date.now()}`,
      title,
      category,
      artId: 'homework',
      mode: 'timer',
      defaultDurationMin: durationMin,
      favorite: false,
      inTodayPlan: true,
      completedToday: false,
      custom: true,
    };
    setState((prev) => ({ ...prev, tasks: [nextTask, ...prev.tasks] }));
    setToastMessage(`"${title}" bugüne eklendi.`);
  };

  const handleCreateTask = (payload: {
    title: string;
    category: TaskCategory;
    artId: TaskArtId;
    mode: TaskMode;
    durationMin: number;
  }) => {
    const nextTask: FocusTask = {
      id: `custom-${Date.now()}`,
      title: payload.title,
      category: payload.category,
      artId: payload.artId,
      mode: payload.mode,
      defaultDurationMin: payload.durationMin,
      defaultReps: payload.mode === 'reps' ? payload.durationMin : undefined,
      favorite: false,
      inTodayPlan: true,
      completedToday: false,
      custom: true,
    };
    setState((prev) => ({ ...prev, tasks: [nextTask, ...prev.tasks] }));
    setToastMessage(`"${payload.title}" oluşturuldu.`);
  };

  const handleAddCustomApp = (name: string, category: string) => {
    const colors = ['#2563EB', '#16A34A', '#9333EA', '#EA580C', '#0F172A'];
    const shortCode = name
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const nextApp: LockedApp = {
      id: `app-${Date.now()}`,
      name,
      category,
      locked: true,
      brandColor: colors[state.lockedApps.length % colors.length],
      shortCode: shortCode || 'AP',
      dailySpentMin: 0,
      notificationsBlocked: 0,
    };
    setState((prev) => ({ ...prev, lockedApps: [nextApp, ...prev.lockedApps] }));
    setToastMessage(`${name} kilit listesine eklendi.`);
  };

  const openShield = (app: LockedApp) => { setNow(Date.now()); setShieldApp(app); };
  const companionName = getCharacterName(state.characterId);

  if (!state.profile.onboardingCompleted) {
    return (
      <OnboardingFlow
        initialProfile={state.profile}
        initialCharacterId={state.characterId}
        initialWorldId={state.worldId}
        initialOutfitId={state.outfitId}
        initialApps={state.lockedApps}
        onComplete={handleCompleteOnboarding}
        onQuickStart={handleQuickStart}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-[#17202E] flex flex-col">
      {/* Desktop Top Navigation Bar (clean 3-zone contract) */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('vault')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MascotCompanion
              characterId={state.characterId}
              outfit={state.outfitId}
              size={34}
              animate={false}
            />
            <span className="font-display font-extrabold text-xl tracking-tight text-[#17202E]">
              OdakKasa
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-2" aria-label="Ana sekmeler">
            {(
              [
                { id: 'vault', label: companionName },
                { id: 'tasks', label: 'Şarj et' },
                { id: 'progress', label: 'İlerleme' },
                { id: 'rules', label: 'Kurallar' },
              ] as { id: NavTab; label: string }[]
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`h-10 px-4 rounded-full text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#FFEAF0] text-[#F45D86]'
                      : 'text-slate-500 hover:text-[#17202E] hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setActiveTab('tasks')}
            className="h-10 px-4 rounded-full btn-tactile-green text-white font-display font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Zap className="w-4 h-4 fill-yellow-300 text-yellow-300" />
            {formatDurationClock(state.balanceSeconds)}
          </button>
        </div>
      </header>

      <p className="bg-violet-50 px-4 py-2 text-center text-xs font-semibold text-violet-900">Web önizlemesi · Telefonundaki diğer uygulamaları kilitlemez.</p>

      {/* Active Live Unlock Banner */}
      {isUnlocked && (
        <div className="bg-[#1C2634] text-white px-4 py-2.5">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-4 text-xs sm:text-sm">
            <span className="font-semibold truncate">
              {activeUnlockedApp?.name || 'Uygulama'} · Kalan mola:{' '}
              <strong className="font-mono text-[#4ADE80] tabular-nums">
                {formatDurationClock(Math.max(0,Math.ceil(((state.unlockedUntil??now)-now)/1000)))}
              </strong>
            </span>
            <button
              type="button"
              onClick={handleLockAllNow}
              className="h-8 px-3.5 rounded-full bg-[#F45D86] text-white font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              Kilitle
            </button>
          </div>
        </div>
      )}

      {/* Main Content Workspace */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-28 md:pb-12">
        {activeTab === 'vault' && (
          <VaultDashboard
            state={state}
            now={now}
            isUnlocked={isUnlocked}
            activeApp={activeUnlockedApp}
            onStartTask={startTask}
            onOpenAppShield={openShield}
            onLockAllNow={handleLockAllNow}
            onGoToTasks={() => setActiveTab('tasks')}
            onGoToRules={() => setActiveTab('rules')}
            onAddQuickTask={handleAddQuickTask}
          />
        )}

        {activeTab === 'tasks' && (
          <TasksLibrary
            tasks={state.tasks}
            puzzleDay={dateKey(new Date(now))}
            lastPuzzleDate={state.lastPuzzleDate}
            onPuzzleComplete={(day, answers) => {
              const stamp = Date.now();
              setNow(stamp);
              setState(previous => earnPuzzleReward(previous, stamp, day, answers));
            }}
            balanceSeconds={state.balanceSeconds}
            earnRatio={state.rules.earnRatio}
            onStartTask={startTask}
            onToggleFavorite={(id) =>
              setState((prev) => ({
                ...prev,
                tasks: prev.tasks.map((t) => (t.id === id ? { ...t, favorite: !t.favorite } : t)),
              }))
            }
            onToggleTodayPlan={(id) =>
              setState((prev) => ({
                ...prev,
                tasks: prev.tasks.map((t) =>
                  t.id === id ? { ...t, inTodayPlan: !t.inTodayPlan } : t
                ),
              }))
            }
            onCreateTask={handleCreateTask}
            onDeleteCustomTask={(id) =>
              setState((prev) => ({
                ...prev,
                tasks: prev.tasks.filter((t) => t.id !== id),
              }))
            }
          />
        )}

        {activeTab === 'progress' && <ProgressAnalytics state={state} now={now} />}

        {activeTab === 'rules' && (
          <RulesSettings
            state={state}
            onToggleAppLock={(appId) =>
              setState((prev) => {
                const nextApps = prev.lockedApps.map((a) =>
                  a.id === appId ? { ...a, locked: !a.locked } : a
                );
                const toggled = nextApps.find((a) => a.id === appId);
                const shouldClearActive =
                  toggled && !toggled.locked && prev.activeUnlockedAppId === appId;
                const next={...prev,lockedApps:nextApps};
                return shouldClearActive?settleBreak(next,Date.now(),true):next;
              })
            }
            onAddCustomApp={handleAddCustomApp}
            onTestAppShield={openShield}
            onUpdateDailyLimit={(limitMin) =>
              setState((prev) => {
                if(prev.rules.strictMode)return prev;
                const updated={...prev,profile:{...prev.profile,dailyLimitMin:limitMin}};
                if((prev.unlockedUntil??0)>Date.now()&&limitMin<prev.profile.dailyLimitMin)return settleBreak(updated,Date.now(),true);
                return updated;
              })
            }
            onUpdateRules={(patch: Partial<VaultRules>) =>
              setState((prev) => {
                const updated={...prev,rules:{...prev.rules,...patch}};
                const windowChanged=patch.nightLockEnabled!==undefined||patch.nightLockStart!==undefined||patch.nightLockEnd!==undefined;
                return windowChanged?settleBreak(updated,Date.now(),true):updated;
              })
            }
            onChangeCharacter={(characterId) => setState((prev) => ({ ...prev, characterId }))}
            onChangeWorld={(worldId) => setState((prev) => ({ ...prev, worldId }))}
            onChangeOutfit={(outfitId) => setState((prev) => ({ ...prev, outfitId }))}
            onReplayOnboarding={() =>
              setState((prev) => ({
                ...prev,
                profile: { ...prev.profile, onboardingCompleted: false },
              }))
            }
          />
        )}
      </main>

      {/* Mobile Floating Pill Dock matching reference bottom bar */}
      <div className="md:hidden fixed bottom-3 inset-x-4 z-40 pointer-events-none flex justify-center">
        <nav
          className="pointer-events-auto w-full max-w-md bg-white/95 backdrop-blur-md rounded-full shadow-[0_12px_30px_rgba(23,32,46,0.14)] border border-slate-100 p-1.5 grid grid-cols-4 items-center"
          aria-label="Alt menü"
        >
          <button
            type="button"
            onClick={() => setActiveTab('vault')}
            className={`min-h-[48px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              activeTab === 'vault' ? 'bg-[#FFEAF0] text-[#F45D86]' : 'text-slate-400'
            }`}
          >
            <MascotCompanion
              characterId={state.characterId}
              outfit={state.outfitId}
              size={24}
              animate={false}
            />
            <span className="text-[10px] font-bold">{companionName}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tasks')}
            className={`min-h-[48px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              activeTab === 'tasks' ? 'bg-[#FFEAF0] text-[#F45D86]' : 'text-slate-400'
            }`}
          >
            <Zap className="w-5 h-5" />
            <span className="text-[10px] font-bold">Şarj et</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('progress')}
            className={`min-h-[48px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              activeTab === 'progress' ? 'bg-[#FFEAF0] text-[#F45D86]' : 'text-slate-400'
            }`}
          >
            <Flame className="w-5 h-5" />
            <span className="text-[10px] font-bold">İlerleme</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('rules')}
            className={`min-h-[48px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              activeTab === 'rules' ? 'bg-[#FFEAF0] text-[#F45D86]' : 'text-slate-400'
            }`}
          >
            <Lock className="w-5 h-5" />
            <span className="text-[10px] font-bold">Kurallar</span>
          </button>
        </nav>
      </div>

      {/* Modals */}
      <FocusSessionModal
        task={activeFocusTask}
        characterId={state.characterId}
        outfitId={state.outfitId}
        earnRatio={state.rules.earnRatio}
        onClose={() => setActiveFocusTask(null)}
        onComplete={handleCompleteTask}
      />

      <AppLockShieldModal
        app={shieldApp}
        characterId={state.characterId}
        outfitId={state.outfitId}
        balanceSeconds={state.balanceSeconds}
        maxMinutes={shieldOptions.maxMinutes}
        blockedReason={shieldOptions.message}
        remainingSeconds={Math.max(0,Math.ceil(((state.unlockedUntil??now)-now)/1000))}
        isCurrentlyUnlocked={Boolean(
          isUnlocked && shieldApp && activeUnlockedApp?.id === shieldApp.id
        )}
        onClose={() => setShieldApp(null)}
        onUnlockForMinutes={handleUnlockForMinutes}
        onLockNow={handleLockAllNow}
        onGoEarnTime={() => setActiveTab('tasks')}
      />

      {/* Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 md:bottom-6 right-4 sm:right-6 z-50 px-5 py-3 rounded-2xl bg-[#1C2634] text-white text-xs sm:text-sm font-bold shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
