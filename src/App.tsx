import React, { Suspense, lazy, useEffect } from 'react';
import { Coins, Flame, Moon, Sun, Target } from 'lucide-react';
import { Sidebar } from './components/layout/Sidebar';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { PageSkeleton } from './components/common/PageSkeleton';
import { TimerView } from './components/views/TimerView';
import { TasksView } from './components/views/TasksView';
import { HabitsView } from './components/views/HabitsView';
import { JournalView } from './components/views/JournalView';
import { ChallengesView } from './components/views/ChallengesView';
import { MindfulSpaceView } from './components/views/MindfulSpaceView';
import { FocusGuardView } from './components/views/FocusGuardView';
import { SettingsView } from './components/views/SettingsView';
import { useForestStore } from './store/useForestStore';
import { calculateStreaks, localDateKey } from './lib/economy';
import { getDictionary } from './services/i18n';
import { audioEngine } from './lib/audioEngine';
import type { NavTab } from './types/forest';

const ForestView = lazy(() =>
  import('./components/views/ForestView').then((m) => ({ default: m.ForestView })),
);
const ScreenTimeView = lazy(() =>
  import('./components/views/ScreenTimeView').then((m) => ({ default: m.ScreenTimeView })),
);
const StatsView = lazy(() =>
  import('./components/views/StatsView').then((m) => ({ default: m.StatsView })),
);
const AchievementsView = lazy(() =>
  import('./components/views/AchievementsView').then((m) => ({ default: m.AchievementsView })),
);
const ShopView = lazy(() =>
  import('./components/views/ShopView').then((m) => ({ default: m.ShopView })),
);

const TAB_ORDER: NavTab[] = [
  'timer',
  'tasks',
  'habits',
  'forest',
  'screentime',
  'stats',
  'journal',
  'achievements',
  'shop',
  'challenges',
];

export const App: React.FC = () => {
  const {
    hydrated,
    data,
    activeTab,
    setActiveTab,
    hydrate,
    tickTimer,
    handleActiveWindow,
    recordScreenTimeTick,
    toggleTheme,
  } = useForestStore();

  useEffect(() => {
    void hydrate();
    return () => audioEngine.dispose();
  }, [hydrate]);

  useEffect(() => {
    const id = window.setInterval(() => tickTimer(), 1000);
    return () => clearInterval(id);
  }, [tickTimer]);

  useEffect(() => {
    if (!window.forestAPI) return;
    const unsubWin = window.forestAPI.onActiveWindow((info) => {
      handleActiveWindow(info.processName, info.allowed);
    });
    const unsubScreen = window.forestAPI.onScreenTimeTick((tick) => {
      recordScreenTimeTick(tick);
    });
    return () => {
      unsubWin();
      unsubScreen();
    };
  }, [handleActiveWindow, recordScreenTimeTick]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.ctrlKey || e.altKey || e.shiftKey) return;
      const num = e.key === '0' ? 9 : parseInt(e.key, 10) - 1;
      if (!Number.isNaN(num) && num >= 0 && num < TAB_ORDER.length) {
        e.preventDefault();
        setActiveTab(TAB_ORDER[num]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setActiveTab]);

  if (!hydrated) {
    return (
      <div style={{ height: '100%', display: 'grid', placeItems: 'center', background: '#051a13', color: '#fcf6e4' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#69dbb2' }}>Forest</div>
          <div style={{ fontSize: 13, opacity: 0.65, marginTop: 4 }}>Loading local workspace...</div>
        </div>
      </div>
    );
  }

  const dict = getDictionary(data.settings.language);
  const streaks = calculateStreaks(data.sessions);
  const todayKey = localDateKey();
  const todayMinutes = Math.floor(
    data.sessions
      .filter((s) => s.status === 'completed' && localDateKey(new Date(s.endedAt)) === todayKey)
      .reduce((acc, s) => acc + s.elapsedSeconds, 0) / 60,
  );
  const goalMinutes = Math.max(15, data.settings.dailyGoalMinutes || 120);

  const renderView = () => {
    switch (activeTab) {
      case 'timer':
        return <TimerView />;
      case 'tasks':
        return <TasksView />;
      case 'habits':
        return <HabitsView />;
      case 'forest':
        return <ForestView />;
      case 'screentime':
        return <ScreenTimeView />;
      case 'stats':
        return <StatsView />;
      case 'journal':
        return <JournalView />;
      case 'achievements':
        return <AchievementsView />;
      case 'shop':
        return <ShopView />;
      case 'challenges':
        return <ChallengesView />;
      case 'mindful':
        return <MindfulSpaceView />;
      case 'guard':
        return <FocusGuardView />;
      case 'settings':
        return <SettingsView />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <header className="topbar">
          <h1 className="topbar-title">{dict.titles[activeTab]}</h1>
          <div className="topbar-pills">
            <div className="stat-pill" aria-label="Daily focus goal">
              <Target size={15} color="#69dbb2" aria-hidden="true" />
              <span dir="ltr">
                {todayMinutes} / {goalMinutes}m
              </span>
            </div>
            <div className="stat-pill" aria-label="Current streak">
              <Flame size={15} color="#f08a4b" aria-hidden="true" />
              {streaks.current}d
            </div>
            <div className="stat-pill gold" aria-label="Coins balance">
              <Coins size={15} aria-hidden="true" />
              {data.coins}
            </div>
            <button
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${data.settings.theme === 'dark' ? dict.common.lightTheme : dict.common.darkTheme}`}
            >
              {data.settings.theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            </button>
          </div>
        </header>
        <main className="content-scroll">
          <ErrorBoundary>
            <Suspense fallback={<PageSkeleton />}>{renderView()}</Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
};
