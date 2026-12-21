import React, { useMemo, useState } from 'react';
import { Award, Check, Coins } from 'lucide-react';
import { useForestStore } from '../../store/useForestStore';
import { ACHIEVEMENTS, RARITY_COLORS } from '../../data/achievements';
import { buildProgressSnapshot, getAchievementProgress } from '../../services/achievementService';
import { getViewStrings } from '../../services/i18nViews';

const CATEGORIES = [
  'All',
  'Planting',
  'Time',
  'Streaks',
  'Deep Focus',
  'Collection',
  'Mindful',
  'Screen Time',
  'Journal',
  'Habits',
  'Tasks',
  'Special',
] as const;

export const AchievementsView: React.FC = () => {
  const { data, claimAchievement } = useForestStore();
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>('All');
  const t = getViewStrings(data.settings.language).achievements;

  const snapshot = useMemo(() => buildProgressSnapshot(data), [data]);
  const claimedSet = useMemo(() => new Set(data.claimedAchievements), [data.claimedAchievements]);

  const unlockedCount = useMemo(
    () => ACHIEVEMENTS.filter((a) => getAchievementProgress(a, snapshot) >= a.goal).length,
    [snapshot],
  );
  const visible = cat === 'All' ? ACHIEVEMENTS : ACHIEVEMENTS.filter((a) => a.category === cat);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 1080, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`btn btn-sm ${cat === c ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setCat(c)}
            >
              {t.categories[c] ?? c}
            </button>
          ))}
        </div>
        <div className="stat-pill" style={{ color: 'var(--forest-light)' }}>
          <Award size={15} aria-hidden="true" />
          <span dir="ltr">
            {unlockedCount} / {ACHIEVEMENTS.length}
          </span>{' '}
          {t.unlocked}
        </div>
      </div>

      <div className="grid-3">
        {visible.map((a) => {
          const current = getAchievementProgress(a, snapshot);
          const pct = Math.min(100, Math.round((current / a.goal) * 100));
          const isUnlocked = current >= a.goal;
          const isClaimed = claimedSet.has(a.id);
          const color = RARITY_COLORS[a.rarity];

          return (
            <div
              key={a.id}
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                borderColor: isUnlocked ? color : 'var(--border)',
                opacity: isUnlocked ? 1 : 0.85,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div
                  aria-hidden="true"
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    display: 'grid',
                    placeItems: 'center',
                    background: 'var(--bg-card-soft)',
                    border: `1px solid ${isUnlocked ? color : 'var(--border)'}`,
                    color,
                  }}
                >
                  <Award size={20} />
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color }}>{a.rarity.toUpperCase()}</span>
              </div>

              <div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>{a.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{a.description}</div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                  <span style={{ color: 'var(--text-soft)' }}>
                    {Math.min(current, a.goal)} / {a.goal}
                  </span>
                  <span style={{ fontWeight: 600 }}>{pct}%</span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  style={{ height: 7, borderRadius: 999, background: 'rgba(255,255,255,0.09)', overflow: 'hidden' }}
                >
                  <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 999 }} />
                </div>
              </div>

              {isClaimed ? (
                <button className="btn btn-secondary btn-sm" disabled>
                  <Check size={13} aria-hidden="true" /> {t.claimed} (+{a.rewardCoins})
                </button>
              ) : isUnlocked ? (
                <button className="btn btn-gold btn-sm" onClick={() => claimAchievement(a.id)}>
                  <Coins size={13} aria-hidden="true" /> {t.claim} +{a.rewardCoins}
                </button>
              ) : (
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', paddingTop: 4 }}>
                  {t.reward}: +{a.rewardCoins}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
