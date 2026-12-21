import { create } from 'zustand';
import { CHALLENGES, LAND_STYLES, TREE_SPECIES, AMBIENT_TRACKS } from '../data/catalog';
import { ACHIEVEMENTS } from '../data/achievements';
import { calculateCoins, evaluateChallengeProgress, getChallengePeriodKey } from '../lib/economy';
import { isBrowserProcess, parseBrowserTab } from '../services/screenTimeService';
import { buildProgressSnapshot, getAchievementProgress } from '../services/achievementService';
import { createForestRepository, createInitialData } from '../models/forestRepository';
import { applyDocumentLocale } from '../services/i18n';
import { audioEngine } from '../lib/audioEngine';
import type { CategoryRule, FocusTask, ForestData, HabitItem, NavTab, ScreenTimeCategory, ScreenTimeTickEvent, SessionRecord, Tag, TimeGuardRule, TimerMode } from '../types/forest';

const repository = createForestRepository();

async function persistData(data: ForestData): Promise<void> {
  await repository.save(data);
}

export interface ActiveTimerState {
  status: 'idle' | 'running' | 'paused' | 'break';
  mode: TimerMode;
  targetMinutes: number;
  elapsedSeconds: number;
  breakRemainingSeconds: number;
  pauseRemainingSeconds: number;
  deepFocus: boolean;
  note: string;
  startedAt: string | null;
  distractedApp: string | null;
  graceRemainingSeconds: number;
  activeTaskId: string | null;
}

interface ForestStore {
  hydrated: boolean;
  data: ForestData;
  activeTab: NavTab;
  timer: ActiveTimerState;
  lastCompletedSession: SessionRecord | null;
  lastWitheredSession: SessionRecord | null;
  liveWindow: { processName: string; windowTitle: string; siteName?: string; isBrowser: boolean } | null;

  hydrate: () => Promise<void>;
  setActiveTab: (tab: NavTab) => void;
  updateSettings: (partial: Partial<ForestData['settings']>) => void;
  setAmbientVolume: (id: 'rain' | 'forest' | 'cafe' | 'meadow', vol: number) => void;
  toggleTheme: () => void;

  // Selections
  setSelectedSpecies: (id: string) => void;
  setSelectedLand: (id: string) => void;
  setSelectedTagId: (id: string) => void;

  // Tags
  addTag: (name: string, color: string) => void;
  deleteTag: (id: string) => void;

  // Shop
  buySpecies: (id: string) => boolean;
  buyLand: (id: string) => boolean;
  buySound: (id: string) => boolean;

  // Sessions
  updateSessionNote: (id: string, note: string) => void;
  deleteSession: (id: string) => void;

  // Allowlist & Time Guard
  addAllowlistApp: (processName: string) => void;
  removeAllowlistApp: (processName: string) => void;
  addTimeGuardRule: (rule: Omit<TimeGuardRule, 'id'>) => void;
  updateTimeGuardRule: (rule: TimeGuardRule) => void;
  deleteTimeGuardRule: (id: string) => void;

  // Challenges & Achievements
  claimChallenge: (challengeId: string) => boolean;
  claimAchievement: (achievementId: string) => boolean;
  addMindfulMinutes: (minutes: number) => void;

  // Screen Time & Rules
  recordScreenTimeTick: (tick: ScreenTimeTickEvent) => void;
  setCategoryOverride: (key: string, category: ScreenTimeCategory) => void;
  addCategoryRule: (rule: Omit<CategoryRule, 'id'>) => void;
  deleteCategoryRule: (id: string) => void;
  clearScreenTime: () => void;

  // Habits
  addHabit: (habit: Omit<HabitItem, 'id' | 'completedDates'>) => void;
  toggleHabitToday: (id: string, dateKey: string) => void;
  deleteHabit: (id: string) => void;

  // Tasks
  addTask: (task: Omit<FocusTask, 'id' | 'completedPomodoros' | 'done' | 'createdAt'>) => void;
  toggleTaskDone: (id: string) => void;
  deleteTask: (id: string) => void;
  startTaskFocus: (id: string) => void;

