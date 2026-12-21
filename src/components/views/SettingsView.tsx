import React, { useState } from 'react';
import { Download, ExternalLink, Plus, RefreshCw, RotateCcw, Upload, X } from 'lucide-react';
import { useForestStore } from '../../store/useForestStore';
import { TAG_COLORS } from '../../data/catalog';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { formatSessionsCsv, triggerCsvDownload } from '../../services/exportService';
import { getDictionary } from '../../services/i18n';
import { getViewStrings } from '../../services/i18nViews';
import type { Language, UpdateCheckResult } from '../../types/forest';

export const SettingsView: React.FC = () => {
  const { data, updateSettings, addTag, deleteTag, replaceData, resetAllData } = useForestStore();
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0]);
  const [statusMsg, setStatusMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateResult, setUpdateResult] = useState<UpdateCheckResult | null>(null);

  const dict = getDictionary(data.settings.language);
  const s = dict.settings;
  const u = getViewStrings(data.settings.language).updates;

  const handleCheckUpdates = async () => {
    if (!window.forestAPI) return;
    setCheckingUpdate(true);
    setUpdateResult(null);
    try {
      const repo = (data.settings.githubRepo ?? '').trim();
      const res = await window.forestAPI.checkUpdates(repo);
      setUpdateResult(res);
    } finally {
      setCheckingUpdate(false);
    }
  };

  const flash = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleExport = async () => {
    if (!window.forestAPI) return;
    const ok = await window.forestAPI.exportBackup(data);
    if (ok) flash(s.exportedJson);
  };

  const handleExportSessionsCsv = () => {
    const csv = formatSessionsCsv(data.sessions, data.tags);
    triggerCsvDownload(`forest-sessions-${new Date().toISOString().slice(0, 10)}.csv`, csv);
    flash(s.exportedCsv);
  };

  const handleImport = async () => {
    if (!window.forestAPI) return;
    const imported = await window.forestAPI.importBackup();
    if (imported) {
      replaceData(imported);
      flash(s.restoredJson);
    }
  };

  const toggleItems = [
    { key: 'strictMode', title: s.strictMode, desc: s.strictModeDesc },
    { key: 'autoFocusAfterBreak', title: s.autoFocus, desc: s.autoFocusDesc },
    { key: 'screenTimeEnabled', title: s.screenTime, desc: s.screenTimeDesc },
    { key: 'soundEffects', title: s.soundEffects, desc: s.soundEffectsDesc },
    { key: 'notifications', title: s.notifications, desc: s.notificationsDesc },
    { key: 'minimizeToTray', title: s.minimizeToTray, desc: s.minimizeToTrayDesc },
    { key: 'launchAtStartup', title: s.launchAtStartup, desc: s.launchAtStartupDesc },
  ] as const;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 820, margin: '0 auto' }}>
      {statusMsg && (
        <div
          role="status"
          className="card-soft"
          style={{ borderColor: 'var(--forest-light)', color: 'var(--forest-light)', fontSize: 13 }}
        >
          {statusMsg}
        </div>
      )}

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontSize: 16, fontWeight: 600 }}>{s.appearanceHeading}</div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>{dict.common.theme}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.themeDesc}</div>
          </div>
          <div className="segmented">
            <button
              className={data.settings.theme === 'dark' ? 'active' : ''}
              onClick={() => updateSettings({ theme: 'dark' })}
            >
              {dict.common.darkTheme}
            </button>
            <button
              className={data.settings.theme === 'light' ? 'active' : ''}
              onClick={() => updateSettings({ theme: 'light' })}
            >
              {dict.common.lightTheme}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>{dict.common.language}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.langDesc}</div>
          </div>
          <select
            id="settings-language"
            name="language"
            aria-label={dict.common.language}
            className="input"
            style={{ width: 170, padding: '6px 10px' }}
            value={data.settings.language}
            onChange={(e) => updateSettings({ language: e.target.value as Language })}
          >
            <option value="en">English</option>
            <option value="fr">Français</option>
            <option value="ar">العربية (RTL)</option>
          </select>
        </div>

        {toggleItems.map((item) => {
          const val = Boolean(data.settings[item.key]);
          return (
            <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{item.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.desc}</div>
              </div>
              <button
                role="switch"
                aria-checked={val}
                aria-label={item.title}
                className={`toggle ${val ? 'on' : ''}`}
                onClick={() => updateSettings({ [item.key]: !val })}
              />
            </div>
          );
        })}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>{s.dailyGoal}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.dailyGoalDesc}</div>
          </div>
          <select
            id="settings-daily-goal"
            name="dailyGoalMinutes"
            aria-label={s.dailyGoal}
            className="input"
            style={{ width: 130, padding: '6px 10px' }}
            value={data.settings.dailyGoalMinutes}
            onChange={(e) => updateSettings({ dailyGoalMinutes: Number(e.target.value) })}
          >
            {[30, 60, 90, 120, 180, 240, 300, 360].map((m) => (
              <option key={m} value={m}>
                {m} {s.minutes}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>{s.breakDuration}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.breakDurationDesc}</div>
          </div>
          <select
            id="settings-break-duration"
            name="breakMinutes"
            aria-label={s.breakDuration}
            className="input"
            style={{ width: 130, padding: '6px 10px' }}
            value={data.settings.breakMinutes}
            onChange={(e) => updateSettings({ breakMinutes: Number(e.target.value) })}
          >
            {[3, 5, 10, 15, 20].map((m) => (
              <option key={m} value={m}>
                {m} {s.minutes}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 16, fontWeight: 600 }}>{s.tagsHeading}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {data.tags.map((t) => (
            <span key={t.id} className="stat-pill" style={{ padding: '5px 10px 5px 12px', fontSize: 13 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: t.color }} />
              {t.name}
              {data.tags.length > 1 && (
                <button
                  aria-label={`${dict.common.delete} ${t.name}`}
                  onClick={() => deleteTag(t.id)}
                  style={{ color: 'var(--text-muted)', display: 'grid', placeItems: 'center' }}
                >
                  <X size={13} aria-hidden="true" />
                </button>
              )}
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            className="input"
            style={{ flex: 1, minWidth: 180 }}
            placeholder={s.newTagPlaceholder}
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newTagName.trim()) {
                addTag(newTagName, newTagColor);
                setNewTagName('');
              }
            }}
          />
          <div style={{ display: 'flex', gap: 4 }}>
            {TAG_COLORS.map((c) => (
              <button
                key={c}
                aria-label={c}
                onClick={() => setNewTagColor(c)}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  background: c,
                  border: newTagColor === c ? '2px solid #fff' : '2px solid transparent',
                }}
              />
            ))}
          </div>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              if (newTagName.trim()) {
                addTag(newTagName, newTagColor);
                setNewTagName('');
              }
            }}
          >
            <Plus size={14} aria-hidden="true" /> {s.addTag}
          </button>
        </div>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 16, fontWeight: 600 }}>{s.backupHeading}</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.backupDesc}</div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-secondary btn-sm" onClick={handleExport}>
            <Download size={14} aria-hidden="true" /> {s.exportJson}
          </button>
          <button
            className="btn btn-secondary btn-sm"
            onClick={handleExportSessionsCsv}
            disabled={data.sessions.length === 0}
          >
            <Download size={14} aria-hidden="true" /> {s.exportSessionsCsv}
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleImport} disabled={!window.forestAPI}>
            <Upload size={14} aria-hidden="true" /> {s.importJson}
          </button>
          <button className="btn btn-danger btn-sm" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={14} aria-hidden="true" /> {s.resetData}
          </button>
        </div>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 16, fontWeight: 600 }}>{u.heading}</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.desc}</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            id="settings-github-repo"
            name="githubRepo"
            className="input"
            style={{ flex: 1, minWidth: 220 }}
            dir="ltr"
            placeholder={u.repoPlaceholder}
            value={data.settings.githubRepo ?? ''}
            onChange={(e) => updateSettings({ githubRepo: e.target.value })}
          />
          <button
            className="btn btn-primary btn-sm"
            onClick={() => void handleCheckUpdates()}
            disabled={checkingUpdate || !window.forestAPI}
          >
            <RefreshCw size={14} aria-hidden="true" />
            {checkingUpdate ? u.checking : u.checkBtn}
          </button>
        </div>
        {updateResult && (
          <div className="card-soft" style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div>
              <strong>{u.currentVersion}:</strong> <span dir="ltr">v{updateResult.currentVersion}</span>
              {' • '}
              {updateResult.status === 'up_to_date' && (
                <span style={{ color: 'var(--forest-light)' }}>{u.upToDate}</span>
              )}
              {updateResult.status === 'update_available' && (
                <span style={{ color: 'var(--gold)' }}>
                  {u.updateAvailable}: <span dir="ltr">v{updateResult.latestVersion}</span>
                </span>
              )}
              {(updateResult.status === 'offline' || updateResult.status === 'error') && (
                <span style={{ color: 'var(--danger)' }}>{updateResult.message}</span>
              )}
            </div>
            {updateResult.status === 'update_available' && updateResult.url && (
              <button
                className="btn btn-gold btn-sm"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => void window.forestAPI?.openRelease(updateResult.url!)}
              >
                <ExternalLink size={13} aria-hidden="true" /> {u.openRelease}
              </button>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmReset}
        title={s.resetConfirmTitle}
        description={s.resetConfirmDesc}
        confirmLabel={s.resetData}
        cancelLabel={dict.common.cancel}
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          setConfirmReset(false);
          void resetAllData();
          flash(s.resetDone);
        }}
      />
    </div>
  );
};
