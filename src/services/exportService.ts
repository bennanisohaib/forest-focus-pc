import type { ActivityLogEntry, SessionRecord, Tag } from '../types/forest';

// Neutralize spreadsheet formula injection (CWE-1236) before quoting.
export function sanitizeCsvCell(value: string | number): string {
  const str = String(value);
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function formatActivityLogsCsv(logs: ActivityLogEntry[], formatDuration: (s: number) => string): string {
  const header = 'Date,Start Time,End Time,Where,Site,What,Seconds,Duration,In Focus\n';
  const rows = logs
    .map((l) =>
      [
        sanitizeCsvCell(l.date),
        sanitizeCsvCell(new Date(l.startedAt).toISOString()),
        sanitizeCsvCell(new Date(l.endedAt).toISOString()),
        sanitizeCsvCell(l.where),
        sanitizeCsvCell(l.siteName ?? ''),
        sanitizeCsvCell(l.what),
        l.seconds,
        sanitizeCsvCell(formatDuration(l.seconds)),
        l.inFocusSession ? 'yes' : 'no',
      ].join(','),
    )
    .join('\n');
  return header + rows;
}

export function formatSessionsCsv(sessions: SessionRecord[], tags: Tag[]): string {
  const tagMap = new Map(tags.map((t) => [t.id, t.name]));
  const header = 'Started At,Ended At,Species,Tag,Mode,Duration (sec),Status,Deep Focus,Coins,Note\n';
  const rows = sessions
    .map((s) =>
      [
        sanitizeCsvCell(s.startedAt),
        sanitizeCsvCell(s.endedAt),
        sanitizeCsvCell(s.speciesId),
        sanitizeCsvCell(tagMap.get(s.tagId) ?? ''),
        s.mode,
        s.elapsedSeconds,
        s.status,
        s.deepFocus ? 'yes' : 'no',
        s.coinsEarned,
        sanitizeCsvCell(s.note),
      ].join(','),
    )
    .join('\n');
  return header + rows;
}

export function triggerCsvDownload(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
