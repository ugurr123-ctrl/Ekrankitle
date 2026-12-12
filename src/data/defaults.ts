import { dateKey, settleBreak } from './vault';
import {
  AppState,
  CharacterId,
  DailyStat,
  EarnRatio,
  FocusTask,
  LockedApp,
  OutfitId,
  WorldId,
} from '../types/app';

export const STORAGE_KEY = 'odakkasa_playful_v3';

export const CHARACTERS: { id: CharacterId; name: string; role: string }[] = [
  { id: 'owl', name: 'Piko', role: 'Bilge Baykuş' },
  { id: 'panda', name: 'Bambu', role: 'Sakin Panda' },
  { id: 'fox', name: 'Koko', role: 'Atik Tilki' },
  { id: 'star', name: 'Lumi', role: 'Parlayan Yıldız' },
  { id: 'bot', name: 'Volt', role: 'Odak Robotu' },
];

export function getCharacterName(id: CharacterId): string {
  return CHARACTERS.find((c) => c.id === id)?.name ?? 'Piko';
}

export const WORLDS: {
  id: WorldId;
  name: string;
  isDark: boolean;
  skyTop: string;
  skyBottom: string;
  hillBack: string;
  hillFront: string;
  islandTop: string;
  islandRim: string;
}[] = [
  {
    id: 'meadow',
    name: 'Bahar Çayırı',
    isDark: false,
    skyTop: '#8BD3FA',
    skyBottom: '#DFF4FF',
    hillBack: '#7ED96E',
    hillFront: '#53C449',
    islandTop: '#60D153',
    islandRim: '#8C6239',
  },
  {
    id: 'sunset',
    name: 'Gün Batımı',
    isDark: false,
    skyTop: '#F99D6B',
    skyBottom: '#FDE1AF',
    hillBack: '#D87E56',
    hillFront: '#BC6242',
    islandTop: '#CF734E',
    islandRim: '#703D2D',
  },
  {
    id: 'ocean',
    name: 'Mercan Koyu',
    isDark: false,
    skyTop: '#60D3D9',
    skyBottom: '#C8F7F4',
    hillBack: '#3ABAB4',
    hillFront: '#289C9E',
    islandTop: '#3AC2B8',
    islandRim: '#216A73',
  },
  {
    id: 'noir',
    name: 'Gece Noir',
    isDark: true,
    skyTop: '#0E1117',
    skyBottom: '#1F2633',
    hillBack: '#262E3C',
    hillFront: '#1A202B',
    islandTop: '#242B37',
    islandRim: '#10141B',
  },
  {
    id: 'lavender',
    name: 'Lavanta Vadisi',
    isDark: false,
    skyTop: '#C5B6FA',
    skyBottom: '#FDE8F2',
    hillBack: '#83D578',
    hillFront: '#62C058',
    islandTop: '#72CD67',
    islandRim: '#7C5840',
  },
  {
    id: 'sakura',
    name: 'Kiraz Çiçeği',
    isDark: false,
    skyTop: '#FBC2DA',
    skyBottom: '#FFF1F6',
    hillBack: '#94D97B',
    hillFront: '#6BC75B',
    islandTop: '#7ED36C',
    islandRim: '#8A5D44',
  },
];

export const OUTFITS: { id: OutfitId; name: string }[] = [
  { id: 'none', name: 'Sade' },
  { id: 'headphones', name: 'Kulaklık' },
  { id: 'beanie', name: 'Sokak Stili' },
  { id: 'shades', name: 'Altın Gözlük' },
  { id: 'cap', name: 'Şapka' },
  { id: 'crown', name: 'Taç' },
];

export const AGE_RANGES = [
  { id: 'under-18', label: "18'den küçük", midpoint: 16 },
  { id: '18-24', label: '18–24', midpoint: 21 },
  { id: '25-34', label: '25–34', midpoint: 29 },
  { id: '35-44', label: '35–44', midpoint: 39 },
  { id: '45-54', label: '45–54', midpoint: 49 },
  { id: '55-plus', label: '55 ve üstü', midpoint: 60 },
];

export const PAIN_POINTS = [
  { id: 'uyku', label: 'Uykumu', icon: 'sleep' },
  { id: 'odak', label: 'Odağımı', icon: 'target' },
  { id: 'zaman', label: 'Zamanımı', icon: 'clock' },
  { id: 'keyif', label: 'Keyfimi', icon: 'mood' },
  { id: 'sevdikler', label: 'Sevdiklerime ayırdığım vakti', icon: 'heart' },
];

export const HARDEST_TIMES = [
  { id: 'Sabah', label: 'Sabah, yatakta', icon: 'sunrise' },
  { id: 'İşte ya da okulda', label: 'İşte ya da okulda', icon: 'work' },
  { id: 'Akşam', label: 'Akşam', icon: 'sunset' },
  { id: 'Gece', label: 'Gece geç saatte', icon: 'moon' },
  { id: 'Bütün gün', label: 'Bütün gün', icon: 'hourglass' },
];

