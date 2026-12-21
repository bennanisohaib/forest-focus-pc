import { app } from 'electron';
import * as fs from 'fs';
import * as fsp from 'fs/promises';
import * as path from 'path';
import { storedStateSchema, type StoredState } from './schemas';
import { logger } from '../services/logger';

export function createDefaultState(): StoredState {
  return {
    version: 3,
    coins: 120,
    ownedSpecies: ['pine', 'oak', 'sakura'],
    ownedLands: ['emerald'],
    ownedSounds: ['rain', 'forest'],
    selectedSpecies: 'pine',
    selectedLand: 'emerald',
    selectedTagId: 'study',
    tags: [
      { id: 'study', name: 'Study', color: '#69dbb2' },
      { id: 'work', name: 'Work', color: '#f2cc5a' },
      { id: 'writing', name: 'Writing', color: '#7db8f5' },
      { id: 'reading', name: 'Reading', color: '#d7a1f9' },
      { id: 'rest', name: 'Rest', color: '#f5a57d' },
    ],
    sessions: [],
    allowlist: [
      'Code',
      'devenv',
      'WINWORD',
      'EXCEL',
      'POWERPNT',
      'Notion',
      'Obsidian',
      'Acrobat',
      'notepad',
      'WindowsTerminal',
    ],
    timeGuardRules: [
      {
        id: 'default-evening',
        name: 'Evening Wind-Down',
        enabled: false,
        days: [1, 2, 3, 4, 5],
        startTime: '22:00',
        endTime: '23:30',
        blockedApps: ['steam', 'Discord', 'chrome'],
      },
    ],
    claimedChallenges: {},
    claimedAchievements: [],
    screenTime: [],
    activityLog: [],
    categoryOverrides: {},
    categoryRules: [
      {
        id: 'rule-docs',
        pattern: 'github|stackoverflow|mdn|docs',
        category: 'productive',
        label: 'Developer Docs',
      },
    ],
    habits: [
      {
        id: 'habit-read',
        name: 'Read 20 minutes',
        icon: 'book',
        color: '#69dbb2',
        weeklyGoal: 5,
        completedDates: [],
      },
      {
        id: 'habit-deep',
        name: 'Complete one Deep Focus session',
        icon: 'shield',
        color: '#f2cc5a',
        weeklyGoal: 5,
        completedDates: [],
      },
    ],
    tasks: [],
    mindfulMinutes: 0,
    settings: {
      theme: 'dark',
      language: 'en',
      strictMode: false,
      autoFocusAfterBreak: false,
      breakMinutes: 5,
      gracePeriodSeconds: 10,
      dailyGoalMinutes: 120,
      soundEffects: true,
      notifications: true,
      minimizeToTray: true,
      launchAtStartup: false,
      showWitheredInForest: true,
      screenTimeEnabled: true,
      ambientVolumes: {
        rain: 0,
        forest: 0,
        cafe: 0,
        meadow: 0,
      },
    },
  };
}

export class StateStore {
  private cache: StoredState | null = null;
  private flushTimer: NodeJS.Timeout | null = null;
  private pendingWrite = false;
  private writeChain: Promise<void> = Promise.resolve();
  private lastSavedAt: string | null = null;
  private corruptBackupPath: string | null = null;

  getStorePath(): string {
    return path.join(app.getPath('userData'), 'forest-data-v3.json');
  }

  getHealth(): { lastSavedAt: string | null; pendingWrite: boolean; corruptRecovered: boolean } {
    return {
      lastSavedAt: this.lastSavedAt,
      pendingWrite: this.pendingWrite,
      corruptRecovered: this.corruptBackupPath !== null,
    };
  }

  load(): StoredState {
    if (this.cache) return this.cache;
    const filePath = this.getStorePath();
    if (!fs.existsSync(filePath)) {
      const defaults = createDefaultState();
      this.cache = defaults;
      void this.flush();
      return defaults;
    }

    try {
      const raw = fs.readFileSync(filePath, 'utf-8');
      const parsed = storedStateSchema.safeParse(JSON.parse(raw));
      if (parsed.success) {
        this.cache = parsed.data;
        return this.cache;
      }
      this.preserveCorruptFile(filePath, 'schema_mismatch');
    } catch (err) {
      logger.error('Failed to read state store', {
        error: err instanceof Error ? err.message : 'unknown',
      });
      this.preserveCorruptFile(filePath, 'read_or_parse_error');
    }

    // Fail closed: try rolling .bak before falling back to clean defaults.
    const bakPath = `${filePath}.bak`;
    if (fs.existsSync(bakPath)) {
      try {
        const bakRaw = fs.readFileSync(bakPath, 'utf-8');
        const bakParsed = storedStateSchema.safeParse(JSON.parse(bakRaw));
        if (bakParsed.success) {
          logger.warn('Recovered state from rolling backup');
          this.cache = bakParsed.data;
          return this.cache;
        }
      } catch {
        logger.error('Backup recovery failed');
      }
    }

    this.cache = createDefaultState();
    return this.cache;
  }

  private preserveCorruptFile(filePath: string, reason: string): void {
    try {
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backup = `${filePath}.corrupt-${stamp}.json`;
      fs.copyFileSync(filePath, backup);
      this.corruptBackupPath = backup;
      logger.warn('Preserved corrupt state file', { reason });
    } catch {
      logger.error('Could not preserve corrupt state file', { reason });
    }
  }

  save(nextState: StoredState): void {
    this.cache = nextState;
    this.pendingWrite = true;
    if (this.flushTimer) return;
    // Coalesce bursty writes (e.g. 5s screen ticks) into async atomic flushes.
    this.flushTimer = setTimeout(() => {
      this.flushTimer = null;
      void this.flush();
    }, 1500);
  }

  async flush(): Promise<void> {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }
    if (!this.cache) return;
    const snapshot = this.cache;
    this.pendingWrite = false;
    this.writeChain = this.writeChain.then(async () => {
      const filePath = this.getStorePath();
      const dir = path.dirname(filePath);
      await fsp.mkdir(dir, { recursive: true });
      const tmpPath = `${filePath}.tmp`;
      const bakPath = `${filePath}.bak`;
      await fsp.writeFile(tmpPath, JSON.stringify(snapshot, null, 2), 'utf-8');
      if (fs.existsSync(filePath)) {
        try {
          await fsp.copyFile(filePath, bakPath);
        } catch {
          // Best-effort backup rotation.
        }
      }
      await fsp.rename(tmpPath, filePath);
      this.lastSavedAt = new Date().toISOString();
    });
    return this.writeChain;
  }

  async reset(): Promise<StoredState> {
    const fresh = createDefaultState();
    this.cache = fresh;
    this.pendingWrite = true;
    await this.flush();
    return fresh;
  }
}

export const stateStore = new StateStore();
