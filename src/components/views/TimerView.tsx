import React, { useState } from 'react';
import {
  AlertTriangle,
  Coffee,
  Pause,
  Play,
  Shield,
  Square,
  Volume2,
  X,
  CheckCircle2,
  Skull,
} from 'lucide-react';
import { useForestStore } from '../../store/useForestStore';
import { AMBIENT_TRACKS, getSpeciesById, TREE_SPECIES } from '../../data/catalog';
import { formatDuration } from '../../lib/economy';
import { getDictionary } from '../../services/i18n';
import { TreeArt } from '../trees/TreeArt';

const PRESET_MINUTES = [10, 15, 25, 45, 60, 90, 120];

export const TimerView: React.FC = () => {
  const {
    data,
    timer,
    lastCompletedSession,
    lastWitheredSession,
    setTimerMode,
    setTargetMinutes,
    setDeepFocus,
    setTimerNote,
    setSelectedSpecies,
    setSelectedTagId,
    setAmbientVolume,
    startTimer,
    pauseTimer,
    resumeTimer,
    giveUpTimer,
    completeTimer,
    dismissSessionModal,
    startBreak,
    skipBreak,
    updateSessionNote,
    updateSettings,
  } = useForestStore();

  const [showGiveUpConfirm, setShowGiveUpConfirm] = useState(false);
  const [showSpeciesPicker, setShowSpeciesPicker] = useState(false);
  const [showSoundMixer, setShowSoundMixer] = useState(false);
  const [modalNote, setModalNote] = useState('');

  const species = getSpeciesById(data.selectedSpecies);
  const selectedTag = data.tags.find((t) => t.id === data.selectedTagId) ?? data.tags[0];
  const dict = getDictionary(data.settings.language);
  const t = dict.timer;

  const isActive = timer.status === 'running' || timer.status === 'paused';
  const targetSeconds = timer.targetMinutes * 60;
  const displaySeconds =
    timer.status === 'break'
      ? timer.breakRemainingSeconds
      : timer.mode === 'countdown'
        ? Math.max(0, targetSeconds - timer.elapsedSeconds)
        : timer.elapsedSeconds;

  const progress =
    timer.status === 'break'
      ? 1
      : timer.mode === 'countdown'
        ? isActive
          ? Math.min(1, timer.elapsedSeconds / Math.max(1, targetSeconds))
          : 0.92
        : Math.min(1, timer.elapsedSeconds / 3600);

  const ringRadius = 152;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    timer.status === 'break'
      ? 0
      : ringCircumference * (1 - (isActive ? progress : timer.mode === 'countdown' ? timer.targetMinutes / 120 : 0.25));

  const activeSoundsCount = Object.values(data.settings.ambientVolumes).filter((v) => v > 0).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: 900, margin: '0 auto', gap: 18 }}>
      {/* Deep Focus Grace Warning Banner */}
      {timer.distractedApp && (
        <div
          className="card-soft"
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            borderColor: 'rgba(224, 99, 90, 0.6)',
            background: 'var(--danger-soft)',
          }}
        >
          <AlertTriangle size={20} color="#e0635a" />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 14, color: '#e0635a' }}>
              Switched to {timer.distractedApp} — return to your focus apps!
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
              Your tree will wither in <strong>{timer.graceRemainingSeconds}s</strong> unless you return.
            </div>
          </div>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => window.forestAPI?.focusWindow()}
          >
            Back to Forest
          </button>
        </div>
      )}

      {/* Mode Switcher */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <div className="segmented">
          <button
            className={timer.mode === 'countdown' ? 'active' : ''}
            onClick={() => setTimerMode('countdown')}
            disabled={isActive || timer.status === 'break'}
          >
            {t.countdown}
          </button>
          <button
            className={timer.mode === 'stopwatch' ? 'active' : ''}
            onClick={() => setTimerMode('stopwatch')}
            disabled={isActive || timer.status === 'break'}
          >
            {t.stopwatch}
          </button>
        </div>

        <button
          className={`btn btn-sm ${timer.deepFocus ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setDeepFocus(!timer.deepFocus)}
          disabled={isActive || timer.status === 'break'}
        >
          <Shield size={14} aria-hidden="true" />
          {t.deepFocus} {timer.deepFocus ? `ON (${data.allowlist.length})` : 'OFF'}
        </button>

        <button
          className={`btn btn-sm ${activeSoundsCount > 0 ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setShowSoundMixer((v) => !v)}
        >
          <Volume2 size={14} aria-hidden="true" />
          {t.sounds} {activeSoundsCount > 0 ? `(${activeSoundsCount})` : ''}
        </button>
      </div>

      {/* Inline Sound Mixer Drawer */}
      {showSoundMixer && (
        <div className="card" style={{ width: '100%', maxWidth: 640, padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Ambient Soundscape Mixer</div>
            <button className="icon-btn" style={{ width: 28, height: 28 }} onClick={() => setShowSoundMixer(false)}>
              <X size={14} />
            </button>
          </div>
          <div className="grid-2" style={{ gap: 12 }}>
            {AMBIENT_TRACKS.map((track) => {
              const owned = data.ownedSounds.includes(track.id);
              const vol = data.settings.ambientVolumes[track.id] ?? 0;
              return (
                <div key={track.id} className="card-soft" style={{ padding: '10px 12px', opacity: owned ? 1 : 0.55 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>
                    <span>{track.name}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                      {owned ? `${Math.round(vol * 100)}%` : 'Locked'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    disabled={!owned}
                    value={vol}
                    onChange={(e) => setAmbientVolume(track.id, parseFloat(e.target.value))}
                    style={{ width: '100%', accentColor: track.color }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Circular Dial */}
      <div style={{ position: 'relative', width: 'min(340px, 84vw)', aspectRatio: '1 / 1', display: 'grid', placeItems: 'center', marginTop: 4 }}>
        <svg viewBox="0 0 340 340" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)', position: 'absolute', inset: 0 }}>
          <circle
            cx="170"
            cy="170"
            r={ringRadius}
            fill="none"
            stroke="rgba(105, 219, 178, 0.14)"
            strokeWidth="12"
          />
          <circle
            cx="170"
            cy="170"
            r={ringRadius}
            fill="none"
            stroke={timer.status === 'break' ? '#f2cc5a' : timer.distractedApp ? '#e0635a' : '#69dbb2'}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={ringCircumference}
            strokeDashoffset={ringOffset}
            style={{ transition: 'stroke-dashoffset 0.5s ease, stroke 0.25s ease' }}
          />
        </svg>

        <button
          onClick={() => !isActive && timer.status !== 'break' && setShowSpeciesPicker(true)}
          aria-label={t.chooseTree}
          style={{
            width: '78%',
            height: '78%',
            borderRadius: '50%',
            background: 'radial-gradient(circle at 50% 35%, rgba(81,163,135,0.28), rgba(13,51,39,0.9))',
            border: '1px solid var(--border)',
            display: 'grid',
            placeItems: 'center',
            boxShadow: 'inset 0 0 40px rgba(105,219,178,0.12)',
            cursor: isActive ? 'default' : 'pointer',
          }}
        >
          {timer.status === 'break' ? (
            <div style={{ textAlign: 'center' }}>
              <Coffee size={58} color="#f2cc5a" style={{ marginBottom: 10 }} />
              <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--gold)' }}>Rest Break</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Breathe & stretch</div>
            </div>
          ) : (
            <TreeArt
              speciesId={data.selectedSpecies}
              progress={isActive ? progress : 0.95}
              size={188}
              animate={timer.status === 'running'}
            />
          )}
        </button>
      </div>

      {/* Countdown Time Readout */}
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 'clamp(38px, 8vw, 54px)', fontWeight: 600, letterSpacing: '-1.5px', lineHeight: 1 }}>
          {formatDuration(displaySeconds)}
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>
          {timer.status === 'paused'
            ? `${t.pausedStatus} • ${formatDuration(timer.pauseRemainingSeconds)}`
            : timer.status === 'break'
              ? t.breatheStretch
              : timer.status === 'running'
                ? `${t.growingStatus} ${species.name}${timer.deepFocus ? ` • ${t.deepFocus}` : ''}`
                : `${species.name} • ${t.idleHint}`}
        </div>
      </div>

      {/* Duration Slider & Presets (idle + countdown only) */}
      {!isActive && timer.status === 'idle' && timer.mode === 'countdown' && (
        <div style={{ width: '100%', maxWidth: 540, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input
            type="range"
            min={5}
            max={120}
            step={5}
            value={timer.targetMinutes}
            onChange={(e) => setTargetMinutes(Number(e.target.value))}
            style={{ width: '100%', accentColor: '#69dbb2' }}
          />
          <div style={{ display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
            {PRESET_MINUTES.map((m) => (
              <button
                key={m}
                className={`btn btn-sm ${timer.targetMinutes === m ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setTargetMinutes(m)}
              >
                {m}m
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
            {[
              { label: 'Sprint 15/3', focus: 15, brk: 3 },
              { label: 'Classic 25/5', focus: 25, brk: 5 },
              { label: 'Deep 50/10', focus: 50, brk: 10 },
            ].map((p) => (
              <button
                key={p.label}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: 11, padding: '4px 12px', borderColor: timer.targetMinutes === p.focus && data.settings.breakMinutes === p.brk ? 'var(--gold)' : 'var(--border)' }}
                onClick={() => {
                  setTargetMinutes(p.focus);
                  updateSettings({ breakMinutes: p.brk });
                }}
              >
                Pomodoro {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tag + Note Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          {data.tags.map((tag) => {
            const active = tag.id === data.selectedTagId;
            return (
              <button
                key={tag.id}
                onClick={() => !isActive && setSelectedTagId(tag.id)}
                className="btn btn-sm"
                style={{
                  background: active ? 'rgba(81,163,135,0.22)' : 'var(--bg-card)',
                  border: `1px solid ${active ? tag.color : 'var(--border)'}`,
                  color: active ? 'var(--text)' : 'var(--text-soft)',
                }}
              >
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: tag.color }} />
                {tag.name}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ width: '100%', maxWidth: 440 }}>
        <input
          className="input"
          placeholder={`${t.notePlaceholder} (${selectedTag?.name ?? ''})`}
          value={timer.note}
          onChange={(e) => setTimerNote(e.target.value)}
          style={{ textAlign: 'center', fontSize: 13 }}
        />
      </div>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
        {timer.status === 'idle' && (
          <button className="btn btn-primary" style={{ padding: '14px 44px', fontSize: 16 }} onClick={startTimer}>
            <Play size={18} fill="currentColor" aria-hidden="true" />
            {t.plant}
          </button>
        )}

        {timer.status === 'running' && (
          <>
            {!data.settings.strictMode && (
              <button className="btn btn-secondary" style={{ padding: '12px 24px' }} onClick={pauseTimer}>
                <Pause size={16} aria-hidden="true" />
                {dict.common.pause}
              </button>
            )}
            {timer.mode === 'stopwatch' && timer.elapsedSeconds >= 60 && (
              <button className="btn btn-primary" style={{ padding: '12px 28px' }} onClick={completeTimer}>
                <CheckCircle2 size={16} aria-hidden="true" />
                {t.finishAndPlant}
              </button>
            )}
            <button className="btn btn-danger" style={{ padding: '12px 24px' }} onClick={() => setShowGiveUpConfirm(true)}>
              <Square size={14} fill="currentColor" aria-hidden="true" />
              {t.giveUp}
            </button>
          </>
        )}

        {timer.status === 'paused' && (
          <>
            <button className="btn btn-primary" style={{ padding: '12px 28px' }} onClick={resumeTimer}>
              <Play size={16} fill="currentColor" aria-hidden="true" />
              {dict.common.resume}
            </button>
            <button className="btn btn-danger" style={{ padding: '12px 24px' }} onClick={() => setShowGiveUpConfirm(true)}>
              {t.giveUp}
            </button>
          </>
        )}

        {timer.status === 'break' && (
          <button className="btn btn-secondary" style={{ padding: '12px 28px' }} onClick={skipBreak}>
            {t.skipBreak}
          </button>
        )}
      </div>

      {/* Species Picker Modal */}
      {showSpeciesPicker && (
        <div className="modal-backdrop" onClick={() => setShowSpeciesPicker(false)}>
          <div className="modal-box" style={{ maxWidth: 620 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ fontSize: 18, fontWeight: 600 }}>Choose Your Tree</div>
              <button className="icon-btn" onClick={() => setShowSpeciesPicker(false)}>
                <X size={16} />
              </button>
            </div>
            <div className="grid-3" style={{ gap: 12, maxHeight: 420, overflowY: 'auto' }}>
              {TREE_SPECIES.map((s) => {
                const owned = data.ownedSpecies.includes(s.id);
                const selected = data.selectedSpecies === s.id;
                return (
                  <button
                    key={s.id}
                    disabled={!owned}
                    onClick={() => {
                      setSelectedSpecies(s.id);
                      setShowSpeciesPicker(false);
                    }}
                    className="card-soft"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      padding: 12,
                      opacity: owned ? 1 : 0.45,
                      borderColor: selected ? 'var(--forest-light)' : 'var(--border)',
                    }}
                  >
                    <TreeArt speciesId={s.id} size={76} />
                    <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>{s.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {owned ? (selected ? 'Selected' : s.rarity) : `${s.price} coins`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Give Up Confirmation Modal */}
      {showGiveUpConfirm && (
        <div className="modal-backdrop" onClick={() => setShowGiveUpConfirm(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center' }}>
            <div style={{ display: 'grid', placeItems: 'center', marginBottom: 10 }}>
              <TreeArt speciesId={data.selectedSpecies} withered size={110} />
            </div>
            <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>Give up on this tree?</div>
            <div style={{ fontSize: 14, color: 'var(--text-soft)', marginBottom: 20 }}>
              Your {species.name} will wither and stay in your forest as an honest record of this session.
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button className="btn btn-secondary" onClick={() => setShowGiveUpConfirm(false)}>
                Keep Focusing
              </button>
              <button
                className="btn btn-danger"
                onClick={() => {
                  setShowGiveUpConfirm(false);
                  giveUpTimer('give_up');
                }}
              >
                Give Up
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Completed Session Modal */}
      {lastCompletedSession && (
        <div className="modal-backdrop" onClick={dismissSessionModal}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center' }}>
            <div style={{ display: 'grid', placeItems: 'center', marginBottom: 8 }}>
              <TreeArt speciesId={lastCompletedSession.speciesId} size={136} animate />
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--forest-light)' }}>Tree Planted!</div>
            <div style={{ fontSize: 14, color: 'var(--text-soft)', marginTop: 6 }}>
              Focused for {formatDuration(lastCompletedSession.elapsedSeconds)} • Earned{' '}
              <strong style={{ color: 'var(--gold)' }}>+{lastCompletedSession.coinsEarned} coins</strong>
            </div>
            <div style={{ marginTop: 14 }}>
              <input
                className="input"
                placeholder="Add a reflection note..."
                defaultValue={lastCompletedSession.note}
                onChange={(e) => setModalNote(e.target.value)}
                onBlur={() => updateSessionNote(lastCompletedSession.id, modalNote || lastCompletedSession.note)}
              />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 18 }}>
              <button className="btn btn-secondary" onClick={startBreak}>
                <Coffee size={15} />
                Take {data.settings.breakMinutes}m Break
              </button>
              <button className="btn btn-primary" onClick={dismissSessionModal}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Withered Session Modal */}
      {lastWitheredSession && (
        <div className="modal-backdrop" onClick={dismissSessionModal}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center' }}>
            <div style={{ display: 'grid', placeItems: 'center', marginBottom: 8 }}>
              <TreeArt speciesId={lastWitheredSession.speciesId} withered size={120} />
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Skull size={18} />
              Your tree withered
            </div>
            <div style={{ fontSize: 14, color: 'var(--text-soft)', marginTop: 6 }}>
              {lastWitheredSession.failureReason === 'distracted'
                ? 'You stayed away from your allowed apps too long.'
                : 'No worries — every journey has pauses. Try planting again when you are ready.'}
            </div>
            <div style={{ marginTop: 18 }}>
              <button className="btn btn-primary" onClick={dismissSessionModal}>
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