  // Timer actions
  setTimerMode: (mode: TimerMode) => void;
  setTargetMinutes: (minutes: number) => void;
  setDeepFocus: (enabled: boolean) => void;
  setTimerNote: (note: string) => void;
  startTimer: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  tickTimer: () => void;
  giveUpTimer: (reason?: 'give_up' | 'distracted') => void;
  completeTimer: () => void;
  handleActiveWindow: (processName: string, allowed: boolean) => void;
  dismissSessionModal: () => void;
  startBreak: () => void;
  skipBreak: () => void;

  // Backup / Reset
  replaceData: (next: ForestData) => void;
  resetAllData: () => Promise<void>;
}

export const useForestStore = create<ForestStore>((set, get) => ({
  hydrated: false,
  data: createInitialData(),
  activeTab: 'timer',
  lastCompletedSession: null,
  lastWitheredSession: null,
  liveWindow: null,
  timer: {
    status: 'idle',
    mode: 'countdown',
    targetMinutes: 25,
    elapsedSeconds: 0,
    breakRemainingSeconds: 0,
    pauseRemainingSeconds: 300,
    deepFocus: false,
    note: '',
    startedAt: null,
    distractedApp: null,
    graceRemainingSeconds: 0,
    activeTaskId: null,
  },

  hydrate: async () => {
    const loaded = await repository.load();
    document.documentElement.setAttribute('data-theme', loaded.settings.theme);
    applyDocumentLocale(loaded.settings.language);
    set({ data: loaded, hydrated: true });
  },

  setActiveTab: (tab) => set({ activeTab: tab }),

  updateSettings: (partial) => {
    const next: ForestData = {
      ...get().data,
      settings: { ...get().data.settings, ...partial },
    };
    document.documentElement.setAttribute('data-theme', next.settings.theme);
    applyDocumentLocale(next.settings.language);
    set({ data: next });
    void persistData(next);
  },

  setAmbientVolume: (id, vol) => {
    audioEngine.setVolume(id, vol);
    const next: ForestData = {
      ...get().data,
      settings: {
        ...get().data.settings,
        ambientVolumes: {
          ...get().data.settings.ambientVolumes,
          [id]: vol,
        },
      },
    };
    set({ data: next });
    persistData(next);
  },

  toggleTheme: () => {
    const current = get().data.settings.theme;
    get().updateSettings({ theme: current === 'dark' ? 'light' : 'dark' });
  },

  setSelectedSpecies: (id) => {
    if (!get().data.ownedSpecies.includes(id)) return;
    const next = { ...get().data, selectedSpecies: id };
    set({ data: next });
    persistData(next);
  },

  setSelectedLand: (id) => {
    if (!get().data.ownedLands.includes(id)) return;
    const next = { ...get().data, selectedLand: id };
    set({ data: next });
    persistData(next);
  },

  setSelectedTagId: (id) => {
    const next = { ...get().data, selectedTagId: id };
    set({ data: next });
    persistData(next);
  },

  addTag: (name, color) => {
    const clean = name.trim();
    if (!clean) return;
    const tag: Tag = { id: `tag-${Date.now()}`, name: clean, color };
    const next = { ...get().data, tags: [...get().data.tags, tag] };
    set({ data: next });
    persistData(next);
  },

  deleteTag: (id) => {
    const { data } = get();
    if (data.tags.length <= 1) return;
    const tags = data.tags.filter((t) => t.id !== id);
    const selectedTagId = data.selectedTagId === id ? tags[0].id : data.selectedTagId;
    const next = { ...data, tags, selectedTagId };
    set({ data: next });
    persistData(next);
  },

  buySpecies: (id) => {
    const { data } = get();
    const item = TREE_SPECIES.find((s) => s.id === id);
    if (!item || data.ownedSpecies.includes(id) || data.coins < item.price) return false;
    const next = {
      ...data,
      coins: data.coins - item.price,
      ownedSpecies: [...data.ownedSpecies, id],
      selectedSpecies: id,
    };
    set({ data: next });
    persistData(next);
    if (data.settings.soundEffects) audioEngine.playChime('plant');
    return true;
  },

  buyLand: (id) => {
    const { data } = get();
    const item = LAND_STYLES.find((l) => l.id === id);
    if (!item || data.ownedLands.includes(id) || data.coins < item.price) return false;
    const next = {
      ...data,
      coins: data.coins - item.price,
      ownedLands: [...data.ownedLands, id],
      selectedLand: id,
    };
    set({ data: next });
    persistData(next);
    if (data.settings.soundEffects) audioEngine.playChime('plant');
    return true;
  },

  buySound: (id) => {
    const { data } = get();
    const item = AMBIENT_TRACKS.find((t) => t.id === id);
    if (!item || data.ownedSounds.includes(id) || data.coins < item.price) return false;
    const next = {
      ...data,
      coins: data.coins - item.price,
      ownedSounds: [...data.ownedSounds, id],
    };
    set({ data: next });
    persistData(next);
    if (data.settings.soundEffects) audioEngine.playChime('plant');
    return true;
  },

  updateSessionNote: (id, note) => {
    const next = {
      ...get().data,
      sessions: get().data.sessions.map((s) => (s.id === id ? { ...s, note } : s)),
    };
    set({ data: next });
    persistData(next);
  },

  deleteSession: (id) => {
    const next = {
      ...get().data,
      sessions: get().data.sessions.filter((s) => s.id !== id),
    };
    set({ data: next });
    persistData(next);
  },

  addAllowlistApp: (processName) => {
    const clean = processName.trim().replace(/\.exe$/i, '');
    if (!clean) return;
    const { data } = get();
    if (data.allowlist.some((a) => a.toLowerCase() === clean.toLowerCase())) return;
    const next = { ...data, allowlist: [...data.allowlist, clean] };
    set({ data: next });
    persistData(next);
  },

  removeAllowlistApp: (processName) => {
    const next = {
      ...get().data,
      allowlist: get().data.allowlist.filter((a) => a !== processName),
    };
    set({ data: next });
    persistData(next);
  },

  addTimeGuardRule: (rule) => {
    const newRule: TimeGuardRule = { ...rule, id: `guard-${Date.now()}` };
    const next = { ...get().data, timeGuardRules: [...get().data.timeGuardRules, newRule] };
    set({ data: next });
    persistData(next);
  },

  updateTimeGuardRule: (rule) => {
    const next = {
      ...get().data,
      timeGuardRules: get().data.timeGuardRules.map((r) => (r.id === rule.id ? rule : r)),
    };
    set({ data: next });
    persistData(next);
  },

  deleteTimeGuardRule: (id) => {
    const next = {
      ...get().data,
      timeGuardRules: get().data.timeGuardRules.filter((r) => r.id !== id),
    };
    set({ data: next });
    persistData(next);
  },

  claimChallenge: (challengeId) => {
    const { data } = get();
    const def = CHALLENGES.find((c) => c.id === challengeId);
    if (!def) return false;
    const periodKey = getChallengePeriodKey(def.period);
    const claimed = data.claimedChallenges[periodKey] ?? [];
    if (claimed.includes(def.id)) return false;
    const progress = evaluateChallengeProgress(def, data.sessions);
    if (progress < def.goal) return false;

    const next: ForestData = {
      ...data,
      coins: data.coins + def.rewardCoins,
      claimedChallenges: {
        ...data.claimedChallenges,
        [periodKey]: [...claimed, def.id],
      },
    };
    set({ data: next });
    persistData(next);
    if (data.settings.soundEffects) audioEngine.playChime('complete');
    return true;
  },

  claimAchievement: (achievementId) => {
    const { data } = get();
    const def = ACHIEVEMENTS.find((a) => a.id === achievementId);
    if (!def || data.claimedAchievements.includes(def.id)) return false;
    const progress = getAchievementProgress(def, buildProgressSnapshot(data));
    if (progress < def.goal) return false;
    const next: ForestData = {
      ...data,
      coins: data.coins + def.rewardCoins,
      claimedAchievements: [...data.claimedAchievements, def.id],
    };
    set({ data: next });
    persistData(next);
    if (data.settings.soundEffects) audioEngine.playChime('complete');
    return true;
  },

  addMindfulMinutes: (minutes) => {
    if (minutes <= 0) return;
    const next: ForestData = {
      ...get().data,
      mindfulMinutes: get().data.mindfulMinutes + minutes,
    };
    set({ data: next });
    persistData(next);
  },

  recordScreenTimeTick: (tick) => {
    const { data } = get();
    if (!data.settings.screenTimeEnabled) return;
    const browser = isBrowserProcess(tick.processName);
    const parsed = browser ? parseBrowserTab(tick.windowTitle) : null;
    const siteName = parsed?.siteName;
    const windowTitle = tick.windowTitle.slice(0, 140);

    const idx = data.screenTime.findIndex(
      (e) =>
        e.date === tick.date &&
        e.processName.toLowerCase() === tick.processName.toLowerCase() &&
        e.windowTitle === windowTitle,
    );

    const nextScreenTime =
      idx >= 0
        ? data.screenTime.map((e, i) => (i === idx ? { ...e, seconds: e.seconds + tick.seconds } : e))
        : [
            ...data.screenTime.slice(-1500),
            {
              date: tick.date,
              processName: tick.processName,
              windowTitle,
              siteName,
              isBrowser: browser,
              seconds: tick.seconds,
            },
          ];

    const nowIso = new Date().toISOString();
    const where = tick.processName;
    const what = parsed?.tabTitle ?? windowTitle;
    const prevLog = data.activityLog ?? [];
    const lastLog = prevLog[0];
    const isSameContinuous =
      lastLog &&
      lastLog.date === tick.date &&
      lastLog.where.toLowerCase() === where.toLowerCase() &&
      lastLog.what === what &&
      Date.now() - new Date(lastLog.endedAt).getTime() <= 20_000;

    const inFocus = get().timer.status === 'running';
    const nextActivityLog = isSameContinuous
      ? [
          { ...lastLog, endedAt: nowIso, seconds: lastLog.seconds + tick.seconds, inFocusSession: inFocus || lastLog.inFocusSession },
          ...prevLog.slice(1),
        ]
      : [
          {
            id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            date: tick.date,
            startedAt: nowIso,
            endedAt: nowIso,
            where,
            what,
            siteName,
            isBrowser: browser,
            seconds: tick.seconds,
            inFocusSession: inFocus,
          },
          ...prevLog.slice(0, 999),
        ];

    const next = { ...data, screenTime: nextScreenTime, activityLog: nextActivityLog };
    set({
      data: next,
      liveWindow: {
        processName: tick.processName,
        windowTitle: parsed?.tabTitle ?? windowTitle,
        siteName,
        isBrowser: browser,
      },
    });
    persistData(next);
  },

  setCategoryOverride: (key, category) => {
    const next: ForestData = {
      ...get().data,
      categoryOverrides: {
        ...get().data.categoryOverrides,
        [key]: category,
      },
    };
    set({ data: next });
    persistData(next);
  },

  clearScreenTime: () => {
    const next: ForestData = { ...get().data, screenTime: [], activityLog: [] };
    set({ data: next, liveWindow: null });
    persistData(next);
  },

  addCategoryRule: (rule) => {
    const next: ForestData = {
      ...get().data,
      categoryRules: [...(get().data.categoryRules ?? []), { ...rule, id: `rule-${Date.now()}` }],
    };
    set({ data: next });
    persistData(next);
  },

  deleteCategoryRule: (id) => {
    const next: ForestData = {
      ...get().data,
      categoryRules: (get().data.categoryRules ?? []).filter((r) => r.id !== id),
    };
    set({ data: next });
    persistData(next);
  },

  addHabit: (habit) => {
    const next: ForestData = {
      ...get().data,
      habits: [...(get().data.habits ?? []), { ...habit, id: `habit-${Date.now()}`, completedDates: [] }],
    };
    set({ data: next });
    persistData(next);
  },

  toggleHabitToday: (id, dateKey) => {
    const { data } = get();
    let coinDelta = 0;
    const habits = (data.habits ?? []).map((h) => {
      if (h.id !== id) return h;
      const exists = h.completedDates.includes(dateKey);
      coinDelta = exists ? -10 : 10;
      return {
        ...h,
        completedDates: exists ? h.completedDates.filter((d) => d !== dateKey) : [...h.completedDates, dateKey],
      };
    });
    const next: ForestData = {
      ...data,
      coins: Math.max(0, data.coins + coinDelta),
      habits,
    };
    set({ data: next });
    persistData(next);
    if (coinDelta > 0 && data.settings.soundEffects) audioEngine.playChime('plant');
  },

  deleteHabit: (id) => {
    const next: ForestData = {
      ...get().data,
      habits: (get().data.habits ?? []).filter((h) => h.id !== id),
    };
    set({ data: next });
    persistData(next);
  },

  addTask: (task) => {
    const newTask: FocusTask = {
      ...task,
      id: `task-${Date.now()}`,
      completedPomodoros: 0,
      done: false,
      createdAt: new Date().toISOString(),
    };
    const next: ForestData = {
      ...get().data,
      tasks: [newTask, ...(get().data.tasks ?? [])],
    };
    set({ data: next });
    persistData(next);
  },

  toggleTaskDone: (id) => {
    const { data } = get();
    let bonus = 0;
    const tasks = (data.tasks ?? []).map((t) => {
      if (t.id !== id) return t;
      const nextDone = !t.done;
      bonus = nextDone ? 8 : 0;
      return { ...t, done: nextDone };
    });
    const next: ForestData = { ...data, coins: data.coins + bonus, tasks };
    set({ data: next });
    persistData(next);
    if (bonus > 0 && data.settings.soundEffects) audioEngine.playChime('plant');
  },

  deleteTask: (id) => {
    const next: ForestData = {
      ...get().data,
      tasks: (get().data.tasks ?? []).filter((t) => t.id !== id),
    };
    set({ data: next });
    persistData(next);
  },

  startTaskFocus: (id) => {
    const { data, timer } = get();
    const task = (data.tasks ?? []).find((t) => t.id === id);
    if (!task || timer.status !== 'idle') return;
    set({
      activeTab: 'timer',
      data: { ...data, selectedTagId: task.tagId },
      timer: { ...timer, note: task.title, mode: 'countdown', targetMinutes: 25, activeTaskId: task.id },
    });
  },

  setTimerMode: (mode) => {
    if (get().timer.status !== 'idle') return;
    set((s) => ({ timer: { ...s.timer, mode, elapsedSeconds: 0 } }));
  },

  setTargetMinutes: (minutes) => {
    if (get().timer.status !== 'idle') return;
    const clamped = Math.max(5, Math.min(180, minutes));
    set((s) => ({ timer: { ...s.timer, targetMinutes: clamped } }));
  },

  setDeepFocus: (enabled) => {
    if (get().timer.status !== 'idle') return;
    set((s) => ({ timer: { ...s.timer, deepFocus: enabled } }));
  },

  setTimerNote: (note) => {
    set((s) => ({ timer: { ...s.timer, note } }));
  },

  startTimer: () => {
    const { timer, data } = get();
    if (timer.status === 'running') return;
    if (data.settings.soundEffects) audioEngine.playChime('plant');
    if (timer.deepFocus && window.forestAPI) {
      window.forestAPI.startWatcher(data.allowlist);
    }
    window.forestAPI?.updateTray(timer.mode === 'countdown' ? `${timer.targetMinutes}m remaining` : 'Focusing...');
    set({
      lastCompletedSession: null,
      lastWitheredSession: null,
      timer: {
        ...timer,
        status: 'running',
        elapsedSeconds: 0,
        pauseRemainingSeconds: 300,
        startedAt: new Date().toISOString(),
        distractedApp: null,
        graceRemainingSeconds: 0,
      },
    });
  },

  pauseTimer: () => {
    const { timer, data } = get();
    if (timer.status !== 'running' || data.settings.strictMode || timer.pauseRemainingSeconds <= 0) return;
    window.forestAPI?.stopWatcher();
    window.forestAPI?.updateTray('Paused');
    set({ timer: { ...timer, status: 'paused', distractedApp: null, graceRemainingSeconds: 0 } });
  },

  resumeTimer: () => {
    const { timer, data } = get();
    if (timer.status !== 'paused') return;
    if (timer.deepFocus && window.forestAPI) {
      window.forestAPI.startWatcher(data.allowlist);
    }
    set({ timer: { ...timer, status: 'running' } });
  },

  tickTimer: () => {
    const { timer, data } = get();
    if (timer.status === 'paused') {
      if (timer.pauseRemainingSeconds <= 1) {
        get().resumeTimer();
      } else {
        set({ timer: { ...timer, pauseRemainingSeconds: timer.pauseRemainingSeconds - 1 } });
      }
      return;
    }

    if (timer.status === 'break') {
      if (timer.breakRemainingSeconds <= 1) {
        set({ timer: { ...timer, status: 'idle', breakRemainingSeconds: 0 } });
        if (data.settings.autoFocusAfterBreak) {
          get().startTimer();
        } else {
          window.forestAPI?.notify('Break Complete', 'Ready to plant your next tree?');
        }
      } else {
        set({ timer: { ...timer, breakRemainingSeconds: timer.breakRemainingSeconds - 1 } });
      }
      return;
    }

    if (timer.status !== 'running') return;

    const nextElapsed = timer.elapsedSeconds + 1;

    // Handle Deep Focus grace period countdown
    let nextGrace = timer.graceRemainingSeconds;
    if (timer.distractedApp && nextGrace > 0) {
      nextGrace -= 1;
      if (nextGrace <= 0) {
        get().giveUpTimer('distracted');
        return;
      }
    }

    if (timer.mode === 'countdown') {
      const targetSec = timer.targetMinutes * 60;
      const rem = Math.max(0, targetSec - nextElapsed);
      if (rem % 15 === 0) {
        const mins = Math.ceil(rem / 60);
        window.forestAPI?.updateTray(`${mins}m remaining`);
      }
      if (nextElapsed >= targetSec) {
        set({ timer: { ...timer, elapsedSeconds: targetSec, graceRemainingSeconds: nextGrace } });
        get().completeTimer();
        return;
      }
    } else if (nextElapsed % 15 === 0) {
      window.forestAPI?.updateTray(`${Math.floor(nextElapsed / 60)}m focused`);
    }

    set({ timer: { ...timer, elapsedSeconds: nextElapsed, graceRemainingSeconds: nextGrace } });
  },

  handleActiveWindow: (processName, allowed) => {
    const { timer, data } = get();
    if (timer.status !== 'running' || !timer.deepFocus) return;
    if (allowed) {
      if (timer.distractedApp) {
        set({ timer: { ...timer, distractedApp: null, graceRemainingSeconds: 0 } });
      }
      return;
    }
    if (!timer.distractedApp) {
      if (data.settings.soundEffects) audioEngine.playChime('warn');
      window.forestAPI?.notify(
        'Return to Forest!',
        `You switched to ${processName}. You have ${data.settings.gracePeriodSeconds}s before your tree withers.`,
      );
      set({
        timer: {
          ...timer,
          distractedApp: processName,
          graceRemainingSeconds: data.settings.gracePeriodSeconds,
        },
      });
    }
  },

  giveUpTimer: (reason = 'give_up') => {
    const { timer, data } = get();
    if (timer.status !== 'running' && timer.status !== 'paused') return;
    window.forestAPI?.stopWatcher();
    window.forestAPI?.updateTray('Ready to plant');

    const record: SessionRecord = {
      id: `sess-${Date.now()}`,
      speciesId: data.selectedSpecies,
      tagId: data.selectedTagId,
      mode: timer.mode,
      targetMinutes: timer.targetMinutes,
      elapsedSeconds: timer.elapsedSeconds,
      startedAt: timer.startedAt ?? new Date().toISOString(),
      endedAt: new Date().toISOString(),
      status: 'withered',
      deepFocus: timer.deepFocus,
      coinsEarned: 0,
      note: timer.note,
      failureReason: reason,
    };

    const next: ForestData = {
      ...data,
      sessions: [record, ...data.sessions],
    };

    if (data.settings.soundEffects) audioEngine.playChime('wither');
    if (reason === 'distracted') {
      window.forestAPI?.notify('Your tree withered', 'You stayed away from allowed apps too long.');
    }

    set({
      data: next,
      lastWitheredSession: record,
      timer: {
        ...timer,
        status: 'idle',
        elapsedSeconds: 0,
        startedAt: null,
        note: '',
        distractedApp: null,
        graceRemainingSeconds: 0,
      },
    });
    persistData(next);
  },

  completeTimer: () => {
    const { timer, data } = get();
    window.forestAPI?.stopWatcher();
    window.forestAPI?.updateTray('Ready to plant');

    const coinsEarned = calculateCoins(timer.elapsedSeconds, 'completed');
    const record: SessionRecord = {
      id: `sess-${Date.now()}`,
      speciesId: data.selectedSpecies,
      tagId: data.selectedTagId,
      mode: timer.mode,
      targetMinutes: timer.mode === 'countdown' ? timer.targetMinutes : Math.max(1, Math.round(timer.elapsedSeconds / 60)),
      elapsedSeconds: timer.elapsedSeconds,
      startedAt: timer.startedAt ?? new Date().toISOString(),
      endedAt: new Date().toISOString(),
      status: 'completed',
      deepFocus: timer.deepFocus,
      coinsEarned,
      note: timer.note,
      ...(timer.activeTaskId ? { taskId: timer.activeTaskId } : {}),
    };

    const nextTasks = timer.activeTaskId
      ? data.tasks.map((t) =>
          t.id === timer.activeTaskId ? { ...t, completedPomodoros: t.completedPomodoros + 1 } : t,
        )
      : data.tasks;

    const next: ForestData = {
      ...data,
      coins: data.coins + coinsEarned,
      sessions: [record, ...data.sessions],
      tasks: nextTasks,
    };

    if (data.settings.soundEffects) audioEngine.playChime('complete');
    window.forestAPI?.notify('Tree Planted!', `Great focus! You earned ${coinsEarned} coins.`);

    set({
      data: next,
      lastCompletedSession: record,
      timer: {
        ...timer,
        status: 'idle',
        elapsedSeconds: 0,
        startedAt: null,
        note: '',
        distractedApp: null,
        graceRemainingSeconds: 0,
        activeTaskId: null,
      },
    });
    persistData(next);
  },

  dismissSessionModal: () => set({ lastCompletedSession: null, lastWitheredSession: null }),

  startBreak: () => {
    const { data, timer } = get();
    set({
      lastCompletedSession: null,
      lastWitheredSession: null,
      timer: {
        ...timer,
        status: 'break',
        breakRemainingSeconds: data.settings.breakMinutes * 60,
      },
    });
  },

  skipBreak: () => {
    set((s) => ({ timer: { ...s.timer, status: 'idle', breakRemainingSeconds: 0 } }));
  },

  replaceData: (next) => {
    document.documentElement.setAttribute('data-theme', next.settings.theme);
    applyDocumentLocale(next.settings.language);
    set({ data: next });
    void persistData(next);
  },

  resetAllData: async () => {
    const fresh = await repository.reset();
    document.documentElement.setAttribute('data-theme', fresh.settings.theme);
    applyDocumentLocale(fresh.settings.language);
    set({ data: fresh });
  },
}));
