import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Code2,
  Droplets,
  Dumbbell,
  Flame,
  Heart,
  Music,
  PenLine,
  Plus,
  Shield,
  Target,
  Trash2,
  Wind,
  type LucideIcon,
} from 'lucide-react';
import { useForestStore } from '../../store/useForestStore';
import { localDateKey } from '../../lib/economy';
import { getViewStrings } from '../../services/i18nViews';

const ICON_MAP: Record<string, LucideIcon> = {
  book: BookOpen,
  shield: Shield,
  dumbbell: Dumbbell,
  pen: PenLine,
  wind: Wind,
  droplets: Droplets,
  code: Code2,
  target: Target,
  heart: Heart,
  music: Music,
};

const HABIT_ICON_KEYS = Object.keys(ICON_MAP);
const HABIT_COLORS = ['#69dbb2', '#f2cc5a', '#7db8f5', '#d7a1f9', '#f5a57d', '#f7b2c4'];

function renderHabitIcon(key: string): React.ReactNode {
  const Icon = ICON_MAP[key] ?? Target;
  return <Icon size={18} aria-hidden="true" />;
}

export const HabitsView: React.FC = () => {
  const { data, addHabit, toggleHabitToday, deleteHabit } = useForestStore();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('book');
  const [color, setColor] = useState(HABIT_COLORS[0]);
  const [weeklyGoal, setWeeklyGoal] = useState(5);

  const t = getViewStrings(data.settings.language).habits;
  const locale = data.settings.language === 'ar' ? 'ar' : data.settings.language === 'fr' ? 'fr-FR' : 'en-US';
  const habits = data.habits ?? [];
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { key: localDateKey(d), label: d.toLocaleDateString(locale, { weekday: 'short' }).slice(0, 2) };
  });
  const todayKey = localDateKey();

  const handleAdd = () => {
    if (!name.trim()) return;
    addHabit({ name: name.trim(), icon, color, weeklyGoal });
    setName('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 980, margin: '0 auto' }}>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 16, fontWeight: 600 }}>{t.heading}</div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            className="input"
            style={{ flex: 1, minWidth: 220 }}
            placeholder={t.placeholder}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          />
          <select
            className="input"
            style={{ width: 130 }}
            value={weeklyGoal}
            onChange={(e) => setWeeklyGoal(Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <option key={n} value={n}>
                {n}
                {t.perWeek}
              </option>
            ))}
          </select>
          <button className="btn btn-primary btn-sm" onClick={handleAdd}>
            <Plus size={14} aria-hidden="true" /> {t.addHabit}
          </button>
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {HABIT_ICON_KEYS.map((key) => (
              <button
                key={key}
                aria-label={key}
                onClick={() => setIcon(key)}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  display: 'grid',
                  placeItems: 'center',
                  background: icon === key ? 'rgba(105,219,178,0.22)' : 'var(--bg-elevated)',
                  border: `1px solid ${icon === key ? 'var(--forest-light)' : 'var(--border)'}`,
                  color: icon === key ? 'var(--forest-light)' : 'var(--text-soft)',
                }}
              >
                {renderHabitIcon(key)}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 5 }}>
            {HABIT_COLORS.map((c) => (
              <button
                key={c}
                aria-label={c}
                onClick={() => setColor(c)}
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  background: c,
                  border: color === c ? '2px solid #fff' : '2px solid transparent',
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {habits.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
            {t.empty}
          </div>
        ) : (
          habits.map((h) => {
            const doneThisWeek = last7Days.filter((d) => h.completedDates.includes(d.key)).length;
            const doneToday = h.completedDates.includes(todayKey);
            return (
              <div
                key={h.id}
                className="card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                  flexWrap: 'wrap',
                  padding: '14px 18px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 200 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      display: 'grid',
                      placeItems: 'center',
                      color: h.color,
                      background: 'var(--bg-card-soft)',
                      border: `1px solid ${h.color}`,
                    }}
                  >
                    {renderHabitIcon(h.icon)}
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600 }}>{h.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                      <span dir="ltr">
                        {doneThisWeek} / {h.weeklyGoal}
                      </span>{' '}
                      {t.thisWeek}
                      <span>•</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: 'var(--gold)' }}>
                        <Flame size={12} aria-hidden="true" /> {h.completedDates.length} {t.total}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  {last7Days.map((d) => {
                    const checked = h.completedDates.includes(d.key);
                    const isToday = d.key === todayKey;
                    return (
                      <button
                        key={d.key}
                        onClick={() => toggleHabitToday(h.id, d.key)}
                        title={d.key}
                        style={{
                          width: 34,
                          height: 40,
                          borderRadius: 10,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 2,
                          background: checked ? h.color : 'var(--bg-elevated)',
                          color: checked ? '#052017' : 'var(--text-muted)',
                          border: `1px solid ${isToday ? 'var(--gold)' : checked ? h.color : 'var(--border)'}`,
                          fontSize: 10,
                          fontWeight: 600,
                        }}
                      >
                        <span>{d.label}</span>
                        {checked && <Check size={12} strokeWidth={3} aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <button
                    className={`btn btn-sm ${doneToday ? 'btn-secondary' : 'btn-primary'}`}
                    onClick={() => toggleHabitToday(h.id, todayKey)}
                  >
                    {doneToday ? t.doneToday : t.checkIn}
                  </button>
                  <button
                    className="icon-btn"
                    aria-label={h.name}
                    style={{ width: 32, height: 32 }}
                    onClick={() => deleteHabit(h.id)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
