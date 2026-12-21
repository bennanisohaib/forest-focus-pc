import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useForestStore } from '../../store/useForestStore';
import { getSpeciesById } from '../../data/catalog';
import { calculateStreaks, filterSessionsByPeriod, formatDuration, formatMinutesHuman } from '../../lib/economy';
import { getDictionary } from '../../services/i18n';
import { getViewStrings } from '../../services/i18nViews';

export const StatsView: React.FC = () => {
  const { data } = useForestStore();
  const [period, setPeriod] = useState<'day' | 'week' | 'month' | 'year'>('week');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => filterSessionsByPeriod(data.sessions, period), [data.sessions, period]);
  const completed = useMemo(() => filtered.filter((s) => s.status === 'completed'), [filtered]);
  const totalMinutes = completed.reduce((a, s) => a + s.elapsedSeconds / 60, 0);
  const successRate = filtered.length > 0 ? `${Math.round((completed.length / filtered.length) * 100)}%` : '—';
  const streaks = calculateStreaks(data.sessions);
  const cm = getDictionary(data.settings.language).common;
  const st = getViewStrings(data.settings.language).stats;
  const periodLabels = { day: cm.today, week: cm.week, month: cm.month, year: cm.year };

  const barData = useMemo(() => {
    if (period === 'day') {
      const buckets = Array.from({ length: 24 }, (_, h) => ({ label: `${h}h`, minutes: 0 }));
      for (const s of completed) {
        const h = new Date(s.endedAt).getHours();
        buckets[h].minutes += Math.round(s.elapsedSeconds / 60);
      }
      return buckets.filter((b, idx) => b.minutes > 0 || idx % 3 === 0);
    }
    if (period === 'week') {
      const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const buckets = names.map((label) => ({ label, minutes: 0 }));
      for (const s of completed) {
        const d = (new Date(s.endedAt).getDay() + 6) % 7;
        buckets[d].minutes += Math.round(s.elapsedSeconds / 60);
      }
      return buckets;
    }
    if (period === 'month') {
      const map = new Map<number, number>();
      for (const s of completed) {
        const d = new Date(s.endedAt).getDate();
        map.set(d, (map.get(d) ?? 0) + Math.round(s.elapsedSeconds / 60));
      }
      return Array.from({ length: 31 }, (_, i) => ({
        label: `${i + 1}`,
        minutes: map.get(i + 1) ?? 0,
      })).filter((_, i) => i % 2 === 0 || (map.get(i + 1) ?? 0) > 0);
    }
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const buckets = months.map((label) => ({ label, minutes: 0 }));
    for (const s of completed) {
      const m = new Date(s.endedAt).getMonth();
      buckets[m].minutes += Math.round(s.elapsedSeconds / 60);
    }
    return buckets;
  }, [completed, period]);

  const tagData = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of completed) {
      map.set(s.tagId, (map.get(s.tagId) ?? 0) + Math.round(s.elapsedSeconds / 60));
    }
    return Array.from(map.entries()).map(([tagId, value]) => {
      const tag = data.tags.find((t) => t.id === tagId);
      return {
        name: tag?.name ?? 'Other',
        value,
        color: tag?.color ?? '#51a387',
      };
    });
  }, [completed, data.tags]);

  const timeline = filtered.filter((s) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const speciesName = getSpeciesById(s.speciesId).name.toLowerCase();
    const tagName = (data.tags.find((t) => t.id === s.tagId)?.name ?? '').toLowerCase();
    return speciesName.includes(q) || tagName.includes(q) || s.note.toLowerCase().includes(q);
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 1080, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div className="segmented">
          {(['day', 'week', 'month', 'year'] as const).map((p) => (
            <button key={p} className={period === p ? 'active' : ''} onClick={() => setPeriod(p)}>
              {periodLabels[p]}
            </button>
          ))}
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          {st.allTimeSessions}: <strong style={{ color: 'var(--text)' }}>{data.sessions.length}</strong>
        </div>
      </div>

      <div className="grid-4">
        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{st.totalFocusTime}</div>
          <div style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }} dir="ltr">{formatMinutesHuman(totalMinutes)}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{st.completedSessions}</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--forest-light)', marginTop: 6 }}>{completed.length}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{st.successRate}</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--gold)', marginTop: 6 }}>{successRate}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{st.streak}</div>
          <div style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }} dir="ltr">
            {streaks.current}d <span style={{ fontSize: 16, color: 'var(--text-muted)' }}>/ {streaks.best}d</span>
          </div>
        </div>
      </div>

      {/* Smart Insights Card */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 16, padding: '14px 20px' }}>
        {(() => {
          const hourBuckets = new Array(24).fill(0);
          for (const s of completed) {
            hourBuckets[new Date(s.endedAt).getHours()] += s.elapsedSeconds;
          }
          const peakHour = hourBuckets.reduce((best, val, idx, arr) => (val > arr[best] ? idx : best), 0);
          const avgMin = completed.length > 0 ? Math.round(totalMinutes / completed.length) : 0;
          const topTag = tagData.slice().sort((a, b) => b.value - a.value)[0]?.name ?? '—';
          return (
            <>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{st.peakHour}</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--forest-light)', marginTop: 2 }}>
                  {completed.length > 0 ? `${String(peakHour).padStart(2, '0')}:00` : '—'}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{st.avgSession}</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--gold)', marginTop: 2 }}>{avgMin}m</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{st.topTag}</div>
                <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>{topTag}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{st.tasksDone}</div>
                <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>
                  {(data.tasks ?? []).filter((t) => t.done).length}
                </div>
              </div>
            </>
          );
        })()}
      </div>

      {/* Charts */}
      <div className="grid-2">
        <div className="card" style={{ height: 300, display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>{st.distribution}</div>
          <div style={{ flex: 1, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <XAxis dataKey="label" stroke="rgba(252,246,228,0.45)" fontSize={12} tickLine={false} />
                <YAxis stroke="rgba(252,246,228,0.45)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: '#0d3327',
                    border: '1px solid rgba(105,219,178,0.28)',
                    borderRadius: 12,
                    color: '#fcf6e4',
                  }}
                />
                <Bar dataKey="minutes" fill="#69dbb2" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card" style={{ height: 300, display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>{st.tagBreakdown}</div>
          {tagData.length === 0 ? (
            <div style={{ flex: 1, display: 'grid', placeItems: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              {st.noCompleted}
            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', minHeight: 0 }}>
              <ResponsiveContainer width="55%" height="100%">
                <PieChart>
                  <Pie data={tagData} dataKey="value" innerRadius={48} outerRadius={80} paddingAngle={3}>
                    {tagData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: '#0d3327',
                      border: '1px solid rgba(105,219,178,0.28)',
                      borderRadius: 12,
                      color: '#fcf6e4',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, paddingLeft: 8 }}>
                {tagData.map((t) => (
                  <div key={t.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 10, height: 10, borderRadius: '50%', background: t.color }} />
                      {t.name}
                    </span>
                    <strong style={{ color: 'var(--text-soft)' }}>{t.value}m</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Session Timeline */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 12 }}>
          <div style={{ fontSize: 15, fontWeight: 600 }}>{st.timeline}</div>
          <input
            className="input"
            placeholder={st.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: 260, padding: '7px 12px', fontSize: 13 }}
          />
        </div>
        {timeline.length === 0 ? (
          <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
            {st.noMatch}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {timeline.slice(0, 30).map((s) => {
              const sp = getSpeciesById(s.speciesId);
              const tag = data.tags.find((t) => t.id === s.tagId);
              return (
                <div
                  key={s.id}
                  className="card-soft"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 14px' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: s.status === 'completed' ? 'var(--forest-light)' : 'var(--danger)',
                      }}
                    />
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>
                        {sp.name}{' '}
                        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400 }}>
                          • {tag?.name ?? 'General'}{s.deepFocus ? ' • Deep Focus' : ''}
                        </span>
                      </div>
                      {s.note && <div style={{ fontSize: 12, color: 'var(--text-soft)', marginTop: 2 }}>{s.note}</div>}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-muted)' }}>
                    <div style={{ fontWeight: 600, color: 'var(--text)' }}>{formatDuration(s.elapsedSeconds)}</div>
                    <div>{new Date(s.endedAt).toLocaleDateString()}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
