export type WorldId = 'meadow' | 'sunset' | 'ocean' | 'noir' | 'lavender' | 'sakura';

export type CharacterId = 'owl' | 'panda' | 'fox' | 'star' | 'bot';

export type OutfitId = 'none' | 'headphones' | 'beanie' | 'shades' | 'cap' | 'crown';

export type NavTab = 'vault' | 'tasks' | 'progress' | 'rules';

export type TaskCategory = 'spor' | 'okuma' | 'ders' | 'is' | 'zihin';

export type TaskMode = 'timer' | 'reps';

export type EarnRatio = 'balanced' | 'strict' | 'relaxed';

export type TaskArtId =
  | 'pushup'
  | 'book'
  | 'study'
  | 'sport'
  | 'walk'
  | 'homework'
  | 'focus'
  | 'meditate';

export interface FocusTask {
  id: string;
  title: string;
  category: TaskCategory;
  artId: TaskArtId;
  mode: TaskMode;
  defaultDurationMin: number;
  defaultReps?: number;
  favorite: boolean;
  inTodayPlan: boolean;
  completedToday: boolean;
  custom?: boolean;
}

export interface LockedApp {
  id: string;
  name: string;
  category: string;
  locked: boolean;
  brandColor: string;
  shortCode: string;
  dailySpentMin: number;
  dailySpentSeconds?: number;
  notificationsBlocked: number;
}

export interface ActivityLog {
  id: string;
  type: 'earn' | 'spend';
  label: string;
  minutes: number;
  timestamp: string;
  dayIndex: number;
}

export interface DailyStat {
  dayKey: string;
  label: string;
  earnedMin: number;
  spentMin: number;
  streakMet: boolean;
}

export interface UserProfile {
  name: string;
  ageRange: string;
  currentDailyHours: number;
  dailyLimitMin: number;
  painPoints: string[];
  hardestTime: string;
  goals: string[];
  signatureDataUrl: string | null;
  pledgeDate: string;
  onboardingCompleted: boolean;
}

export interface VaultRules {
  earnRatio: EarnRatio;
  nightLockEnabled: boolean;
  nightLockStart: string;
  nightLockEnd: string;
  strictMode: boolean;
}

export interface AppState {
  profile: UserProfile;
  characterId: CharacterId;
  worldId: WorldId;
  outfitId: OutfitId;
  balanceSeconds: number;
  unlockedUntil: number | null;
  unlockStartedAt?: number | null;
  usageDate?: string;
  spentTodaySeconds?: number;
  activeUnlockedAppId: string | null;
  lastEarnDate?: string;
  lastPuzzleDate?: string;
  streakDays: number;
  bestStreakDays: number;
  completedTasksTotal: number;
  tasks: FocusTask[];
  lockedApps: LockedApp[];
  weeklyStats: DailyStat[];
  logs: ActivityLog[];
  rules: VaultRules;
}
