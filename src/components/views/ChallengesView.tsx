import React from 'react';
import { Check, Coins, Trophy } from 'lucide-react';
import { useForestStore } from '../../store/useForestStore';
import { CHALLENGES } from '../../data/catalog';
import { evaluateChallengeProgress, getChallengePeriodKey } from '../../lib/economy';
import { getViewStrings } from '../../services/i18nViews';

export const ChallengesView: React.FC = () => {
  const { data, claimChallenge } = useForestStore();
  const t = getViewStrings(data.settings.language).challenges;

  const renderGroup = (period: 'daily' | 'monthly', title: string, subtitle: string) => {
    const items = CHALLENGES.filter((c) => c.period === period);
    const periodKey = getChallengePeriodKey(period);
    const claimedIds = data.claimedChallenges[periodKey] ?? [];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 600 }}>{title}</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{subtitle}</div>
        </div>
        <div className="grid-3">
          {items.map((c) => {
            const current = evaluateChallengeProgress(c, data.sessions);
            const pct = Math.min(100, Math.round((current / c.goal) * 100));
            const isClaimed = claimedIds.includes(c.id);
            const isDone = current >= c.goal;
            return (
              <div
                key={c.id}
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  borderColor: isDone && !isClaimed ? 'var(--gold)' : 'var(--border)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      display: 'grid',
                      placeItems: 'center',
                      background: isDone ? 'rgba(242,204,90,0.18)' : 'var(--bg-card-soft)',
                      color: isDone ? 'var(--gold)' : 'var(--forest-light)',
                    }}
                  >
                    <Trophy size={18} />
                  </div>
                  <span className="stat-pill gold" style={{ padding: '4px 10px', fontSize: 12 }}>
                    <Coins size={12} /> +{c.rewardCoins}
                  </span>
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{c.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{c.description}</div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                    <span style={{ color: 'var(--text-soft)' }}>
                      {Math.min(current, c.goal)} / {c.goal}
                    </span>
                    <span style={{ fontWeight: 600 }}>{pct}%</span>
                  </div>
                  <div style={{ height: 8, borderRadius: 999, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${pct}%`,
                        borderRadius: 999,
                        background: isDone ? 'var(--gold)' : 'var(--forest-light)',
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </div>
                </div>
                {isClaimed ? (
                  <button className="btn btn-secondary btn-sm" disabled>
                    <Check size={14} aria-hidden="true" /> {t.claimed}
                  </button>
                ) : isDone ? (
                  <button className="btn btn-gold btn-sm" onClick={() => claimChallenge(c.id)}>
                    {t.claimReward}
                  </button>
                ) : (
                  <button className="btn btn-secondary btn-sm" disabled>
                    {t.inProgress}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26, maxWidth: 1080, margin: '0 auto' }}>
      {renderGroup('daily', t.dailyTitle, t.dailyDesc)}
      {renderGroup('monthly', t.monthlyTitle, t.monthlyDesc)}
    </div>
  );
};
