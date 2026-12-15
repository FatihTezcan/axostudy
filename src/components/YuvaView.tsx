import React, { useState } from 'react';
import { Check, Coins } from 'lucide-react';
import { HOMES, HOME_MAP, getGrowthStage } from '../data/gameData';
import type { HomeItem, PlayerState } from '../types';
import { AxolotlAvatar } from './AxolotlAvatar';
import { useBursts } from './useBursts';
import { soundEngine } from '../utils/sound';

interface YuvaViewProps {
  state: PlayerState;
  onUnlockHome: (home: HomeItem) => void;
  onEquipHome: (id: string) => void;
}

const BASE = import.meta.env.BASE_URL;

export const YuvaView: React.FC<YuvaViewProps> = ({ state, onUnlockHome, onEquipHome }) => {
  const [previewId, setPreviewId] = useState(state.equippedHome);
  const bursts = useBursts();
  const stage = getGrowthStage(state.growthXp);

  const preview: HomeItem | null = HOME_MAP[previewId] ?? null;
  const livesHere = state.equippedHome === previewId;
  const owned = preview ? state.unlockedHomes.includes(preview.id) : true;

  const moveIn = (home: HomeItem) => {
    soundEngine.playSplash(1.05);
    bursts.fire(9);
    setPreviewId(home.id);
    onEquipHome(home.id);
  };

  const buy = (home: HomeItem) => {
    soundEngine.playFeed();
    bursts.fire(12);
    setPreviewId(home.id);
    onUnlockHome(home);
  };

  return (
    <div className="yuva-grid">
      <section className="surface-card yuva-stage-card" aria-label="Yuva önizlemesi">
        <div className={preview ? 'yuva-stage' : 'yuva-stage is-open-water'} style={preview ? { background: preview.tint } : undefined}>
          {preview ? (
            <img
              key={preview.id}
              className="yuva-house"
              src={`${BASE}${preview.image}`}
              alt={preview.name}
              width={720}
              height={720}
            />
          ) : (
            <div className="yuva-water" aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => (
                <i key={i} />
              ))}
            </div>
          )}
          {livesHere && (
            <div className={preview ? 'yuva-guest' : 'yuva-guest is-swimming'}>
              <AxolotlAvatar
                species={state.species}
                stage={stage}
                equippedTraits={state.equippedTraits}
                equippedAccessory={state.equippedAccessory}
                size={preview ? 112 : 150}
                idleAnimate
              />
            </div>
          )}
          {bursts.bursts.map((b) => (
            <i
              key={b.id}
              className="burst-bubble"
              style={{ left: `${b.x}%`, ['--s' as string]: `${b.size}px`, ['--dur' as string]: `${b.dur}ms` }}
            />
          ))}
        </div>
        <div className="yuva-caption">
          <h1 className="yuva-title">{preview ? preview.name : 'Açık Su'}</h1>
          <p className="yuva-desc">
            {preview
              ? preview.description
              : 'Henüz bir evin yok, ama baloncuklu serin suda yüzmek de tatlı. Token biriktir, ilk yuvanı seç!'}
          </p>
          <p className="yuva-status">
            {livesHere
              ? `${state.studentName ? `${state.studentName}'in aksolotlu` : 'Aksolotlun'} şu an ${preview ? 'burada yaşıyor' : 'açık suda yüzüyor'}.`
              : preview && !owned
                ? `Bu yuvayı açmak için ${preview.tokenCost} token gerekiyor.`
                : 'Bu senin, istediğin zaman taşınabilirsin.'}
          </p>
        </div>
      </section>

      <section className="surface-card yuva-list-card" aria-label="Yuvalar">
        <h2 style={{ margin: '0 0 4px', fontSize: 18 }}>Yuvalar</h2>
        <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
          Tokenlarınla yeni yuvalar aç, aksolotlunu istediğin eve taşı.
        </p>
        <div className="item-list">
          <div className={state.equippedHome === '' ? 'item-row is-on yuva-row' : 'item-row yuva-row'}>
            <button
              type="button"
              className="yuva-thumb yuva-thumb-water"
              aria-pressed={previewId === ''}
              aria-label="Açık su önizle"
              onClick={() => setPreviewId('')}
            />
            <div style={{ minWidth: 0 }}>
              <strong style={{ fontSize: 14 }}>Açık Su</strong>
              <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 2 }}>
                {state.equippedHome === '' ? 'Şu an burada yüzüyor' : 'Evsiz, özgür ve baloncuklu'}
              </div>
            </div>
            <button
              type="button"
              className="btn-soft"
              disabled={state.equippedHome === ''}
              onClick={() => {
                soundEngine.playSplash(1.05);
                bursts.fire(9);
                setPreviewId('');
                onEquipHome('');
              }}
              style={{ padding: '7px 12px', fontSize: 12.5 }}
            >
              {state.equippedHome === '' ? (
                <>
                  <Check size={13} /> Burada
                </>
              ) : (
                'Taşın'
              )}
            </button>
          </div>
          {HOMES.map((home) => {
            const isOwned = state.unlockedHomes.includes(home.id);
            const isHere = state.equippedHome === home.id;
            const canAfford = state.tokens >= home.tokenCost;
            const isPreview = previewId === home.id;
            return (
              <div key={home.id} className={isHere ? 'item-row is-on yuva-row' : 'item-row yuva-row'}>
                <button
                  type="button"
                  className="yuva-thumb"
                  aria-pressed={isPreview}
                  aria-label={`${home.name} önizle`}
                  onClick={() => setPreviewId(home.id)}
                  style={{ background: home.tint }}
                >
                  <img src={`${BASE}${home.image}`} alt="" width={72} height={72} />
                </button>
                <div style={{ minWidth: 0 }}>
                  <strong style={{ fontSize: 14 }}>{home.name}</strong>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 2 }}>
                    {isOwned ? (isHere ? 'Şu an burada yaşıyor' : 'Senin yuvan') : `${home.tokenCost} token`}
                  </div>
                </div>
                {isOwned ? (
                  <button
                    type="button"
                    className="btn-soft"
                    disabled={isHere}
                    onClick={() => moveIn(home)}
                    style={{ padding: '7px 12px', fontSize: 12.5 }}
                  >
                    {isHere ? (
                      <>
                        <Check size={13} /> Burada
                      </>
                    ) : (
                      'Taşın'
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-soft"
                    disabled={!canAfford}
                    onClick={() => buy(home)}
                    style={{ padding: '7px 12px', fontSize: 12.5 }}
                  >
                    <Coins size={13} /> {home.tokenCost}
                  </button>
                )}
              </div>
            );
          })}
        </div>
        <p style={{ margin: '12px 0 0', fontSize: 12.5, color: 'var(--ink-muted)' }}>
          Elinde {state.tokens} token var.
        </p>
      </section>
    </div>
  );
};