export const LIFE_GOALS = [
  { id: 'spor', label: 'Spor yapmak', art: 'sport' as const },
  { id: 'uyku', label: 'Uyumak', art: 'meditate' as const },
  { id: 'kitap', label: 'Kitap okumak', art: 'book' as const },
  { id: 'sevdikler', label: 'Sevdiklerimle olmak', art: 'walk' as const },
  { id: 'ders', label: 'Ders çalışmak', art: 'study' as const },
  { id: 'uretim', label: 'Bir şey üretmek', art: 'focus' as const },
];

export const INITIAL_TASKS: FocusTask[] = [
  {
    id: 'task-pushup',
    title: 'Şınav',
    category: 'spor',
    artId: 'pushup',
    mode: 'reps',
    defaultDurationMin: 15,
    defaultReps: 15,
    favorite: true,
    inTodayPlan: true,
    completedToday: false,
  },
  {
    id: 'task-read',
    title: 'Kitap oku',
    category: 'okuma',
    artId: 'book',
    mode: 'timer',
    defaultDurationMin: 15,
    favorite: true,
    inTodayPlan: true,
    completedToday: false,
  },
  {
    id: 'task-study',
    title: 'Ders çalış',
    category: 'ders',
    artId: 'study',
    mode: 'timer',
    defaultDurationMin: 25,
    favorite: false,
    inTodayPlan: false,
    completedToday: false,
  },
  {
    id: 'task-sport',
    title: 'Spor',
    category: 'spor',
    artId: 'sport',
    mode: 'timer',
    defaultDurationMin: 30,
    favorite: false,
    inTodayPlan: false,
    completedToday: false,
  },
  {
    id: 'task-walk',
    title: 'Yürüyüş',
    category: 'spor',
    artId: 'walk',
    mode: 'timer',
    defaultDurationMin: 20,
    favorite: false,
    inTodayPlan: false,
    completedToday: false,
  },
  {
    id: 'task-homework',
    title: 'Ödev',
    category: 'is',
    artId: 'homework',
    mode: 'timer',
    defaultDurationMin: 20,
    favorite: false,
    inTodayPlan: false,
    completedToday: false,
  },
  {
    id: 'task-focus',
    title: 'Derin odak',
    category: 'is',
    artId: 'focus',
    mode: 'timer',
    defaultDurationMin: 25,
    favorite: false,
    inTodayPlan: false,
    completedToday: false,
  },
  {
    id: 'task-meditate',
    title: 'Nefes & Mola',
    category: 'zihin',
    artId: 'meditate',
    mode: 'timer',
    defaultDurationMin: 10,
    favorite: false,
    inTodayPlan: false,
    completedToday: false,
  },
];

export const INITIAL_APPS: LockedApp[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    category: 'Sosyal Medya',
    locked: true,
    brandColor: '#E1306C',
    shortCode: 'IG',
    dailySpentMin: 18,
    notificationsBlocked: 24,
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    category: 'Kısa Video',
    locked: true,
    brandColor: '#12151C',
    shortCode: 'TT',
    dailySpentMin: 12,
    notificationsBlocked: 19,
  },
  {
    id: 'x',
    name: 'X',
    category: 'Akış',
    locked: true,
    brandColor: '#171F2A',
    shortCode: 'X',
    dailySpentMin: 9,
    notificationsBlocked: 16,
  },
  {
    id: 'youtube',
    name: 'YouTube',
    category: 'Video',
    locked: true,
    brandColor: '#EF4444',
    shortCode: 'YT',
    dailySpentMin: 14,
    notificationsBlocked: 11,
  },
  {
    id: 'snapchat',
    name: 'Snapchat',
    category: 'Hikaye',
    locked: false,
    brandColor: '#EAB308',
    shortCode: 'SC',
    dailySpentMin: 0,
    notificationsBlocked: 6,
  },
  {
    id: 'reddit',
    name: 'Reddit',
    category: 'Forum',
    locked: false,
    brandColor: '#F97316',
    shortCode: 'RD',
    dailySpentMin: 0,
    notificationsBlocked: 4,
  },
];

export const INITIAL_WEEKLY_STATS: DailyStat[] = [
  { dayKey: 'sun', label: 'Paz', earnedMin: 62, spentMin: 40, streakMet: true },
  { dayKey: 'mon', label: 'Pzt', earnedMin: 48, spentMin: 35, streakMet: true },
  { dayKey: 'tue', label: 'Sal', earnedMin: 74, spentMin: 30, streakMet: true },
  { dayKey: 'wed', label: 'Çar', earnedMin: 56, spentMin: 52, streakMet: true },
  { dayKey: 'thu', label: 'Per', earnedMin: 80, spentMin: 38, streakMet: true },
  { dayKey: 'fri', label: 'Cum', earnedMin: 58, spentMin: 45, streakMet: true },
  { dayKey: 'sat', label: 'Cmt', earnedMin: 65, spentMin: 40, streakMet: false },
];

