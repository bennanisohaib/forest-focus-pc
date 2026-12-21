import React, { useState } from 'react';
import { Clock, Plus, RefreshCw, Shield, Trash2, X } from 'lucide-react';
import { useForestStore } from '../../store/useForestStore';
import { getViewStrings } from '../../services/i18nViews';
import type { RunningAppInfo } from '../../types/forest';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const FocusGuardView: React.FC = () => {
  const {
    data,
    addAllowlistApp,
    removeAllowlistApp,
    addTimeGuardRule,
    updateTimeGuardRule,
    deleteTimeGuardRule,
    updateSettings,
  } = useForestStore();

  const [newApp, setNewApp] = useState('');
  const [runningApps, setRunningApps] = useState<RunningAppInfo[]>([]);
  const [loadingApps, setLoadingApps] = useState(false);

  // Time Guard form
  const [ruleName, setRuleName] = useState('');
  const [ruleStart, setRuleStart] = useState('21:00');
  const [ruleEnd, setRuleEnd] = useState('23:00');
  const [ruleDays, setRuleDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [ruleApps, setRuleApps] = useState('steam, Discord');
  const g = getViewStrings(data.settings.language).guard;

  const scanRunningApps = async () => {
    if (!window.forestAPI) return;
    setLoadingApps(true);
    try {
      const list = await window.forestAPI.listRunningApps();
      setRunningApps(list);
    } finally {
      setLoadingApps(false);
    }
  };

  const handleAddRule = () => {
    if (!ruleName.trim()) return;
    addTimeGuardRule({
      name: ruleName.trim(),
      enabled: true,
      days: ruleDays,
      startTime: ruleStart,
      endTime: ruleEnd,
      blockedApps: ruleApps
        .split(',')
        .map((a) => a.trim().replace(/\.exe$/i, ''))
        .filter(Boolean),
    });
    setRuleName('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 1020, margin: '0 auto' }}>
      {/* Deep Focus Allowlist */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Shield size={20} color="#69dbb2" />
            <div>
              <div style={{ fontSize: 16, fontWeight: 600 }}>{g.allowlistTitle}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{g.allowlistDesc}</div>
            </div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={scanRunningApps} disabled={loadingApps}>
            <RefreshCw size={13} aria-hidden="true" />
            {loadingApps ? g.scanning : g.scanApps}
          </button>
        </div>

        <div className="card-soft" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 16, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{g.graceTitle}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{g.graceDesc}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              type="range"
              min={5}
              max={30}
              step={5}
              value={data.settings.gracePeriodSeconds}
              onChange={(e) => updateSettings({ gracePeriodSeconds: Number(e.target.value) })}
              style={{ width: 140, accentColor: '#69dbb2' }}
            />
            <span style={{ fontSize: 14, fontWeight: 600, minWidth: 34 }}>{data.settings.gracePeriodSeconds}s</span>
          </div>
        </div>

        {/* Add manually */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          <input
            className="input"
            placeholder={g.processPlaceholder}
            value={newApp}
            onChange={(e) => setNewApp(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                addAllowlistApp(newApp);
                setNewApp('');
              }
            }}
          />
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              addAllowlistApp(newApp);
              setNewApp('');
            }}
          >
            <Plus size={14} aria-hidden="true" /> {g.addBtn}
          </button>
        </div>

        {/* Allowlist chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {data.allowlist.map((proc) => (
            <span
              key={proc}
              className="stat-pill"
              style={{ padding: '5px 10px 5px 12px', fontSize: 12, borderColor: 'var(--border-strong)' }}
            >
              {proc}
              <button
                onClick={() => removeAllowlistApp(proc)}
                style={{ color: 'var(--text-muted)', display: 'grid', placeItems: 'center' }}
                title="Remove from allowlist"
              >
                <X size={13} />
              </button>
            </span>
          ))}
        </div>

        {/* Scanned running apps */}
        {runningApps.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
              Currently open Windows apps (click to add to Allowlist):
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {runningApps.map((app) => {
                const already = data.allowlist.some((a) => a.toLowerCase() === app.processName.toLowerCase());
                return (
                  <button
                    key={app.processName}
                    className={`btn btn-sm ${already ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => addAllowlistApp(app.processName)}
                    disabled={already}
                  >
                    {already ? '✓ ' : '+ '}
                    {app.processName}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Time Guard Schedules */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <Clock size={20} color="#f2cc5a" />
          <div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>{g.schedulesTitle}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{g.schedulesDesc}</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
          {data.timeGuardRules.map((rule) => (
            <div key={rule.id} className="card-soft" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>
                  {rule.name}{' '}
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400 }}>
                    ({rule.startTime} – {rule.endTime})
                  </span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  Days: {rule.days.map((d) => DAY_LABELS[d]).join(', ')} • Guarded: {rule.blockedApps.join(', ')}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  className={`toggle ${rule.enabled ? 'on' : ''}`}
                  onClick={() => updateTimeGuardRule({ ...rule, enabled: !rule.enabled })}
                />
                <button className="icon-btn" style={{ width: 32, height: 32 }} onClick={() => deleteTimeGuardRule(rule.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Create new rule */}
        <div className="card-soft" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{g.newRule}</div>
          <div className="grid-3" style={{ gap: 10 }}>
            <input className="input" placeholder={g.rulePlaceholder} value={ruleName} onChange={(e) => setRuleName(e.target.value)} />
            <input className="input" type="time" value={ruleStart} onChange={(e) => setRuleStart(e.target.value)} />
            <input className="input" type="time" value={ruleEnd} onChange={(e) => setRuleEnd(e.target.value)} />
          </div>
          <input className="input" placeholder={g.blockedPlaceholder} value={ruleApps} onChange={(e) => setRuleApps(e.target.value)} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', gap: 4 }}>
              {DAY_LABELS.map((label, idx) => {
                const active = ruleDays.includes(idx);
                return (
                  <button
                    key={label}
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '4px 9px', fontSize: 11 }}
                    onClick={() =>
                      setRuleDays((prev) => (prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx].sort()))
                    }
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <button className="btn btn-primary btn-sm" onClick={handleAddRule}>
              <Plus size={14} aria-hidden="true" /> {g.createRule}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
