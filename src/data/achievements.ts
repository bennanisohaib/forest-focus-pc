import type { AchievementDefinition, ForestData } from '../types/forest';
import { calculateStreaks } from '../lib/economy';

export const ACHIEVEMENTS: AchievementDefinition[] = [
  // Planting (7)
  { id: 'plant-1', category: 'Planting', rarity: 'Bronze', title: 'First Seed', description: 'Plant your very first healthy tree', goal: 1, rewardCoins: 15, icon: '🌱' },
  { id: 'plant-5', category: 'Planting', rarity: 'Bronze', title: 'Small Patch', description: 'Plant 5 healthy trees', goal: 5, rewardCoins: 25, icon: '🌿' },
  { id: 'plant-15', category: 'Planting', rarity: 'Silver', title: 'Woodland Keeper', description: 'Plant 15 healthy trees', goal: 15, rewardCoins: 50, icon: '🌲' },
  { id: 'plant-50', category: 'Planting', rarity: 'Gold', title: 'Forest Guardian', description: 'Plant 50 healthy trees', goal: 50, rewardCoins: 120, icon: '🌳' },
  { id: 'plant-100', category: 'Planting', rarity: 'Emerald', title: 'Century Grove', description: 'Plant 100 healthy trees', goal: 100, rewardCoins: 250, icon: '🏞️' },
  { id: 'plant-250', category: 'Planting', rarity: 'Legendary', title: 'Ancient Ecosystem', description: 'Plant 250 healthy trees', goal: 250, rewardCoins: 500, icon: '🌍' },
  { id: 'plant-500', category: 'Planting', rarity: 'Legendary', title: 'World Forest Legend', description: 'Plant 500 healthy trees', goal: 500, rewardCoins: 1000, icon: '🌌' },

  // Time (6)
  { id: 'time-60', category: 'Time', rarity: 'Bronze', title: 'Focused Hour', description: 'Reach 60 total minutes of focus', goal: 60, rewardCoins: 20, icon: '⏱️' },
  { id: 'time-300', category: 'Time', rarity: 'Silver', title: 'Five Hours Deep', description: 'Reach 5 hours (300m) of total focus', goal: 300, rewardCoins: 45, icon: '⌛' },
  { id: 'time-1000', category: 'Time', rarity: 'Gold', title: 'Master of Minutes', description: 'Reach 1,000 total focus minutes', goal: 1000, rewardCoins: 120, icon: '🎯' },
  { id: 'time-2000', category: 'Time', rarity: 'Emerald', title: 'Deep Architect', description: 'Reach 2,000 total focus minutes', goal: 2000, rewardCoins: 200, icon: '🏛️' },
  { id: 'time-3000', category: 'Time', rarity: 'Emerald', title: 'Fifty-Hour Flow', description: 'Accumulate 50 hours of focus', goal: 3000, rewardCoins: 260, icon: '💎' },
  { id: 'marathon-120', category: 'Time', rarity: 'Gold', title: 'Marathon Mind', description: 'Complete a single session of 90+ minutes', goal: 90, rewardCoins: 80, icon: '🏔️' },

  // Streaks (4)
  { id: 'streak-3', category: 'Streaks', rarity: 'Bronze', title: 'Spark of Habit', description: 'Maintain a 3-day focus streak', goal: 3, rewardCoins: 30, icon: '🔥' },
  { id: 'streak-7', category: 'Streaks', rarity: 'Silver', title: 'One Full Week', description: 'Maintain a 7-day focus streak', goal: 7, rewardCoins: 70, icon: '📅' },
  { id: 'streak-14', category: 'Streaks', rarity: 'Gold', title: 'Fortnight Flow', description: 'Maintain a 14-day focus streak', goal: 14, rewardCoins: 140, icon: '✨' },
  { id: 'streak-30', category: 'Streaks', rarity: 'Legendary', title: 'Monthly Legend', description: 'Maintain a 30-day focus streak', goal: 30, rewardCoins: 350, icon: '👑' },

  // Deep Focus (4)
  { id: 'deep-1', category: 'Deep Focus', rarity: 'Bronze', title: 'Shield Up', description: 'Complete 1 Deep Focus session', goal: 1, rewardCoins: 20, icon: '🛡️' },
  { id: 'deep-10', category: 'Deep Focus', rarity: 'Silver', title: 'Distraction Slayer', description: 'Complete 10 Deep Focus sessions', goal: 10, rewardCoins: 65, icon: '⚔️' },
  { id: 'deep-25', category: 'Deep Focus', rarity: 'Emerald', title: 'Iron Will', description: 'Complete 25 Deep Focus sessions', goal: 25, rewardCoins: 150, icon: '🏰' },
  { id: 'deep-50', category: 'Deep Focus', rarity: 'Legendary', title: 'Unbreakable Focus', description: 'Complete 50 Deep Focus sessions', goal: 50, rewardCoins: 300, icon: '🔱' },

  // Collection (4)
  { id: 'collect-species-5', category: 'Collection', rarity: 'Silver', title: 'Botanist', description: 'Unlock 5 different tree species', goal: 5, rewardCoins: 40, icon: '🌺' },
  { id: 'collect-species-10', category: 'Collection', rarity: 'Emerald', title: 'Grand Arboretum', description: 'Unlock 10 different tree species', goal: 10, rewardCoins: 120, icon: '🎋' },
  { id: 'collect-lands-3', category: 'Collection', rarity: 'Gold', title: 'World Traveler', description: 'Unlock 3 different land styles', goal: 3, rewardCoins: 75, icon: '🗺️' },
  { id: 'collect-sounds-4', category: 'Collection', rarity: 'Silver', title: 'Soundscaper', description: 'Own all 4 ambient sound tracks', goal: 4, rewardCoins: 60, icon: '🎧' },

  // Mindful (2)
  { id: 'mindful-5', category: 'Mindful', rarity: 'Bronze', title: 'Deep Breath', description: 'Spend 5 minutes in Mindful Space', goal: 5, rewardCoins: 20, icon: '🌬️' },
  { id: 'mindful-30', category: 'Mindful', rarity: 'Gold', title: 'Zen Master', description: 'Spend 30 minutes in Mindful Space', goal: 30, rewardCoins: 90, icon: '🧘' },

  // Screen Time (6)
  { id: 'screen-60', category: 'Screen Time', rarity: 'Bronze', title: 'Self-Aware', description: 'Track 60 minutes of screen time', goal: 60, rewardCoins: 20, icon: '📊' },
  { id: 'screen-300', category: 'Screen Time', rarity: 'Silver', title: 'Time Detective', description: 'Track 5 hours of screen time', goal: 300, rewardCoins: 50, icon: '🕵️' },
  { id: 'screen-logs-25', category: 'Screen Time', rarity: 'Silver', title: 'Detailed Logger', description: 'Record 25 distinct activity log entries', goal: 25, rewardCoins: 45, icon: '🧾' },
  { id: 'screen-logs-100', category: 'Screen Time', rarity: 'Gold', title: 'Digital Archivist', description: 'Record 100 distinct activity log entries', goal: 100, rewardCoins: 110, icon: '📚' },
  { id: 'screen-logs-250', category: 'Screen Time', rarity: 'Emerald', title: 'Data Historian', description: 'Record 250 distinct activity log entries', goal: 250, rewardCoins: 200, icon: '🗂️' },
  { id: 'screen-rules-3', category: 'Screen Time', rarity: 'Silver', title: 'Rule Architect', description: 'Create 3 custom regex category rules', goal: 3, rewardCoins: 45, icon: '⚙️' },

  // Journal (3)
  { id: 'journal-3', category: 'Journal', rarity: 'Bronze', title: 'First Reflection', description: 'Write notes on 3 focus sessions', goal: 3, rewardCoins: 20, icon: '✍️' },
  { id: 'journal-10', category: 'Journal', rarity: 'Silver', title: 'Mindful Writer', description: 'Write notes on 10 focus sessions', goal: 10, rewardCoins: 55, icon: '📓' },
  { id: 'journal-30', category: 'Journal', rarity: 'Gold', title: 'Chronicle Keeper', description: 'Write notes on 30 focus sessions', goal: 30, rewardCoins: 120, icon: '📖' },

  // Habits (4)
  { id: 'habit-create-3', category: 'Habits', rarity: 'Bronze', title: 'Routine Builder', description: 'Create 3 daily or weekly habits', goal: 3, rewardCoins: 25, icon: '🔁' },
  { id: 'habit-check-7', category: 'Habits', rarity: 'Bronze', title: 'First Check-Ins', description: 'Log 7 total habit completions', goal: 7, rewardCoins: 35, icon: '✅' },
  { id: 'habit-check-30', category: 'Habits', rarity: 'Silver', title: 'Steady Momentum', description: 'Log 30 total habit completions', goal: 30, rewardCoins: 85, icon: '💪' },
  { id: 'habit-check-100', category: 'Habits', rarity: 'Gold', title: 'Habit Master', description: 'Log 100 total habit completions', goal: 100, rewardCoins: 200, icon: '🏅' },

  // Tasks (4)
  { id: 'task-create-5', category: 'Tasks', rarity: 'Bronze', title: 'Planner', description: 'Create 5 focus tasks', goal: 5, rewardCoins: 20, icon: '📝' },
  { id: 'task-done-5', category: 'Tasks', rarity: 'Bronze', title: 'Getting Things Done', description: 'Complete 5 focus tasks', goal: 5, rewardCoins: 35, icon: '☑️' },
  { id: 'task-done-25', category: 'Tasks', rarity: 'Silver', title: 'Task Crusher', description: 'Complete 25 focus tasks', goal: 25, rewardCoins: 95, icon: '🚀' },
  { id: 'task-done-100', category: 'Tasks', rarity: 'Emerald', title: 'Execution Engine', description: 'Complete 100 focus tasks', goal: 100, rewardCoins: 240, icon: '⚡' },

  // Special (6)
  { id: 'special-early', category: 'Special', rarity: 'Silver', title: 'Early Bird', description: 'Complete a session before 8:00 AM', goal: 1, rewardCoins: 45, icon: '🌅' },
  { id: 'special-night', category: 'Special', rarity: 'Silver', title: 'Night Owl', description: 'Complete a session after 10:00 PM', goal: 1, rewardCoins: 45, icon: '🦉' },
  { id: 'special-weekend', category: 'Special', rarity: 'Bronze', title: 'Weekend Warrior', description: 'Complete a session on Saturday or Sunday', goal: 1, rewardCoins: 30, icon: '⛺' },
  { id: 'special-coins-500', category: 'Special', rarity: 'Gold', title: 'Coin Collector', description: 'Hold 500 coins in your wallet', goal: 500, rewardCoins: 100, icon: '🪙' },
  { id: 'special-coins-1000', category: 'Special', rarity: 'Emerald', title: 'Coin Tycoon', description: 'Hold 1,000 coins in your wallet', goal: 1000, rewardCoins: 200, icon: '💰' },
  { id: 'special-tags-8', category: 'Special', rarity: 'Bronze', title: 'Master Organizer', description: 'Create at least 8 custom focus tags', goal: 8, rewardCoins: 30, icon: '🏷️' },
];

