import { z } from 'zod';

const safeId = z.string().min(1).max(120);
const safeShortText = z.string().max(120);
const safeLongText = z.string().max(600);
const timeHHMM = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const dateKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const isoString = z.string().min(10).max(40);
const categorySchema = z.enum(['productive', 'neutral', 'distracting']);

export const tagSchema = z.object({
  id: safeId,
  name: z.string().min(1).max(40),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});

export const sessionSchema = z.object({
  id: safeId,
  speciesId: safeId,
  tagId: safeId,
  mode: z.enum(['countdown', 'stopwatch']),
  targetMinutes: z.number().int().min(1).max(240),
  elapsedSeconds: z.number().int().min(0).max(86400),
  startedAt: isoString,
  endedAt: isoString,
  status: z.enum(['completed', 'withered']),
  deepFocus: z.boolean(),
  coinsEarned: z.number().int().min(0).max(5000),
  note: safeLongText,
  failureReason: z.enum(['give_up', 'distracted']).optional(),
  taskId: safeId.optional(),
});

export const timeGuardRuleSchema = z.object({
  id: safeId,
  name: z.string().min(1).max(80),
  enabled: z.boolean(),
  days: z.array(z.number().int().min(0).max(6)).max(7),
  startTime: timeHHMM,
  endTime: timeHHMM,
  blockedApps: z.array(safeShortText).max(100),
});

export const screenTimeEntrySchema = z.object({
  date: dateKey,
  processName: safeShortText,
  windowTitle: z.string().max(512),
  siteName: safeShortText.optional(),
  isBrowser: z.boolean(),
  seconds: z.number().int().min(0).max(86400),
});

export const activityLogEntrySchema = z.object({
  id: safeId,
  date: dateKey,
  startedAt: isoString,
  endedAt: isoString,
  where: safeShortText,
  what: z.string().max(512),
  siteName: safeShortText.optional(),
  isBrowser: z.boolean(),
  seconds: z.number().int().min(0).max(86400),
  inFocusSession: z.boolean().optional(),
});

export const categoryRuleSchema = z.object({
  id: safeId,
  pattern: z.string().min(1).max(120),
  category: categorySchema,
  label: z.string().min(1).max(60),
});

export const habitSchema = z.object({
  id: safeId,
  name: z.string().min(1).max(80),
  icon: z.string().min(1).max(32),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  weeklyGoal: z.number().int().min(1).max(7),
  completedDates: z.array(dateKey).max(1000),
});

export const taskSchema = z.object({
  id: safeId,
  title: z.string().min(1).max(160),
  tagId: safeId,
  priority: z.enum(['low', 'medium', 'high']),
  estimatedPomodoros: z.number().int().min(1).max(20),
  completedPomodoros: z.number().int().min(0).max(200),
  done: z.boolean(),
  createdAt: isoString,
});

export const settingsSchema = z.object({
  theme: z.enum(['dark', 'light']),
  language: z.enum(['en', 'fr', 'ar']),
  strictMode: z.boolean(),
  autoFocusAfterBreak: z.boolean(),
  breakMinutes: z.number().int().min(1).max(60),
  gracePeriodSeconds: z.number().int().min(3).max(60),
  dailyGoalMinutes: z.number().int().min(15).max(720),
  soundEffects: z.boolean(),
  notifications: z.boolean(),
  minimizeToTray: z.boolean(),
  launchAtStartup: z.boolean(),
  showWitheredInForest: z.boolean(),
  screenTimeEnabled: z.boolean(),
  githubRepo: z.string().max(120).optional(),
  ambientVolumes: z.record(z.string().max(24), z.number().min(0).max(1)),
});

export const storedStateSchema = z.object({
  version: z.literal(3),
  coins: z.number().int().min(0).max(10_000_000),
  ownedSpecies: z.array(safeId).min(1).max(60),
  ownedLands: z.array(safeId).min(1).max(30),
  ownedSounds: z.array(safeId).min(1).max(30),
  selectedSpecies: safeId,
  selectedLand: safeId,
  selectedTagId: safeId,
  tags: z.array(tagSchema).min(1).max(50),
  sessions: z.array(sessionSchema).max(20_000),
  allowlist: z.array(safeShortText).max(200),
  timeGuardRules: z.array(timeGuardRuleSchema).max(50),
  claimedChallenges: z.record(z.string().max(20), z.array(safeId).max(20)),
  claimedAchievements: z.array(safeId).max(200),
  screenTime: z.array(screenTimeEntrySchema).max(5000),
  activityLog: z.array(activityLogEntrySchema).max(2000),
  categoryOverrides: z.record(z.string().max(160), categorySchema),
  categoryRules: z.array(categoryRuleSchema).max(100),
  habits: z.array(habitSchema).max(100),
  tasks: z.array(taskSchema).max(500),
  mindfulMinutes: z.number().min(0).max(100_000),
  settings: settingsSchema,
});

export type StoredState = z.infer<typeof storedStateSchema>;

export const notifyPayloadSchema = z.object({
  title: z.string().min(1).max(120),
  body: z.string().max(300),
});

export const allowlistSchema = z.array(safeShortText).max(200);
export const trayStatusSchema = z.string().min(1).max(80);
