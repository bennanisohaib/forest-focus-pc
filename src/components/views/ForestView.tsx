import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, Trash2, X } from 'lucide-react';
import { useForestStore } from '../../store/useForestStore';
import { getLandById, getSpeciesById } from '../../data/catalog';
import { filterSessionsByPeriod, formatDuration, formatMinutesHuman } from '../../lib/economy';
import { getDictionary } from '../../services/i18n';
import { getViewStrings } from '../../services/i18nViews';
import { TreeArt } from '../trees/TreeArt';
import type { SessionRecord } from '../../types/forest';

export const ForestView: React.FC = () => {
  const { data, updateSettings, updateSessionNote, deleteSession } = useForestStore();
  const [period, setPeriod] = useState<'day' | 'week' | 'month' | 'year'>('week');
  const [tagFilter, setTagFilter] = useState<string>('all');
  const [selectedSession, setSelectedSession] = useState<SessionRecord | null>(null);
  const [editNote, setEditNote] = useState('');

  const land = getLandById(data.selectedLand);
  const cm = getDictionary(data.settings.language).common;
  const t = getViewStrings(data.settings.language).forest;
  const periodLabels = { day: cm.today, week: cm.week, month: cm.month, year: cm.year };

  const filtered = useMemo(() => {
    const byPeriod = filterSessionsByPeriod(data.sessions, period);
    return byPeriod.filter((s) => {
      if (tagFilter !== 'all' && s.tagId !== tagFilter) return false;
      if (!data.settings.showWitheredInForest && s.status === 'withered') return false;
      return true;
    });
  }, [data.sessions, period, tagFilter, data.settings.showWitheredInForest]);

  const completedCount = filtered.filter((s) => s.status === 'completed').length;
  const witheredCount = filtered.filter((s) => s.status === 'withered').length;
  const totalMinutes = filtered.reduce((acc, s) => acc + (s.status === 'completed' ? s.elapsedSeconds / 60 : 0), 0);
  const totalCoins = filtered.reduce((acc, s) => acc + s.coinsEarned, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 1080, margin: '0 auto' }}>
      {/* Controls Row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div className="segmented">
          {(['day', 'week', 'month', 'year'] as const).map((p) => (
            <button key={p} className={period === p ? 'active' : ''} onClick={() => setPeriod(p)}>
              {periodLabels[p]}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            className="input"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            style={{ width: 160, padding: '7px 12px', fontSize: 13 }}
          >
            <option value="all">{t.allTags}</option>
            {data.tags.map((tg) => (
              <option key={tg.id} value={tg.id}>
                {tg.name}
              </option>
            ))}
          </select>

          <button
            className="btn btn-secondary btn-sm"
            onClick={() => updateSettings({ showWitheredInForest: !data.settings.showWitheredInForest })}
          >
            {data.settings.showWitheredInForest ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}
            {data.settings.showWitheredInForest ? t.showDead : t.hideDead}
          </button>
        </div>
      </div>

      <div className="grid-4">
        <div className="card-soft">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.focusTime}</div>
          <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }} dir="ltr">{formatMinutesHuman(totalMinutes)}</div>
        </div>
        <div className="card-soft">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.planted}</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--forest-light)', marginTop: 4 }}>{completedCount}</div>
        </div>
        <div className="card-soft">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.withered}</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--danger)', marginTop: 4 }}>{witheredCount}</div>
        </div>
        <div className="card-soft">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.coinsEarned}</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--gold)', marginTop: 4 }}>{totalCoins}</div>
        </div>
      </div>

      {/* Living Forest Diorama Island */}
      <div
        className="card"
        style={{
          minHeight: 380,
          position: 'relative',
          overflow: 'hidden',
          background: `radial-gradient(ellipse 65% 50% at 50% 25%, ${land.skyGlow}, transparent 75%), var(--bg-card)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '28px 24px 36px',
        }}
      >
        <div style={{ position: 'absolute', top: 14, left: 18, fontSize: 12, color: 'var(--text-muted)' }}>
          Land Style: <strong style={{ color: 'var(--text)' }}>{land.name}</strong>
        </div>

        {/* Unlocked Woodland Wildlife Visitors */}
        {(() => {
          const totalHealthy = data.sessions.filter((s) => s.status === 'completed').length;
          const visitors = [
            { min: 1, icon: '🦋', name: 'Butterfly' },
            { min: 3, icon: '✨', name: 'Fireflies' },
            { min: 7, icon: '🐦', name: 'Bluebird' },
            { min: 15, icon: '🦊', name: 'Woodland Fox' },
            { min: 30, icon: '🦉', name: 'Wise Owl' },
            { min: 60, icon: '🦌', name: 'Forest Deer' },
          ].filter((v) => totalHealthy >= v.min);
          return visitors.length > 0 ? (
            <div style={{ position: 'absolute', top: 12, right: 18, display: 'flex', gap: 6, alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Wildlife:</span>
              {visitors.map((v) => (
                <span key={v.name} title={`${v.name} (unlocked at ${v.min} trees)`} style={{ fontSize: 16 }}>
                  {v.icon}
                </span>
              ))}
            </div>
          ) : null;
        })()}

        {/* Island Slab */}
        <div
          style={{
            width: '100%',
            maxWidth: 840,
            minHeight: 260,
            borderRadius: 36,
            background: `linear-gradient(160deg, ${land.groundTop}, ${land.groundEdge})`,
            border: '2px solid rgba(255,255,255,0.12)',
            boxShadow: `0 22px 0 ${land.groundEdge}, 0 32px 48px rgba(0,0,0,0.35)`,
            padding: 24,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'center',
            gap: 10,
          }}
        >
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'rgba(252,246,228,0.78)', padding: 36 }}>
              <TreeArt speciesId={data.selectedSpecies} progress={0.35} size={90} />
              <div style={{ fontSize: 16, fontWeight: 600, marginTop: 10 }}>{t.emptyTitle}</div>
              <div style={{ fontSize: 13, opacity: 0.78, marginTop: 4 }}>{t.emptyDesc}</div>
            </div>
          ) : (
            filtered.slice(0, 48).map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  setSelectedSession(s);
                  setEditNote(s.note);
                }}
                title={`${getSpeciesById(s.speciesId).name} • ${formatDuration(s.elapsedSeconds)} (${s.status})`}
                style={{
                  transition: 'transform 0.16s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-6px) scale(1.06)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)';
                }}
              >
                <TreeArt
                  speciesId={s.speciesId}
                  withered={s.status === 'withered'}
                  size={s.elapsedSeconds >= 3600 ? 96 : s.elapsedSeconds >= 1500 ? 82 : 68}
                  animate={s.status === 'completed'}
                />
              </button>
            ))
          )}
        </div>
      </div>

      {/* Inspect Session Modal */}
      {selectedSession && (
        <div className="modal-backdrop" onClick={() => setSelectedSession(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontSize: 18, fontWeight: 600 }}>
                {getSpeciesById(selectedSession.speciesId).name}
              </div>
              <button className="icon-btn" onClick={() => setSelectedSession(null)}>
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
              <TreeArt
                speciesId={selectedSession.speciesId}
                withered={selectedSession.status === 'withered'}
                size={96}
              />
              <div style={{ fontSize: 13, color: 'var(--text-soft)', lineHeight: 1.8 }}>
                <div>
                  Status:{' '}
                  <strong style={{ color: selectedSession.status === 'completed' ? 'var(--forest-light)' : 'var(--danger)' }}>
                    {selectedSession.status === 'completed' ? 'Healthy' : 'Withered'}
                  </strong>
                </div>
                <div>Duration: <strong>{formatDuration(selectedSession.elapsedSeconds)}</strong></div>
                <div>Date: <strong>{new Date(selectedSession.endedAt).toLocaleString()}</strong></div>
                <div>
                  Tag:{' '}
                  <strong>{data.tags.find((t) => t.id === selectedSession.tagId)?.name ?? 'General'}</strong>
                </div>
                <div>Coins: <strong style={{ color: 'var(--gold)' }}>+{selectedSession.coinsEarned}</strong></div>
              </div>
            </div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Session Note</label>
            <textarea
              className="input"
              rows={3}
              value={editNote}
              onChange={(e) => setEditNote(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => {
                  deleteSession(selectedSession.id);
                  setSelectedSession(null);
                }}
              >
                <Trash2 size={14} aria-hidden="true" />
                {t.deleteEntry}
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  updateSessionNote(selectedSession.id, editNote);
                  setSelectedSession(null);
                }}
              >
                {t.saveNote}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