export function evaluateAchievementProgress(achievement: AchievementDefinition, data: ForestData): number {
  const completed = data.sessions.filter((s) => s.status === 'completed');
  const habits = data.habits ?? [];
  const tasks = data.tasks ?? [];
  const rules = data.categoryRules ?? [];

  switch (achievement.id) {
    case 'plant-1':
    case 'plant-5':
    case 'plant-15':
    case 'plant-50':
    case 'plant-100':
    case 'plant-250':
    case 'plant-500':
      return completed.length;
    case 'time-60':
    case 'time-300':
    case 'time-1000':
    case 'time-2000':
    case 'time-3000':
      return Math.floor(completed.reduce((acc, s) => acc + s.elapsedSeconds, 0) / 60);
    case 'marathon-120':
      return completed.reduce((max, s) => Math.max(max, Math.floor(s.elapsedSeconds / 60)), 0);
    case 'streak-3':
    case 'streak-7':
    case 'streak-14':
    case 'streak-30':
      return calculateStreaks(data.sessions).best;
    case 'deep-1':
    case 'deep-10':
    case 'deep-25':
    case 'deep-50':
      return completed.filter((s) => s.deepFocus).length;
    case 'collect-species-5':
    case 'collect-species-10':
      return data.ownedSpecies.length;
    case 'collect-lands-3':
      return data.ownedLands.length;
    case 'collect-sounds-4':
      return data.ownedSounds.length;
    case 'mindful-5':
    case 'mindful-30':
      return Math.floor(data.mindfulMinutes);
    case 'screen-60':
    case 'screen-300':
      return Math.floor(data.screenTime.reduce((acc, e) => acc + e.seconds, 0) / 60);
    case 'screen-logs-25':
    case 'screen-logs-100':
    case 'screen-logs-250':
      return (data.activityLog ?? []).length;
    case 'screen-rules-3':
      return rules.length;
    case 'journal-3':
    case 'journal-10':
    case 'journal-30':
      return data.sessions.filter((s) => s.note.trim().length > 0).length;
    case 'habit-create-3':
      return habits.length;
    case 'habit-check-7':
    case 'habit-check-30':
    case 'habit-check-100':
      return habits.reduce((acc, h) => acc + h.completedDates.length, 0);
    case 'task-create-5':
      return tasks.length;
    case 'task-done-5':
    case 'task-done-25':
    case 'task-done-100':
      return tasks.filter((t) => t.done).length;
    case 'special-early':
      return completed.some((s) => new Date(s.endedAt).getHours() < 8) ? 1 : 0;
    case 'special-night':
      return completed.some((s) => new Date(s.endedAt).getHours() >= 22) ? 1 : 0;
    case 'special-weekend':
      return completed.some((s) => {
        const d = new Date(s.endedAt).getDay();
        return d === 0 || d === 6;
      }) ? 1 : 0;
    case 'special-coins-500':
    case 'special-coins-1000':
      return data.coins;
    case 'special-tags-8':
      return data.tags.length;
    default:
      return 0;
  }
}

export const RARITY_COLORS: Record<AchievementDefinition['rarity'], string> = {
  Bronze: '#cd7f32',
  Silver: '#c0cbd6',
  Gold: '#f2cc5a',
  Emerald: '#69dbb2',
  Legendary: '#e695ff',
};
