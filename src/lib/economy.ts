import type { ChallengeDefinition, SessionRecord, TimeGuardRule } from '../types/forest';

export function calculateCoins(elapsedSeconds: number, status: 'completed' | 'withered'): number {
  if (status !== 'completed') return 0;
  const minutes = Math.floor(elapsedSeconds / 60);
  if (minutes < 1) return 0;
  if (minutes < 10) return Math.max(1, Math.floor(minutes * 0.4));
  // Generous Forest-inspired reward curve: 10m->3, 25m->9, 60m->25, 120m->55
  return Math.max(3, Math.round(minutes * 0.35 + Math.floor(minutes / 20) * 3));
}

export function formatDuration(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatMinutesHuman(totalMinutes: number): string {
  const rounded = Math.round(totalMinutes);
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function localDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function localMonthKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function calculateStreaks(sessions: SessionRecord[], today: Date = new Date()): { current: number; best: number } {
  const completedDays = new Set<string>();
  for (const s of sessions) {
    if (s.status === 'completed') {
      completedDays.add(localDateKey(new Date(s.endedAt)));
    }
  }
  if (completedDays.size === 0) return { current: 0, best: 0 };

  const sorted = Array.from(completedDays).sort();
  let best = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(`${sorted[i - 1]}T12:00:00`);
    const curr = new Date(`${sorted[i]}T12:00:00`);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86_400_000);
    if (diffDays === 1) {
      run += 1;
      if (run > best) best = run;
    } else if (diffDays > 1) {
      run = 1;
    }
  }

  let current = 0;
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12, 0, 0);
  if (!completedDays.has(localDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (completedDays.has(localDateKey(cursor))) {
    current += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { current, best };
}

export function getChallengePeriodKey(period: 'daily' | 'monthly', now: Date = new Date()): string {
  return period === 'daily' ? `d:${localDateKey(now)}` : `m:${localMonthKey(now)}`;
}

export function evaluateChallengeProgress(
  challenge: ChallengeDefinition,
  sessions: SessionRecord[],
  now: Date = new Date(),
): number {
  const todayKey = localDateKey(now);
  const monthKey = localMonthKey(now);
  const relevant = sessions.filter((s) => {
    if (s.status !== 'completed') return false;
    const ended = new Date(s.endedAt);
    return challenge.period === 'daily'
      ? localDateKey(ended) === todayKey
      : localMonthKey(ended) === monthKey;
  });

  switch (challenge.unit) {
    case 'sessions':
      return relevant.length;
    case 'minutes':
      return Math.floor(relevant.reduce((acc, s) => acc + s.elapsedSeconds, 0) / 60);
    case 'deep_sessions':
      return relevant.filter((s) => s.deepFocus).length;
    case 'streak':
      return calculateStreaks(sessions, now).current;
  }
}

export function isTimeGuardRuleActive(rule: TimeGuardRule, now: Date = new Date()): boolean {
  if (!rule.enabled) return false;
  if (!rule.days.includes(now.getDay())) return false;
  const [sh, sm] = rule.startTime.split(':').map(Number);
  const [eh, em] = rule.endTime.split(':').map(Number);
  const cur = now.getHours() * 60 + now.getMinutes();
  const start = sh * 60 + sm;
  const end = eh * 60 + em;
  if (start <= end) {
    return cur >= start && cur <= end;
  }
  return cur >= start || cur <= end;
}

export function filterSessionsByPeriod(
  sessions: SessionRecord[],
  period: 'day' | 'week' | 'month' | 'year',
  anchor: Date = new Date(),
): SessionRecord[] {
  const start = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
  const end = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate(), 23, 59, 59, 999);

  if (period === 'week') {
    const day = (anchor.getDay() + 6) % 7; // Monday start
    start.setDate(start.getDate() - day);
    end.setTime(start.getTime());
    end.setDate(end.getDate() + 6);
    end.setHours(23, 59, 59, 999);
  } else if (period === 'month') {
    start.setDate(1);
    end.setFullYear(anchor.getFullYear(), anchor.getMonth() + 1, 0);
    end.setHours(23, 59, 59, 999);
  } else if (period === 'year') {
    start.setMonth(0, 1);
    end.setFullYear(anchor.getFullYear(), 11, 31);
    end.setHours(23, 59, 59, 999);
  }

  return sessions.filter((s) => {
    const t = new Date(s.endedAt).getTime();
    return t >= start.getTime() && t <= end.getTime();
  });
}
