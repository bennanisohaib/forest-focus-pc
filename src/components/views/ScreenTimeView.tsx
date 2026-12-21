import React, { useMemo, useState } from 'react';
import { Download, Globe, Laptop, ListFilter, Monitor, Pause, Play, Plus, Search, Trash2, X } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useForestStore } from '../../store/useForestStore';
import { aggregateScreenTime, classifyEntry } from '../../services/screenTimeService';
import { formatActivityLogsCsv, triggerCsvDownload } from '../../services/exportService';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { getDictionary } from '../../services/i18n';
import { localDateKey } from '../../lib/economy';
import type { ScreenTimeCategory } from '../../types/forest';

const CAT_COLORS: Record<ScreenTimeCategory, string> = {
  productive: '#69dbb2',
  neutral: '#7db8f5',
  distracting: '#e0635a',
};

const CAT_LABELS: Record<ScreenTimeCategory, string> = {
  productive: 'Productive',
  neutral: 'Neutral',
  distracting: 'Distracting',
};

function fmtSec(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${rem}s`;
  return `${rem}s`;
}

export const ScreenTimeView: React.FC = () => {
  const { data, liveWindow, updateSettings, setCategoryOverride, addCategoryRule, deleteCategoryRule, clearScreenTime } = useForestStore();
  const [range, setRange] = useState<'today' | 'week' | 'all'>('today');
  const [subTab, setSubTab] = useState<'apps' | 'sites' | 'tabs' | 'logs' | 'rules'>('logs');
  const [logSearch, setLogSearch] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [ruleLabel, setRuleLabel] = useState('');
  const [rulePattern, setRulePattern] = useState('');
  const [ruleCategory, setRuleCategory] = useState<ScreenTimeCategory>('productive');
  const st = getDictionary(data.settings.language).screenTime;
  const cm = getDictionary(data.settings.language).common;
  const catLabels: Record<ScreenTimeCategory, string> = {
    productive: st.productive,
    neutral: st.neutral,
    distracting: st.distracting,
  };

  const filteredEntries = useMemo(() => {
    const today = localDateKey();
    if (range === 'today') return data.screenTime.filter((e) => e.date === today);
    if (range === 'week') {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 6);
      const cutoffKey = localDateKey(cutoff);
      return data.screenTime.filter((e) => e.date >= cutoffKey);
    }
    return data.screenTime;
  }, [data.screenTime, range]);

  const filteredLogs = useMemo(() => {
    const today = localDateKey();
    const q = logSearch.toLowerCase().trim();
    const logs = data.activityLog ?? [];
    return logs.filter((l) => {
      if (range === 'today' && l.date !== today) return false;
      if (range === 'week') {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - 6);
        if (l.date < localDateKey(cutoff)) return false;
      }
      if (!q) return true;
      return (
        l.where.toLowerCase().includes(q) ||
        l.what.toLowerCase().includes(q) ||
        (l.siteName ?? '').toLowerCase().includes(q)
      );
    });
  }, [data.activityLog, range, logSearch]);

  const exportLogsCsv = () => {
    const csv = formatActivityLogsCsv(filteredLogs, fmtSec);
    triggerCsvDownload(`forest-activity-log-${localDateKey()}.csv`, csv);
  };

  const agg = useMemo(
    () => aggregateScreenTime(filteredEntries, data.categoryOverrides, data.categoryRules ?? []),
    [filteredEntries, data.categoryOverrides, data.categoryRules],
  );

  const todayLogsForTimeline = useMemo(() => {
    const today = localDateKey();
    return (data.activityLog ?? []).filter((l) => l.date === today);
  }, [data.activityLog]);

  const productivityScore =
    agg.totalSeconds > 0
      ? Math.round(((agg.byCategory.productive + agg.byCategory.neutral * 0.4) / agg.totalSeconds) * 100)
      : 0;

  const pieData = (['productive', 'neutral', 'distracting'] as ScreenTimeCategory[])
    .map((c) => ({ name: CAT_LABELS[c], value: Math.round(agg.byCategory[c] / 60 * 10) / 10, color: CAT_COLORS[c] }))
    .filter((d) => d.value > 0);

  const cycleCategory = (current: ScreenTimeCategory): ScreenTimeCategory =>
    current === 'productive' ? 'neutral' : current === 'neutral' ? 'distracting' : 'productive';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 1080, margin: '0 auto' }}>
      {/* Live Tracker Header */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, padding: '14px 18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 10,
              height: 10,
              flexShrink: 0,
              borderRadius: '50%',
              background: data.settings.screenTimeEnabled ? '#69dbb2' : '#8c7d70',
              boxShadow: data.settings.screenTimeEnabled ? '0 0 10px #69dbb2' : 'none',
            }}
          />
          <div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>
              {data.settings.screenTimeEnabled ? st.activeTitle : st.pausedTitle}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {liveWindow
                ? `${st.lastActive}: ${liveWindow.processName}${liveWindow.isBrowser ? ` — ${liveWindow.windowTitle}` : ''}`
                : st.idleHint}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className={`btn btn-sm ${data.settings.screenTimeEnabled ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => updateSettings({ screenTimeEnabled: !data.settings.screenTimeEnabled })}
          >
            {data.settings.screenTimeEnabled ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
            {data.settings.screenTimeEnabled ? cm.pause : cm.resume}
          </button>
          <button className="btn btn-danger btn-sm" onClick={() => setConfirmClear(true)}>
            <Trash2 size={13} aria-hidden="true" /> {cm.clear}
          </button>
        </div>
      </div>

      {/* ActivityWatch-Style Visual 24-Hour Color-Coded Timeline */}
      <div className="card" style={{ padding: '14px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{st.timelineTitle}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{st.timelineHint}</div>
        </div>
        <div style={{ position: 'relative', height: 28, borderRadius: 8, background: 'var(--bg-elevated)', border: '1px solid var(--border)', overflow: 'hidden' }}>
          {todayLogsForTimeline.map((l) => {
            const sd = new Date(l.startedAt);
            const startMin = sd.getHours() * 60 + sd.getMinutes() + sd.getSeconds() / 60;
            const widthMin = Math.max(4, l.seconds / 60);
            const leftPct = (startMin / 1440) * 100;
            const widthPct = Math.min(100 - leftPct, (widthMin / 1440) * 100);
            const cat = classifyEntry(
              l.siteName ? `site:${l.siteName}` : l.where.toLowerCase(),
              l.where,
              l.isBrowser,
              l.siteName,
              data.categoryOverrides,
              data.categoryRules ?? [],
              l.what,
            );
            return (
              <div
                key={l.id}
                title={`${sd.toLocaleTimeString()} • ${l.where}${l.siteName ? ` (${l.siteName})` : ''} — ${l.what} (${fmtSec(l.seconds)})`}
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${leftPct}%`,
                  width: `${Math.max(0.4, widthPct)}%`,
                  background: CAT_COLORS[cat],
                  opacity: 0.9,
                }}
              />
            );
          })}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
          <span>00:00</span>
          <span>04:00</span>
          <span>08:00</span>
          <span>12:00</span>
          <span>16:00</span>
          <span>20:00</span>
          <span>24:00</span>
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div className="segmented" style={{ flexWrap: 'wrap' }}>
          <button className={range === 'today' ? 'active' : ''} onClick={() => setRange('today')}>{cm.today}</button>
          <button className={range === 'week' ? 'active' : ''} onClick={() => setRange('week')}>{cm.week}</button>
          <button className={range === 'all' ? 'active' : ''} onClick={() => setRange('all')}>{cm.allTime}</button>
        </div>
        <div className="segmented" style={{ flexWrap: 'wrap' }}>
          <button className={subTab === 'logs' ? 'active' : ''} onClick={() => setSubTab('logs')}>
            {st.logsTab} ({filteredLogs.length})
          </button>
          <button className={subTab === 'apps' ? 'active' : ''} onClick={() => setSubTab('apps')}>
            {st.appsTab} ({agg.apps.length})
          </button>
          <button className={subTab === 'sites' ? 'active' : ''} onClick={() => setSubTab('sites')}>
            {st.sitesTab} ({agg.sites.length})
          </button>
          <button className={subTab === 'tabs' ? 'active' : ''} onClick={() => setSubTab('tabs')}>
            {st.tabsTab} ({agg.tabs.length})
          </button>
          <button className={subTab === 'rules' ? 'active' : ''} onClick={() => setSubTab('rules')}>
            {st.rulesTab} ({(data.categoryRules ?? []).length})
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid-4">
        <div className="card-soft">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{st.totalTracked}</div>
          <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{fmtSec(agg.totalSeconds)}</div>
        </div>
        <div className="card-soft">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{st.productivityScore}</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--forest-light)', marginTop: 4 }}>{productivityScore}%</div>
        </div>
        <div className="card-soft">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{st.topApp}</div>
          <div style={{ fontSize: 18, fontWeight: 700, marginTop: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {agg.apps[0]?.name ?? '—'}
          </div>
        </div>
        <div className="card-soft">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{st.topSite}</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--gold)', marginTop: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {agg.sites[0]?.siteName ?? '—'}
          </div>
        </div>
      </div>

      {/* Breakdown Grid */}
      <div className="grid-3" style={{ alignItems: 'start' }}>
        {/* Pie Chart */}
        <div className="card" style={{ height: 300, display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>{st.timeQuality}</div>
          {pieData.length === 0 ? (
            <div style={{ flex: 1, display: 'grid', placeItems: 'center', fontSize: 13, color: 'var(--text-muted)', textAlign: 'center' }}>
              Keep working — tracked apps & browser tabs appear here automatically.
            </div>
          ) : (
            <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" innerRadius={44} outerRadius={72} paddingAngle={3}>
                    {pieData.map((d, i) => (
                      <Cell key={i} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v: number) => [`${v} min`, 'Time']}
                    contentStyle={{
                      background: '#0d3327',
                      border: '1px solid rgba(105,219,178,0.28)',
                      borderRadius: 12,
                      color: '#fcf6e4',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', justifyContent: 'space-around', fontSize: 12, marginTop: 4 }}>
                {(['productive', 'neutral', 'distracting'] as ScreenTimeCategory[]).map((c) => (
                  <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: CAT_COLORS[c] }} />
                    <span>{catLabels[c]}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* List Panel */}
        <div className="card span-2-desktop" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
              {subTab === 'logs' ? (
                <ListFilter size={16} color="#69dbb2" />
              ) : subTab === 'apps' ? (
                <Laptop size={16} color="#69dbb2" />
              ) : subTab === 'sites' ? (
                <Globe size={16} color="#f2cc5a" />
              ) : (
                <Monitor size={16} color="#7db8f5" />
              )}
              {subTab === 'logs'
                ? st.logHeading
                : subTab === 'apps'
                  ? st.appsTab
                  : subTab === 'sites'
                    ? st.sitesTab
                    : subTab === 'rules'
                      ? st.rulesTab
                      : st.tabsTab}
            </div>
            {subTab === 'logs' ? (
              <button className="btn btn-secondary btn-sm" onClick={exportLogsCsv} disabled={filteredLogs.length === 0}>
                <Download size={13} aria-hidden="true" /> {cm.exportCsv}
              </button>
            ) : (
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{st.changeCategoryHint}</span>
            )}
          </div>

          {subTab === 'logs' && (
            <>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', insetInlineStart: 12, top: 11, color: 'var(--text-muted)' }} aria-hidden="true" />
                <input
                  className="input"
                  style={{ paddingInlineStart: 34, paddingTop: 7, paddingBottom: 7, fontSize: 13 }}
                  placeholder={st.filterPlaceholder}
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                />
              </div>
              {filteredLogs.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                  {st.emptyLogs}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 380, overflowY: 'auto' }}>
                  {filteredLogs.slice(0, 120).map((log) => {
                    const startStr = new Date(log.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                    const endStr = new Date(log.endedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                    return (
                      <div key={log.id} className="card-soft" style={{ padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {log.what}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                            <strong style={{ color: 'var(--forest-light)' }}>{st.when}:</strong>{' '}
                            <span dir="ltr">
                              {log.date} {startStr} → {endStr}
                            </span>
                            {'  •  '}
                            <strong style={{ color: 'var(--gold)' }}>{st.where}:</strong> {log.where}
                            {log.siteName ? ` (${log.siteName})` : ''}
                            {log.inFocusSession && (
                              <span style={{ marginInlineStart: 8, color: '#69dbb2', fontWeight: 600 }}>{st.inFocus}</span>
                            )}
                          </div>
                        </div>
                        <span className="stat-pill" style={{ padding: '4px 10px', fontSize: 12, flexShrink: 0 }}>
                          {fmtSec(log.seconds)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {subTab === 'apps' && (
            agg.apps.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                No app activity recorded yet for this range.
              </div>
            ) : (
              agg.apps.slice(0, 25).map((item) => {
                const pct = agg.totalSeconds > 0 ? Math.round((item.seconds / agg.totalSeconds) * 100) : 0;
                return (
                  <div key={item.key} className="card-soft" style={{ padding: '10px 14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>
                        {item.name} {item.isBrowser && <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>(Browser)</span>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <button
                          onClick={() => setCategoryOverride(item.key, cycleCategory(item.category))}
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            padding: '2px 9px',
                            borderRadius: 999,
                            color: CAT_COLORS[item.category],
                            border: `1px solid ${CAT_COLORS[item.category]}`,
                          }}
                        >
                          {CAT_LABELS[item.category]}
                        </button>
                        <strong style={{ fontSize: 13, minWidth: 62, textAlign: 'right' }}>{fmtSec(item.seconds)}</strong>
                      </div>
                    </div>
                    <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.08)', marginTop: 8, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${Math.max(2, pct)}%`, background: CAT_COLORS[item.category], borderRadius: 999 }} />
                    </div>
                  </div>
                );
              })
            )
          )}

          {subTab === 'sites' && (
            agg.sites.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                Open Chrome, Edge, Brave, or Firefox to see websites tracked automatically.
              </div>
            ) : (
              agg.sites.slice(0, 25).map((item) => {
                const browserTotal = agg.sites.reduce((a, b) => a + b.seconds, 0);
                const pct = browserTotal > 0 ? Math.round((item.seconds / browserTotal) * 100) : 0;
                return (
                  <div key={item.key} className="card-soft" style={{ padding: '10px 14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{item.siteName}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <button
                          onClick={() => setCategoryOverride(item.key, cycleCategory(item.category))}
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            padding: '2px 9px',
                            borderRadius: 999,
                            color: CAT_COLORS[item.category],
                            border: `1px solid ${CAT_COLORS[item.category]}`,
                          }}
                        >
                          {CAT_LABELS[item.category]}
                        </button>
                        <strong style={{ fontSize: 13, minWidth: 62, textAlign: 'right' }}>{fmtSec(item.seconds)}</strong>
                      </div>
                    </div>
                    <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.08)', marginTop: 8, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${Math.max(2, pct)}%`, background: CAT_COLORS[item.category], borderRadius: 999 }} />
                    </div>
                  </div>
                );
              })
            )
          )}

          {subTab === 'rules' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Create ActivityWatch-style regex rules to auto-categorize apps, websites, or tab titles.
              </div>
              <div className="grid-3" style={{ gap: 8 }}>
                <input className="input" placeholder="Label (e.g. Coding Docs)" value={ruleLabel} onChange={(e) => setRuleLabel(e.target.value)} />
                <input className="input" placeholder="Regex pattern (e.g. github|docs|vite)" value={rulePattern} onChange={(e) => setRulePattern(e.target.value)} />
                <div style={{ display: 'flex', gap: 6 }}>
                  <select className="input" value={ruleCategory} onChange={(e) => setRuleCategory(e.target.value as ScreenTimeCategory)}>
                    <option value="productive">Productive</option>
                    <option value="neutral">Neutral</option>
                    <option value="distracting">Distracting</option>
                  </select>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      if (!rulePattern.trim()) return;
                      addCategoryRule({
                        label: ruleLabel.trim() || rulePattern.trim(),
                        pattern: rulePattern.trim(),
                        category: ruleCategory,
                      });
                      setRuleLabel('');
                      setRulePattern('');
                    }}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {(data.categoryRules ?? []).map((r) => (
                  <div key={r.id} className="card-soft" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px' }}>
                    <div style={{ fontSize: 13 }}>
                      <strong>{r.label}</strong>{' '}
                      <code style={{ fontSize: 11, color: 'var(--text-muted)' }}>/{r.pattern}/i</code>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: CAT_COLORS[r.category] }}>{CAT_LABELS[r.category]}</span>
                      <button className="icon-btn" style={{ width: 26, height: 26 }} onClick={() => deleteCategoryRule(r.id)}>
                        <X size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {subTab === 'tabs' && (
            agg.tabs.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                No browser tabs recorded yet. Switch to Chrome/Edge/Firefox and tabs will appear here!
              </div>
            ) : (
              agg.tabs.slice(0, 30).map((item) => (
                <div key={item.key} className="card-soft" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '10px 14px' }}>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.tabTitle}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      {item.browser} • {item.siteName}
                    </div>
                  </div>
                  <strong style={{ fontSize: 13, color: CAT_COLORS[item.category], flexShrink: 0 }}>{fmtSec(item.seconds)}</strong>
                </div>
              ))
            )
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title={st.clearConfirmTitle}
        description={st.clearConfirmDesc}
        confirmLabel={cm.clear}
        cancelLabel={cm.cancel}
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          setConfirmClear(false);
          clearScreenTime();
        }}
      />
    </div>
  );
};
