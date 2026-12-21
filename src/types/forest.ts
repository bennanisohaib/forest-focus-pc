export type ThemeMode = 'dark' | 'light';
export type Language = 'en' | 'fr' | 'ar';
export type TimerMode = 'countdown' | 'stopwatch';
export type SessionStatus = 'completed' | 'withered';
export type FailureReason = 'give_up' | 'distracted';
export type ScreenTimeCategory = 'productive' | 'neutral' | 'distracting';
export type AchievementRarity = 'Bronze' | 'Silver' | 'Gold' | 'Emerald' | 'Legendary';

export type NavTab =
  | 'timer'
  | 'tasks'
  | 'habits'
  | 'forest'
  | 'screentime'
  | 'stats'
  | 'journal'
  | 'achievements'
  | 'shop'
  | 'challenges'
  | 'mindful'
  | 'guard'
  | 'settings';

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface SessionRecord {
  id: string;
  speciesId: string;
  tagId: string;
  mode: TimerMode;
  targetMinutes: number;
  elapsedSeconds: number;
  startedAt: string;
  endedAt: string;
  status: SessionStatus;
  deepFocus: boolean;
  coinsEarned: number;
  note: string;
  failureReason?: FailureReason;
  taskId?: string;
}

export interface TreeSpecies {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  rarity: 'Classic' | 'Seasonal' | 'Rare';
  primaryColor: string;
  secondaryColor: string;
  trunkColor: string;
  accentColor?: string;
}

export interface LandStyle {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  groundTop: string;
  groundEdge: string;
  skyGlow: string;
  particleColor: string;
}

export interface AmbientTrack {
  id: 'rain' | 'forest' | 'cafe' | 'meadow';
  name: string;
  subtitle: string;
  price: number;
  color: string;
}

export interface TimeGuardRule {
  id: string;
  name: string;
  enabled: boolean;
  days: number[];
  startTime: string;
  endTime: string;
  blockedApps: string[];
}

export interface ChallengeDefinition {
  id: string;
  period: 'daily' | 'monthly';
  title: string;
  description: string;
  goal: number;
  unit: 'sessions' | 'minutes' | 'deep_sessions' | 'streak';
  rewardCoins: number;
}

export interface ScreenTimeEntry {
  date: string;
  processName: string;
  windowTitle: string;
  siteName?: string;
  isBrowser: boolean;
  seconds: number;
}

export interface ActivityLogEntry {
  id: string;
  date: string;
  startedAt: string;
  endedAt: string;
  where: string;
  what: string;
  siteName?: string;
  isBrowser: boolean;
  seconds: number;
  inFocusSession?: boolean;
}

export interface CategoryRule {
  id: string;
  pattern: string;
  category: ScreenTimeCategory;
  label: string;
}

export interface HabitItem {
  id: string;
  name: string;
  icon: string;
  color: string;
  weeklyGoal: number;
  completedDates: string[];
}

export interface FocusTask {
  id: string;
  title: string;
  tagId: string;
  priority: 'low' | 'medium' | 'high';
  estimatedPomodoros: number;
  completedPomodoros: number;
  done: boolean;
  createdAt: string;
}

export interface AchievementDefinition {
  id: string;
  category:
    | 'Planting'
    | 'Time'
    | 'Streaks'
    | 'Deep Focus'
    | 'Collection'
    | 'Mindful'
    | 'Screen Time'
    | 'Journal'
    | 'Habits'
    | 'Tasks'
    | 'Special';
  rarity: AchievementRarity;
  title: string;
  description: string;
  goal: number;
  rewardCoins: number;
  icon: string;
}

export interface AppSettings {
  theme: ThemeMode;
  language: Language;
  strictMode: boolean;
  autoFocusAfterBreak: boolean;
  breakMinutes: number;
  gracePeriodSeconds: number;
  dailyGoalMinutes: number;
  soundEffects: boolean;
  notifications: boolean;
  minimizeToTray: boolean;
  launchAtStartup: boolean;
  showWitheredInForest: boolean;
  screenTimeEnabled: boolean;
  githubRepo?: string;
  ambientVolumes: Record<string, number>;
}

export interface ForestData {
  version: 3;
  coins: number;
  ownedSpecies: string[];
  ownedLands: string[];
  ownedSounds: string[];
  selectedSpecies: string;
  selectedLand: string;
  selectedTagId: string;
  tags: Tag[];
  sessions: SessionRecord[];
  allowlist: string[];
  timeGuardRules: TimeGuardRule[];
  claimedChallenges: Record<string, string[]>;
  claimedAchievements: string[];
  screenTime: ScreenTimeEntry[];
  activityLog: ActivityLogEntry[];
  categoryOverrides: Record<string, ScreenTimeCategory>;
  categoryRules: CategoryRule[];
  habits: HabitItem[];
  tasks: FocusTask[];
  mindfulMinutes: number;
  settings: AppSettings;
}

export interface RunningAppInfo {
  processName: string;
  windowTitle: string;
}

export interface ActiveWindowEvent extends RunningAppInfo {
  allowed: boolean;
}

export interface ScreenTimeTickEvent extends RunningAppInfo {
  seconds: number;
  date: string;
}

export interface TimeGuardAlertEvent extends RunningAppInfo {
  ruleName: string;
}

export interface HealthStatus {
  status: 'ok' | 'degraded';
  uptimeSec: number;
  memoryMb: number;
  store: { lastSavedAt: string | null; pendingWrite: boolean; corruptRecovered: boolean };
  watcher: { running: boolean; restarts: number };
}

export interface ForestRepository {
  load(): Promise<ForestData>;
  save(state: ForestData): Promise<void>;
  reset(): Promise<ForestData>;
  exportBackup(state: ForestData): Promise<boolean>;
  importBackup(): Promise<ForestData | null>;
}

export interface UpdateCheckResult {
  status: 'up_to_date' | 'update_available' | 'offline' | 'error';
  currentVersion: string;
  latestVersion?: string;
  url?: string;
  notes?: string;
  message?: string;
}

export interface ForestAPI {
  loadState: () => Promise<ForestData>;
  saveState: (state: ForestData) => Promise<boolean>;
  resetState: () => Promise<ForestData>;
  listRunningApps: () => Promise<RunningAppInfo[]>;
  startWatcher: (allowlist: string[]) => Promise<boolean>;
  stopWatcher: () => Promise<boolean>;
  notify: (title: string, body: string) => Promise<boolean>;
  updateTray: (statusText: string) => Promise<boolean>;
  focusWindow: () => Promise<boolean>;
  health: () => Promise<HealthStatus>;
  checkUpdates: (repo: string) => Promise<UpdateCheckResult>;
  openRelease: (url: string) => Promise<boolean>;
  exportBackup: (state: ForestData) => Promise<boolean>;
  importBackup: () => Promise<ForestData | null>;
  onActiveWindow: (callback: (info: ActiveWindowEvent) => void) => () => void;
  onScreenTimeTick: (callback: (info: ScreenTimeTickEvent) => void) => () => void;
  onTimeGuardAlert: (callback: (info: TimeGuardAlertEvent) => void) => () => void;
}

declare global {
  interface Window {
    forestAPI?: ForestAPI;
  }
}
