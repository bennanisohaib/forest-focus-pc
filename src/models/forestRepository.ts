import type { ForestData, ForestRepository } from '../types/forest';

export function createInitialData(): ForestData {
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

class ElectronForestRepository implements ForestRepository {
  private get api() {
    if (typeof window === 'undefined' || !window.forestAPI) {
      throw new Error('Forest desktop IPC bridge is unavailable. Launch the app via Electron on Windows or Linux.');
    }
    return window.forestAPI;
  }

  async load(): Promise<ForestData> {
    return this.api.loadState();
  }
  async save(state: ForestData): Promise<void> {
    await this.api.saveState(state);
  }
  async reset(): Promise<ForestData> {
    return this.api.resetState();
  }
  async exportBackup(state: ForestData): Promise<boolean> {
    return this.api.exportBackup(state);
  }
  async importBackup(): Promise<ForestData | null> {
    return this.api.importBackup();
  }
}

export function createForestRepository(): ForestRepository {
  return new ElectronForestRepository();
}
