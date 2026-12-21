import React, { useState } from 'react';
import { Check, Coins, Volume2 } from 'lucide-react';
import { useForestStore } from '../../store/useForestStore';
import { AMBIENT_TRACKS, LAND_STYLES, TREE_SPECIES } from '../../data/catalog';
import { getViewStrings } from '../../services/i18nViews';
import { TreeArt } from '../trees/TreeArt';

export const ShopView: React.FC = () => {
  const {
    data,
    buySpecies,
    buyLand,
    buySound,
    setSelectedSpecies,
    setSelectedLand,
  } = useForestStore();
  const [tab, setTab] = useState<'trees' | 'lands' | 'sounds'>('trees');
  const t = getViewStrings(data.settings.language).shop;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 1080, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div className="segmented">
          <button className={tab === 'trees' ? 'active' : ''} onClick={() => setTab('trees')}>
            {t.trees} ({TREE_SPECIES.length})
          </button>
          <button className={tab === 'lands' ? 'active' : ''} onClick={() => setTab('lands')}>
            {t.lands} ({LAND_STYLES.length})
          </button>
          <button className={tab === 'sounds' ? 'active' : ''} onClick={() => setTab('sounds')}>
            {t.sounds} ({AMBIENT_TRACKS.length})
          </button>
        </div>
        <div className="stat-pill gold">
          <Coins size={15} aria-hidden="true" />
          {data.coins} {t.coinsAvailable}
        </div>
      </div>

      {tab === 'trees' && (
        <div className="grid-4">
          {TREE_SPECIES.map((s) => {
            const owned = data.ownedSpecies.includes(s.id);
            const selected = data.selectedSpecies === s.id;
            const canAfford = data.coins >= s.price;
            return (
              <div
                key={s.id}
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  borderColor: selected ? 'var(--forest-light)' : 'var(--border)',
                  gap: 8,
                }}
              >
                <div style={{ fontSize: 11, color: 'var(--gold)', fontWeight: 600 }}>{s.rarity.toUpperCase()}</div>
                <TreeArt speciesId={s.id} size={108} animate={selected} />
                <div style={{ fontSize: 15, fontWeight: 600 }}>{s.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', minHeight: 32 }}>{s.subtitle}</div>
                {owned ? (
                  <button
                    className={`btn btn-sm ${selected ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ width: '100%', marginTop: 6 }}
                    onClick={() => setSelectedSpecies(s.id)}
                  >
                    {selected ? (
                      <>
                        <Check size={14} aria-hidden="true" /> {t.equipped}
                      </>
                    ) : (
                      t.equip
                    )}
                  </button>
                ) : (
                  <button
                    className="btn btn-gold btn-sm"
                    style={{ width: '100%', marginTop: 6, opacity: canAfford ? 1 : 0.45 }}
                    disabled={!canAfford}
                    onClick={() => buySpecies(s.id)}
                  >
                    <Coins size={13} aria-hidden="true" />
                    {s.price} {t.coins}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'lands' && (
        <div className="grid-3">
          {LAND_STYLES.map((l) => {
            const owned = data.ownedLands.includes(l.id);
            const selected = data.selectedLand === l.id;
            const canAfford = data.coins >= l.price;
            return (
              <div
                key={l.id}
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  borderColor: selected ? 'var(--forest-light)' : 'var(--border)',
                }}
              >
                <div
                  style={{
                    height: 110,
                    borderRadius: 16,
                    background: `linear-gradient(155deg, ${l.groundTop}, ${l.groundEdge})`,
                    display: 'grid',
                    placeItems: 'center',
                    boxShadow: `inset 0 0 36px ${l.skyGlow}`,
                  }}
                >
                  <TreeArt speciesId={data.selectedSpecies} size={78} />
                </div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>{l.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{l.subtitle}</div>
                {owned ? (
                  <button
                    className={`btn btn-sm ${selected ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setSelectedLand(l.id)}
                  >
                    {selected ? (
                      <>
                        <Check size={14} aria-hidden="true" /> {t.activeLand}
                      </>
                    ) : (
                      t.useLand
                    )}
                  </button>
                ) : (
                  <button
                    className="btn btn-gold btn-sm"
                    disabled={!canAfford}
                    style={{ opacity: canAfford ? 1 : 0.45 }}
                    onClick={() => buyLand(l.id)}
                  >
                    <Coins size={13} aria-hidden="true" />
                    {l.price} {t.coins}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'sounds' && (
        <div className="grid-2">
          {AMBIENT_TRACKS.map((track) => {
            const owned = data.ownedSounds.includes(track.id);
            const canAfford = data.coins >= track.price;
            return (
              <div key={track.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 16,
                    display: 'grid',
                    placeItems: 'center',
                    background: 'var(--bg-card-soft)',
                    border: `1px solid ${track.color}`,
                    color: track.color,
                  }}
                >
                  <Volume2 size={24} aria-hidden="true" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 600 }}>{track.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{track.subtitle}</div>
                </div>
                {owned ? (
                  <span className="stat-pill" style={{ color: 'var(--forest-light)' }}>
                    <Check size={14} aria-hidden="true" /> {t.owned}
                  </span>
                ) : (
                  <button
                    className="btn btn-gold btn-sm"
                    disabled={!canAfford}
                    style={{ opacity: canAfford ? 1 : 0.45 }}
                    onClick={() => buySound(track.id)}
                  >
                    <Coins size={13} aria-hidden="true" />
                    {track.price} {t.coins}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
