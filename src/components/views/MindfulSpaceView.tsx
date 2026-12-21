import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2 } from 'lucide-react';
import { useForestStore } from '../../store/useForestStore';
import { AMBIENT_TRACKS } from '../../data/catalog';
import { getViewStrings } from '../../services/i18nViews';

const PATTERNS = [
  { id: 'box', name: 'Box Breathing (4-4-4-4)', phases: [{ label: 'Inhale', sec: 4 }, { label: 'Hold', sec: 4 }, { label: 'Exhale', sec: 4 }, { label: 'Hold', sec: 4 }] },
  { id: 'calm', name: '4-7-8 Relax', phases: [{ label: 'Inhale', sec: 4 }, { label: 'Hold', sec: 7 }, { label: 'Exhale', sec: 8 }] },
  { id: 'balance', name: 'Equal Breath (5-5)', phases: [{ label: 'Inhale', sec: 5 }, { label: 'Exhale', sec: 5 }] },
];

export const MindfulSpaceView: React.FC = () => {
  const { data, setAmbientVolume, addMindfulMinutes } = useForestStore();
  const [patternId, setPatternId] = useState('box');
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secLeft, setSecLeft] = useState(4);
  const elapsedRef = useRef(0);

  const pattern = PATTERNS.find((p) => p.id === patternId) ?? PATTERNS[0];
  const currentPhase = pattern.phases[phaseIdx] ?? pattern.phases[0];
  const t = getViewStrings(data.settings.language).mindful;
  const phaseLabel =
    currentPhase.label === 'Inhale' ? t.inhale : currentPhase.label === 'Exhale' ? t.exhale : t.hold;

  const selectPattern = (id: string) => {
    const next = PATTERNS.find((p) => p.id === id) ?? PATTERNS[0];
    setPatternId(id);
    setPhaseIdx(0);
    setSecLeft(next.phases[0].sec);
  };

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      elapsedRef.current += 1;
      if (elapsedRef.current % 60 === 0) addMindfulMinutes(1);
      setSecLeft((prev) => {
        if (prev <= 1) {
          const nextIdx = (phaseIdx + 1) % pattern.phases.length;
          setPhaseIdx(nextIdx);
          return pattern.phases[nextIdx].sec;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, phaseIdx, pattern.phases, addMindfulMinutes]);

  const circleScale =
    !running
      ? 1
      : currentPhase.label === 'Inhale'
        ? 1.24
        : currentPhase.label === 'Exhale'
          ? 0.84
          : 1.1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, maxWidth: 820, margin: '0 auto' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 22, fontWeight: 600 }}>{t.title}</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{t.subtitle}</div>
      </div>

      <div className="segmented">
        {PATTERNS.map((p) => (
          <button key={p.id} className={patternId === p.id ? 'active' : ''} onClick={() => selectPattern(p.id)}>
            {p.name}
          </button>
        ))}
      </div>

      {/* Breathing Circle */}
      <div style={{ width: 280, height: 280, display: 'grid', placeItems: 'center', position: 'relative' }}>
        <div
          style={{
            width: 190,
            height: 190,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(105,219,178,0.42), rgba(81,163,135,0.12))',
            border: '2px solid rgba(105,219,178,0.5)',
            boxShadow: '0 0 60px rgba(105,219,178,0.2)',
            display: 'grid',
            placeItems: 'center',
            transform: `scale(${circleScale})`,
            transition: 'transform 1s ease-in-out',
            textAlign: 'center',
          }}
        >
          <div>
            <div style={{ fontSize: 22, fontWeight: 600, color: 'var(--text)' }}>
              {running ? phaseLabel : t.ready}
            </div>
            <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--forest-light)', marginTop: 2 }}>
              {running ? `${secLeft}s` : '•'}
            </div>
          </div>
        </div>
      </div>

      <button
        className={`btn ${running ? 'btn-secondary' : 'btn-primary'}`}
        style={{ padding: '12px 36px' }}
        onClick={() => setRunning((r) => !r)}
      >
        {running ? (
          <>
            <Pause size={16} aria-hidden="true" /> {t.pauseSession}
          </>
        ) : (
          <>
            <Play size={16} fill="currentColor" aria-hidden="true" /> {t.startBreathing}
          </>
        )}
      </button>

      <div className="card" style={{ width: '100%', padding: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600, marginBottom: 12 }}>
          <Volume2 size={16} color="#69dbb2" aria-hidden="true" /> {t.layeredSounds}
        </div>
        <div className="grid-2" style={{ gap: 12 }}>
          {AMBIENT_TRACKS.map((track) => {
            const owned = data.ownedSounds.includes(track.id);
            const vol = data.settings.ambientVolumes[track.id] ?? 0;
            return (
              <div key={track.id} className="card-soft" style={{ padding: '10px 14px', opacity: owned ? 1 : 0.5 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                  <span style={{ fontWeight: 500 }}>{track.name}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {owned ? `${Math.round(vol * 100)}%` : t.unlockInShop}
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
    </div>
  );
};
