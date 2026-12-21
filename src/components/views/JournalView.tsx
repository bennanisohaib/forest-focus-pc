import React, { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { useForestStore } from '../../store/useForestStore';
import { getSpeciesById } from '../../data/catalog';
import { formatDuration } from '../../lib/economy';
import { getViewStrings } from '../../services/i18nViews';

export const JournalView: React.FC = () => {
  const { data, updateSessionNote } = useForestStore();
  const [query, setQuery] = useState('');
  const [tagFilter, setTagFilter] = useState('all');
  const t = getViewStrings(data.settings.language).journal;

  const entries = useMemo(() => {
    const q = query.toLowerCase().trim();
    return data.sessions.filter((s) => {
      if (tagFilter !== 'all' && s.tagId !== tagFilter) return false;
      if (!q) return true;
      const sp = getSpeciesById(s.speciesId).name.toLowerCase();
      return s.note.toLowerCase().includes(q) || sp.includes(q);
    });
  }, [data.sessions, query, tagFilter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 920, margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
          <input
            className="input"
            style={{ paddingInlineStart: 36 }}
            placeholder={t.searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className="input"
          style={{ width: 160 }}
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value)}
        >
          <option value="all">{t.allTags}</option>
          {data.tags.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
      </div>

      {entries.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 44, color: 'var(--text-muted)' }}>
          <BookOpen size={36} style={{ marginBottom: 10, opacity: 0.5 }} />
          <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>{t.emptyTitle}</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>{t.emptyDesc}</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {entries.map((s) => {
            const tag = data.tags.find((t) => t.id === s.tagId);
            const sp = getSpeciesById(s.speciesId);
            return (
              <div key={s.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                    <span
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: '50%',
                        background: s.status === 'completed' ? 'var(--forest-light)' : 'var(--danger)',
                      }}
                    />
                    <strong>{sp.name}</strong>
                    <span style={{ color: 'var(--text-muted)' }}>• {tag?.name ?? 'General'} • {formatDuration(s.elapsedSeconds)}</span>
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {new Date(s.endedAt).toLocaleString()}
                  </span>
                </div>
                <textarea
                  className="input"
                  rows={2}
                  placeholder={t.notePlaceholder}
                  defaultValue={s.note}
                  onBlur={(e) => updateSessionNote(s.id, e.target.value)}
                  style={{ fontSize: 13 }}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
