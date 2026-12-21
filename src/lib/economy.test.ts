import { describe, expect, it } from 'vitest';
import {
  calculateCoins,
  calculateStreaks,
  evaluateChallengeProgress,
  formatDuration,
  isTimeGuardRuleActive,
} from './economy';
import type { SessionRecord, TimeGuardRule } from '../types/forest';

function makeSession(overrides: Partial<SessionRecord>): SessionRecord {
  const now = new Date().toISOString();
  return {
    id: `s-${Math.random()}`,
    speciesId: 'pine',
    tagId: 'study',
    mode: 'countdown',
    targetMinutes: 25,
    elapsedSeconds: 1500,
    startedAt: now,
    endedAt: now,
    status: 'completed',
    deepFocus: false,
    coinsEarned: 9,
    note: '',
    ...overrides,
  };
}

describe('economy & logic helpers', () => {
  it('calculates coins proportional to completed duration and 0 for withered', () => {
    expect(calculateCoins(1500, 'withered')).toBe(0);
    expect(calculateCoins(30, 'completed')).toBe(0);
    expect(calculateCoins(600, 'completed')).toBeGreaterThanOrEqual(3);
    expect(calculateCoins(1500, 'completed')).toBeGreaterThan(calculateCoins(600, 'completed'));
    expect(calculateCoins(3600, 'completed')).toBeGreaterThan(calculateCoins(1500, 'completed'));
  });

  it('formats durations cleanly with optional hours', () => {
    expect(formatDuration(0)).toBe('00:00');
    expect(formatDuration(125)).toBe('02:05');
    expect(formatDuration(3661)).toBe('1:01:01');
  });

  it('calculates current and best streaks accurately', () => {
    const today = new Date('2026-12-21T15:00:00');
    const sessions = [
      makeSession({ endedAt: '2026-12-21T10:00:00' }),
      makeSession({ endedAt: '2026-12-20T10:00:00' }),
      makeSession({ endedAt: '2026-12-19T10:00:00' }),
      makeSession({ endedAt: '2026-12-10T10:00:00' }),
      makeSession({ endedAt: '2026-12-11T10:00:00' }),
      makeSession({ endedAt: '2026-12-12T10:00:00' }),
      makeSession({ endedAt: '2026-12-13T10:00:00' }),
    ];
    const { current, best } = calculateStreaks(sessions, today);
    expect(current).toBe(3);
    expect(best).toBe(4);
  });

  it('evaluates daily and monthly challenges', () => {
    const now = new Date('2026-12-21T14:00:00');
    const sessions = [
      makeSession({ endedAt: '2026-12-21T09:00:00', elapsedSeconds: 1800, deepFocus: true }),
      makeSession({ endedAt: '2026-12-21T12:00:00', elapsedSeconds: 1800, deepFocus: false }),
      makeSession({ endedAt: '2026-12-21T13:00:00', status: 'withered', elapsedSeconds: 600 }),
    ];
    expect(
      evaluateChallengeProgress(
        { id: 'd1', period: 'daily', title: '', description: '', goal: 2, unit: 'sessions', rewardCoins: 20 },
        sessions,
        now,
      ),
    ).toBe(2);
    expect(
      evaluateChallengeProgress(
        { id: 'd2', period: 'daily', title: '', description: '', goal: 60, unit: 'minutes', rewardCoins: 30 },
        sessions,
        now,
      ),
    ).toBe(60);
    expect(
      evaluateChallengeProgress(
        { id: 'd3', period: 'daily', title: '', description: '', goal: 1, unit: 'deep_sessions', rewardCoins: 25 },
        sessions,
        now,
      ),
    ).toBe(1);
  });

  it('matches Time Guard rules including overnight windows', () => {
    const rule: TimeGuardRule = {
      id: 'r1',
      name: 'Night',
      enabled: true,
      days: [1], // Monday
      startTime: '22:00',
      endTime: '02:00',
      blockedApps: ['steam'],
    };
    const monLate = new Date('2026-12-21T23:30:00'); // Monday
    const monDay = new Date('2026-12-21T14:00:00');
    expect(isTimeGuardRuleActive(rule, monLate)).toBe(true);
    expect(isTimeGuardRuleActive(rule, monDay)).toBe(false);
  });
});
