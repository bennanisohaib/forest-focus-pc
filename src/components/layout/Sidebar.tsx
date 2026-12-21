import React, { useMemo } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CheckSquare,
  Clock,
  Monitor,
  Repeat,
  Settings,
  Shield,
  ShoppingBag,
  Trees,
  Trophy,
  Wind,
  type LucideIcon,
} from 'lucide-react';
import type { NavTab } from '../../types/forest';
import { useForestStore } from '../../store/useForestStore';
import { CHALLENGES } from '../../data/catalog';
import { ACHIEVEMENTS } from '../../data/achievements';
import { buildProgressSnapshot, getAchievementProgress } from '../../services/achievementService';
import { getDictionary } from '../../services/i18n';
import { evaluateChallengeProgress, getChallengePeriodKey } from '../../lib/economy';

const NAV_ITEMS: Array<{ id: NavTab; icon: LucideIcon }> = [
  { id: 'timer', icon: Clock },
  { id: 'tasks', icon: CheckSquare },
  { id: 'habits', icon: Repeat },
  { id: 'forest', icon: Trees },
  { id: 'screentime', icon: Monitor },
  { id: 'stats', icon: BarChart3 },
  { id: 'journal', icon: BookOpen },
  { id: 'achievements', icon: Award },
  { id: 'shop', icon: ShoppingBag },
  { id: 'challenges', icon: Trophy },
  { id: 'mindful', icon: Wind },
  { id: 'guard', icon: Shield },
  { id: 'settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const activeTab = useForestStore((s) => s.activeTab);
  const setActiveTab = useForestStore((s) => s.setActiveTab);
  const data = useForestStore((s) => s.data);
  const timerStatus = useForestStore((s) => s.timer.status);

  const dict = getDictionary(data.settings.language);

  const hasClaimableChallenge = useMemo(
    () =>
      CHALLENGES.some((c) => {
        const key = getChallengePeriodKey(c.period);
        if ((data.claimedChallenges[key] ?? []).includes(c.id)) return false;
        return evaluateChallengeProgress(c, data.sessions) >= c.goal;
      }),
    [data.claimedChallenges, data.sessions],
  );

  const hasClaimableAchievement = useMemo(() => {
    const claimed = new Set(data.claimedAchievements);
    const snap = buildProgressSnapshot(data);
    return ACHIEVEMENTS.some((a) => !claimed.has(a.id) && getAchievementProgress(a, snap) >= a.goal);
  }, [data]);

  return (
    <nav className="sidebar" aria-label="Main navigation" style={{ overflowY: 'auto' }}>
      <div className="brand-mark">
        <div className="brand-badge" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L19 12H14.5L17.5 17H6.5L9.5 12H5L12 2Z" fill="#fcf6e4" />
            <rect x="10.8" y="17" width="2.4" height="4.5" rx="1" fill="#f2cc5a" />
          </svg>
        </div>
        <div>
          <div className="brand-title">Forest</div>
          <div className="brand-sub">{dict.brandSub}</div>
        </div>
      </div>

      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            className={`nav-btn ${isActive ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
            aria-current={isActive ? 'page' : undefined}
            style={{ padding: '9px 12px', fontSize: 13 }}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{dict.nav[item.id]}</span>
            {item.id === 'challenges' && hasClaimableChallenge && (
              <span className="nav-dot" aria-label="Reward available" />
            )}
            {item.id === 'achievements' && hasClaimableAchievement && (
              <span className="nav-dot" aria-label="Reward available" />
            )}
            {item.id === 'timer' && timerStatus === 'running' && (
              <span
                className="nav-dot"
                aria-label="Session running"
                style={{ background: '#69dbb2', boxShadow: '0 0 8px #69dbb2' }}
              />
            )}
          </button>
        );
      })}

      <div className="sidebar-footer">
        <div className="card-soft" style={{ padding: '10px 12px' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{dict.offlineLabel}</div>
          <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--forest-light)' }}>
            {data.settings.screenTimeEnabled ? dict.trackerOn : dict.trackerPaused}
          </div>
        </div>
      </div>
    </nav>
  );
};