export function formatTurkishDate(date = new Date()): string {
  return date.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function calculateYearsLost(ageRangeId: string, dailyHours: number): number {
  const found = AGE_RANGES.find((a) => a.id === ageRangeId);
  const age = found ? found.midpoint : 21;
  const remainingYears = Math.max(8, 80 - age);
  const wakingFraction = Math.min(1, dailyHours / 16);
  return Math.max(1, Math.round(remainingYears * wakingFraction));
}

export function calculateMonthlySavedHours(currentDailyHours: number, dailyLimitMin: number): number {
  const savedPerDay = Math.max(0, currentDailyHours - dailyLimitMin / 60);
  return Math.round(savedPerDay * 30);
}

export function getEarnMultiplier(ratio: EarnRatio): number {
  if (ratio === 'strict') return 0.5;
  if (ratio === 'relaxed') return 1.5;
  return 1;
}

export function formatDurationClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  if (safe === 0) return '0 sn';
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs} sa ${String(mins).padStart(2, '0')} dk`;
  }
  return `${mins} dk ${String(secs).padStart(2, '0')} sn`;
}

export function formatCompactMinutes(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m} dk`;
  if (m === 0) return `${h} saat`;
  return `${h} sa ${m} dk`;
}

export function createInitialState(): AppState {
  return {
    profile: {
      name: '',
      ageRange: '',
      currentDailyHours: 6,
      dailyLimitMin: 60,
      painPoints: [],
      hardestTime: '',
      goals: [],
      signatureDataUrl: null,
      pledgeDate: formatTurkishDate(),
      onboardingCompleted: false,
    },
    characterId: 'owl',
    worldId: 'lavender',
    outfitId: 'none',
    balanceSeconds: 900, // 15 dk başlangıç pili
    unlockedUntil: null,
    unlockStartedAt: null,
    usageDate: dateKey(new Date()),
    spentTodaySeconds: 0,
    activeUnlockedAppId: null,
    streakDays: 0,
    bestStreakDays: 0,
    completedTasksTotal: 0,
    tasks: INITIAL_TASKS.map(t=>({...t,completedToday:false})),
    lockedApps: INITIAL_APPS.map(a=>({...a,dailySpentMin:0,notificationsBlocked:0})),
    weeklyStats: INITIAL_WEEKLY_STATS.map(d=>({...d,earnedMin:0,spentMin:0,streakMet:false})),
    logs: [],
    rules: {
      earnRatio: 'balanced',
      nightLockEnabled: true,
      nightLockStart: '23:00',
      nightLockEnd: '09:00',
      strictMode: false,
    },
  };
}

export function loadPersistedState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const base = createInitialState();
    const restored: AppState = {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile ?? {}) },
      rules: { ...base.rules, ...(parsed.rules ?? {}) },
      tasks: Array.isArray(parsed.tasks) && parsed.tasks.length > 0 ? parsed.tasks : base.tasks,
      lockedApps:
        Array.isArray(parsed.lockedApps)
          ? parsed.lockedApps
          : base.lockedApps,
      weeklyStats:
        Array.isArray(parsed.weeklyStats) && parsed.weeklyStats.length === 7
          ? parsed.weeklyStats
          : base.weeklyStats,
      logs: Array.isArray(parsed.logs) ? parsed.logs.filter(l=>!l.id.startsWith('log-init-')) : base.logs,
    };
    if (!Number.isSafeInteger(parsed.completedTasksTotal) || restored.completedTasksTotal < 0) {
      restored.completedTasksTotal = restored.logs.filter((log) => log.type === 'earn').length;
    }
    const oldSeed = !parsed.usageDate && (parsed.streakDays===13 || parsed.bestStreakDays===13);
    if(oldSeed){
      restored.streakDays=0;restored.bestStreakDays=0;
      restored.weeklyStats=restored.weeklyStats.map((d,i)=>{
        const earnedMin=Math.max(0,d.earnedMin-INITIAL_WEEKLY_STATS[i].earnedMin);
        const spentMin=Math.max(0,d.spentMin-INITIAL_WEEKLY_STATS[i].spentMin);
        return {...d,earnedMin,spentMin,streakMet:earnedMin>0};
      });
      restored.lockedApps=restored.lockedApps.map(a=>({...a,dailySpentMin:0,notificationsBlocked:0}));
      restored.tasks=restored.tasks.map(t=>({...t,completedToday:false}));
    }
    return settleBreak(restored,Date.now());
  } catch {
    return createInitialState();
  }
}
