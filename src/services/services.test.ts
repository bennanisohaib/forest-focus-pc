import { describe, expect, it } from 'vitest';
import { sanitizeCsvCell, formatActivityLogsCsv, formatSessionsCsv } from './exportService';
import { isSafeRegexPattern } from './screenTimeService';
import { buildProgressSnapshot, getAchievementProgress } from './achievementService';
import { getDictionary } from './i18n';
import { createInitialData } from '../models/forestRepository';
import { storedStateSchema } from '../../electron/models/schemas';
import { ACHIEVEMENTS } from '../data/achievements';

describe('exportService (CWE-1236)', () => {
  it('neutralizes formula prefixes in CSV cells', () => {
    expect(sanitizeCsvCell('=CMD|calc')).toBe('"\'=CMD|calc"');
    expect(sanitizeCsvCell('+SUM(A1:A2)')).toBe('"\'+SUM(A1:A2)"');
    expect(sanitizeCsvCell('@evil')).toBe('"\'@evil"');
    expect(sanitizeCsvCell('-1+2')).toBe('"\'-1+2"');
    expect(sanitizeCsvCell('Normal "quoted" text')).toBe('"Normal ""quoted"" text"');
  });

  it('formats logs and sessions CSV cleanly', () => {
    const csv = formatActivityLogsCsv(
      [
        {
          id: 'l1',
          date: '2026-12-21',
          startedAt: '2026-12-21T10:00:00.000Z',
          endedAt: '2026-12-21T10:05:00.000Z',
          where: 'chrome',
          siteName: 'GitHub',
          what: '=HYPERLINK("bad")',
          isBrowser: true,
          seconds: 300,
          inFocusSession: true,
        },
      ],
      (s) => `${s}s`,
    );
    expect(csv).toContain('"\'=HYPERLINK(""bad"")"');
    expect(csv).toContain(',yes');

    const sessCsv = formatSessionsCsv([], []);
    expect(sessCsv.startsWith('Started At,Ended At,Species')).toBe(true);
  });
});

describe('screenTimeService ReDoS guard', () => {
  it('accepts normal regex patterns and rejects nested quantifiers or oversized input', () => {
    expect(isSafeRegexPattern('github|stackoverflow|docs')).toBe(true);
    expect(isSafeRegexPattern('(a+)+$')).toBe(false);
    expect(isSafeRegexPattern('a'.repeat(150))).toBe(false);
    expect(isSafeRegexPattern('[invalid')).toBe(false);
  });
});

describe('achievementService single-pass snapshot', () => {
  it('computes progress across all 50 achievements in a single pass', () => {
    const data = createInitialData();
    data.sessions = [
      {
        id: 's1',
        speciesId: 'pine',
        tagId: 'study',
        mode: 'countdown',
        targetMinutes: 25,
        elapsedSeconds: 1500,
        startedAt: '2026-12-21T07:00:00.000Z',
        endedAt: '2026-12-21T07:25:00.000Z',
        status: 'completed',
        deepFocus: true,
        coinsEarned: 9,
        note: 'Finished chapter 1',
      },
    ];
    data.tasks = [
      {
        id: 't1',
        title: 'Write outline',
        tagId: 'writing',
        priority: 'high',
        estimatedPomodoros: 2,
        completedPomodoros: 1,
        done: true,
        createdAt: '2026-12-21T06:00:00.000Z',
      },
    ];

    const snap = buildProgressSnapshot(data);
    expect(snap.completedCount).toBe(1);
    expect(snap.totalMinutes).toBe(25);
    expect(snap.deepSessions).toBe(1);
    expect(snap.notesCount).toBe(1);
    expect(snap.tasksDoneCount).toBe(1);

    const firstSeed = ACHIEVEMENTS.find((a) => a.id === 'plant-1')!;
    expect(getAchievementProgress(firstSeed, snap)).toBe(1);
  });
});

describe('i18n dictionaries', () => {
  it('returns RTL direction for Arabic and LTR for English/French', () => {
    expect(getDictionary('en').dir).toBe('ltr');
    expect(getDictionary('fr').dir).toBe('ltr');
    expect(getDictionary('ar').dir).toBe('rtl');
  });
});

describe('storedStateSchema validation (IPC security boundary)', () => {
  it('accepts default initial state and rejects negative coins or wrong version', () => {
    const valid = createInitialData();
    expect(storedStateSchema.safeParse(valid).success).toBe(true);
    expect(storedStateSchema.safeParse({ ...valid, coins: -100 }).success).toBe(false);
    expect(storedStateSchema.safeParse({ ...valid, version: 1 }).success).toBe(false);
  });
});
