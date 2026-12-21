import React, { useState } from 'react';
import { Check, Play, Plus, Trash2 } from 'lucide-react';
import { useForestStore } from '../../store/useForestStore';
import { getViewStrings } from '../../services/i18nViews';

const PRIORITY_COLORS = {
  high: '#e0635a',
  medium: '#f2cc5a',
  low: '#69dbb2',
};

export const TasksView: React.FC = () => {
  const { data, addTask, toggleTaskDone, deleteTask, startTaskFocus } = useForestStore();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [tagId, setTagId] = useState(data.selectedTagId || data.tags[0]?.id || 'study');
  const [estimated, setEstimated] = useState(2);

  const t = getViewStrings(data.settings.language).tasks;
  const tasks = data.tasks ?? [];
  const activeCount = tasks.filter((item) => !item.done).length;
  const doneCount = tasks.filter((item) => item.done).length;

  const handleAdd = () => {
    if (!title.trim()) return;
    addTask({ title: title.trim(), priority, tagId, estimatedPomodoros: estimated });
    setTitle('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 960, margin: '0 auto' }}>
      <div className="grid-3">
        <div className="card-soft">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.active}</div>
          <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{activeCount}</div>
        </div>
        <div className="card-soft">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.completed}</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--forest-light)', marginTop: 4 }}>{doneCount}</div>
        </div>
        <div className="card-soft">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.rewardPerTask}</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--gold)', marginTop: 4 }}>{t.coinsVal}</div>
        </div>
      </div>

      <div className="card" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          className="input"
          style={{ flex: 1, minWidth: 220 }}
          placeholder={t.placeholder}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        />
        <select
          className="input"
          style={{ width: 125 }}
          value={priority}
          onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
        >
          <option value="high">{t.high}</option>
          <option value="medium">{t.medium}</option>
          <option value="low">{t.low}</option>
        </select>
        <select className="input" style={{ width: 130 }} value={tagId} onChange={(e) => setTagId(e.target.value)}>
          {data.tags.map((tg) => (
            <option key={tg.id} value={tg.id}>
              {tg.name}
            </option>
          ))}
        </select>
        <select className="input" style={{ width: 120 }} value={estimated} onChange={(e) => setEstimated(Number(e.target.value))}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option key={n} value={n}>
              {n} {t.pomEst}
            </option>
          ))}
        </select>
        <button className="btn btn-primary btn-sm" onClick={handleAdd}>
          <Plus size={14} aria-hidden="true" /> {t.addTask}
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {tasks.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
            {t.empty}
          </div>
        ) : (
          tasks.map((task) => {
            const tag = data.tags.find((tg) => tg.id === task.tagId);
            const prioLabel = task.priority === 'high' ? t.high : task.priority === 'low' ? t.low : t.medium;
            return (
              <div
                key={task.id}
                className="card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '12px 16px',
                  opacity: task.done ? 0.6 : 1,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: 1 }}>
                  <button
                    aria-label={task.title}
                    onClick={() => toggleTaskDone(task.id)}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 8,
                      border: `2px solid ${task.done ? 'var(--forest-light)' : PRIORITY_COLORS[task.priority]}`,
                      background: task.done ? 'var(--forest-light)' : 'transparent',
                      color: '#052017',
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {task.done && <Check size={14} strokeWidth={3} aria-hidden="true" />}
                  </button>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        textDecoration: task.done ? 'line-through' : 'none',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {task.title}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      <span style={{ color: PRIORITY_COLORS[task.priority], fontWeight: 600 }}>{prioLabel}</span>
                      {' • '}
                      {tag?.name ?? ''}
                      {' • '}
                      <span dir="ltr">
                        {task.completedPomodoros}/{task.estimatedPomodoros}
                      </span>{' '}
                      {t.pomEst}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {!task.done && (
                    <button className="btn btn-primary btn-sm" onClick={() => startTaskFocus(task.id)}>
                      <Play size={12} fill="currentColor" aria-hidden="true" /> {t.focusBtn}
                    </button>
                  )}
                  <button
                    className="icon-btn"
                    aria-label={task.title}
                    style={{ width: 32, height: 32 }}
                    onClick={() => deleteTask(task.id)}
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
