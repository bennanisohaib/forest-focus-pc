import type { AchievementDefinition, ForestData } from '../types/forest';
import { calculateStreaks } from '../lib/economy';

export interface ProgressSnapshot {
  completedCount: number;
  totalMinutes: number;
  longestSessionMinutes: number;
  bestStreak: number;
  deepSessions: number;
  ownedSpeciesCount: number;
  ownedLandsCount: number;
  ownedSoundsCount: number;
  mindfulMinutes: number;
  screenMinutes: number;
  activityLogCount: number;
  categoryRulesCount: number;
  notesCount: number;
  habitsCount: number;
  habitCheckIns: number;
  tasksCount: number;
  tasksDoneCount: number;
  hasEarlySession: boolean;
  hasNightSession: boolean;
  hasWeekendSession: boolean;
  coins: number;
  tagsCount: number;
}

// Single-pass O(S + H + T + E) snapshot avoids O(A * S) re-scans across 50 achievements.
export function buildProgressSnapshot(data: ForestData): ProgressSnapshot {
  let completedCount = 0;
  let totalSeconds = 0;
  let longestSessionSeconds = 0;
  let deepSessions = 0;
  let notesCount = 0;
  let hasEarlySession = false;
  let hasNightSession = false;
  let hasWeekendSession = false;

  for (const s of data.sessions) {
    if (s.note.trim().length > 0) notesCount += 1;
    if (s.status !== 'completed') continue;
    completedCount += 1;
    totalSeconds += s.elapsedSeconds;
    if (s.elapsedSeconds > longestSessionSeconds) longestSessionSeconds = s.elapsedSeconds;
    if (s.deepFocus) deepSessions += 1;
    const ended = new Date(s.endedAt);
    const hour = ended.getHours();
    const day = ended.getDay();
    if (hour < 8) hasEarlySession = true;
    if (hour >= 22) hasNightSession = true;
    if (day === 0 || day === 6) hasWeekendSession = true;
  }

  let screenSeconds = 0;
  for (const e of data.screenTime) screenSeconds += e.seconds;

  let habitCheckIns = 0;
  for (const h of data.habits) habitCheckIns += h.completedDates.length;

  let tasksDoneCount = 0;
  for (const t of data.tasks) {
    if (t.done) tasksDoneCount += 1;
  }

  return {
    completedCount,
    totalMinutes: Math.floor(totalSeconds / 60),
    longestSessionMinutes: Math.floor(longestSessionSeconds / 60),
    bestStreak: calculateStreaks(data.sessions).best,
    deepSessions,
    ownedSpeciesCount: data.ownedSpecies.length,
    ownedLandsCount: data.ownedLands.length,
    ownedSoundsCount: data.ownedSounds.length,
    mindfulMinutes: Math.floor(data.mindfulMinutes),
    screenMinutes: Math.floor(screenSeconds / 60),
    activityLogCount: data.activityLog.length,
    categoryRulesCount: data.categoryRules.length,
    notesCount,
    habitsCount: data.habits.length,
    habitCheckIns,
    tasksCount: data.tasks.length,
    tasksDoneCount,
    hasEarlySession,
    hasNightSession,
    hasWeekendSession,
    coins: data.coins,
    tagsCount: data.tags.length,
  };
}

export function getAchievementProgress(
  achievement: AchievementDefinition,
  snap: ProgressSnapshot,
): number {
  switch (achievement.id) {
    case 'plant-1':
    case 'plant-5':
    case 'plant-15':
    case 'plant-50':
    case 'plant-100':
    case 'plant-250':
    case 'plant-500':
      return snap.completedCount;
    case 'time-60':
    case 'time-300':
    case 'time-1000':
    case 'time-2000':
    case 'time-3000':
      return snap.totalMinutes;
    case 'marathon-120':
      return snap.longestSessionMinutes;
    case 'streak-3':
    case 'streak-7':
    case 'streak-14':
    case 'streak-30':
      return snap.bestStreak;
    case 'deep-1':
    case 'deep-10':
    case 'deep-25':
    case 'deep-50':
      return snap.deepSessions;
    case 'collect-species-5':
    case 'collect-species-10':
      return snap.ownedSpeciesCount;
    case 'collect-lands-3':
      return snap.ownedLandsCount;
    case 'collect-sounds-4':
      return snap.ownedSoundsCount;
    case 'mindful-5':
    case 'mindful-30':
      return snap.mindfulMinutes;
    case 'screen-60':
    case 'screen-300':
      return snap.screenMinutes;
    case 'screen-logs-25':
    case 'screen-logs-100':
    case 'screen-logs-250':
      return snap.activityLogCount;
    case 'screen-rules-3':
      return snap.categoryRulesCount;
    case 'journal-3':
    case 'journal-10':
    case 'journal-30':
      return snap.notesCount;
    case 'habit-create-3':
      return snap.habitsCount;
    case 'habit-check-7':
    case 'habit-check-30':
    case 'habit-check-100':
      return snap.habitCheckIns;
    case 'task-create-5':
      return snap.tasksCount;
    case 'task-done-5':
    case 'task-done-25':
    case 'task-done-100':
      return snap.tasksDoneCount;
    case 'special-early':
      return snap.hasEarlySession ? 1 : 0;
    case 'special-night':
      return snap.hasNightSession ? 1 : 0;
    case 'special-weekend':
      return snap.hasWeekendSession ? 1 : 0;
    case 'special-coins-500':
    case 'special-coins-1000':
      return snap.coins;
    case 'special-tags-8':
      return snap.tagsCount;
    default:
      return 0;
  }
}
