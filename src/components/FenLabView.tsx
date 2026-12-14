import React, { useState } from 'react';
import { Check, FlaskConical, Sparkles } from 'lucide-react';
import { FEN_TRAITS, getGrowthStage } from '../data/gameData';
import type { FenTrait, PlayerState } from '../types';
import { AxolotlAvatar } from './AxolotlAvatar';
import { soundEngine } from '../utils/sound';

interface FenLabViewProps {
  state: PlayerState;
  onUnlockTrait: (trait: FenTrait, usedIngredient: boolean) => void;
  onToggleTrait: (traitId: string) => void;
}

export const FenLabView: React.FC<FenLabViewProps> = ({
  state,
  onUnlockTrait,
  onToggleTrait,
}) => {
  const stage = getGrowthStage(state.growthXp);
  const [selectedTrait, setSelectedTrait] = useState<FenTrait>(FEN_TRAITS[1]); // default Rüzgâr Kanatları
  const [mixing, setMixing] = useState(false);
  const [justUnlockedName, setJustUnlockedName] = useState<string | null>(null);

  const hasIngredient = (trait: FenTrait) =>
    state.collectedIngredients.some((ing) => ing === trait.id || ing === trait.unitId);

  const isUnlocked = (traitId: string) => state.unlockedTraits.includes(traitId);
  const isEquipped = (traitId: string) => state.equippedTraits.includes(traitId);

  const handleMix = (trait: FenTrait) => {
    if (mixing || isUnlocked(trait.id)) return;
    const freeByIngredient = hasIngredient(trait);
    if (!freeByIngredient && state.tokens < trait.tokenCost) return;

    setSelectedTrait(trait);
    setMixing(true);
    setJustUnlockedName(null);
    soundEngine.playBubbles();

    setTimeout(() => {
      onUnlockTrait(trait, freeByIngredient);
      setMixing(false);
      setJustUnlockedName(trait.name);
      soundEngine.playHatchCelebration();
    }, 1150);
  };

  return (
    <div className="lab-grid">
      {/* Left: Live Lab Bench (Axolotl + Animated Glass Test Tube) */}
      <section className="surface-card" style={{ padding: 20 }}>
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--brand-teal)' }}>
            Fen Bilimleri Deney Masası
          </div>
          <h1 style={{ margin: '2px 0 4px', fontSize: 22 }}>Deney Tüpü Atölyesi</h1>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-secondary)' }}>
            Fen ünitelerinden topladığın özütleri veya tokenlarını tüpte karıştır; aksolotluna yeni
            özellikler ekle!
          </p>
        </div>

        <div
          style={{
            background: 'linear-gradient(180deg, #F4FAF8 0%, #E7F3EF 100%)',
            border: '1px solid var(--border-hairline)',
            borderRadius: 18,
            padding: '22px 16px 18px',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            gap: 14,
            minHeight: 245,
            position: 'relative',
          }}
        >
          {/* Axolotl standing beside test tube */}
          <AxolotlAvatar
            species={state.species}
            stage={stage}
            equippedTraits={state.equippedTraits}
            equippedAccessory={state.equippedAccessory}
            size={182}
            idleAnimate
          />

          {/* Interactive Bubbling Test Tube */}
          <div style={{ width: 78, height: 165, position: 'relative', flexShrink: 0 }}>
            <svg viewBox="0 0 80 170" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
              <defs>
                <clipPath id="tube-clip">
                  <path d="M22 26 L58 26 L58 126 A18 18 0 0 1 22 126 Z" />
                </clipPath>
              </defs>

              {/* Soft glow while mixing */}
              {mixing && (
                <ellipse
                  cx="40"
                  cy="108"
                  rx="34"
                  ry="44"
                  fill={selectedTrait.liquidGlow}
                  opacity="0.65"
                  filter="blur(10px)"
                />
              )}

              {/* Glass Tube Interior */}
              <path
                d="M22 26 L58 26 L58 126 A18 18 0 0 1 22 126 Z"
                fill="rgba(255, 255, 255, 0.72)"
              />

              {/* Colored Liquid Level */}
              <g clipPath="url(#tube-clip)">
                <rect
                  x="18"
                  y={mixing ? 54 : 84}
                  width="44"
                  height="100"
                  fill={selectedTrait.liquidColor}
                  opacity="0.86"
                  style={{ transition: 'y 0.55s cubic-bezier(0.22, 1, 0.36, 1), fill 0.3s ease' }}
                />
                <ellipse
                  cx="40"
                  cy={mixing ? 54 : 84}
                  rx="19"
                  ry="4.5"
                  fill={selectedTrait.liquidGlow}
                  style={{ transition: 'cy 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
                />

                {/* Animated rising bubbles */}
                {(mixing ? [0, 1, 2, 3, 4] : [0, 1]).map((b) => (
                  <circle
                    key={b}
                    cx={29 + ((b * 7) % 22)}
                    cy={132 - b * 8}
                    r={mixing ? 3.5 + (b % 2) * 1.5 : 2.5}
                    fill="rgba(255,255,255,0.85)"
                    style={{
                      animationName: 'lab-bubble',
                      animationDuration: `${mixing ? 0.7 + b * 0.14 : 2.2 + b * 0.6}s`,
                      animationTimingFunction: 'ease-in',
                      animationIterationCount: 'infinite',
                      animationDelay: `${b * 0.15}s`,
                    }}
                  />
                ))}
              </g>

              {/* Glass Rim & Outline */}
              <path
                d="M22 26 L22 126 A18 18 0 0 0 58 126 L58 26"
                fill="none"
                stroke="#456570"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <rect
                x="16"
                y="19"
                width="48"
                height="8"
                rx="4"
                fill="#FFFFFF"
                stroke="#456570"
                strokeWidth="2.6"
              />
              {/* Glass reflection */}
              <line
                x1="29"
                y1="38"
                x2="29"
                y2="122"
                stroke="rgba(255,255,255,0.8)"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {justUnlockedName && (
          <div
            className="animate-pop-in"
            style={{
              marginTop: 12,
              padding: '10px 14px',
              borderRadius: 12,
              background: 'var(--accent-sage-soft)',
              color: 'var(--accent-sage)',
              fontSize: 13.5,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Sparkles size={15} />
            Harika deney! {justUnlockedName} maskotuna eklendi.
          </div>
        )}

        <div style={{ marginTop: 14, fontSize: 12.5, color: 'var(--ink-secondary)' }}>
          <strong>Aktif Özellikler ({state.equippedTraits.length}):</strong> Birden fazla Fen
          özelliğini aynı anda takıp çıkarabilirsin.
        </div>
      </section>

      {/* Right: 7 Fen Unit Traits List */}
      <section className="surface-card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Ünite Özellikleri (7 Deney)</h2>
          <span style={{ fontSize: 12.5, color: 'var(--ink-muted)', fontWeight: 700 }}>
            {state.unlockedTraits.length} / {FEN_TRAITS.length} açık
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 12 }}>
          {FEN_TRAITS.map((trait) => {
            const unlocked = isUnlocked(trait.id);
            const equipped = isEquipped(trait.id);
            const readyWithIngredient = hasIngredient(trait);
            const canAfford = readyWithIngredient || state.tokens >= trait.tokenCost;

            return (
              <div
                key={trait.id}
                onMouseEnter={() => !mixing && setSelectedTrait(trait)}
                style={{
                  borderRadius: 16,
                  border: `1.5px solid ${equipped ? 'var(--brand-teal)' : 'var(--border-hairline)'}`,
                  background: equipped ? '#F3FAFA' : '#FFFFFF',
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 11.5,
                        fontWeight: 800,
                        color: trait.liquidColor,
                      }}
                    >
                      <span
                        style={{
                          width: 9,
                          height: 9,
                          borderRadius: 999,
                          background: trait.liquidColor,
                        }}
                      />
                      {trait.unitName}
                    </span>
                  </div>

                  <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink-primary)', marginBottom: 4 }}>
                    {trait.name}
                  </div>
                  <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
                    {trait.description}
                  </p>
                </div>

                {unlocked ? (
                  <button
                    type="button"
                    className={equipped ? 'btn-primary' : 'btn-soft'}
                    onClick={() => {
                      soundEngine.playSplash(1.1);
                      onToggleTrait(trait.id);
                    }}
                    style={{ width: '100%', padding: '8px 12px', fontSize: 13 }}
                  >
                    {equipped ? (
                      <>
                        <Check size={14} /> Takılı (Çıkar)
                      </>
                    ) : (
                      'Maskota Tak'
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    className={readyWithIngredient ? 'btn-primary' : 'btn-soft'}
                    disabled={mixing || !canAfford}
                    onClick={() => handleMix(trait)}
                    style={{ width: '100%', padding: '8px 12px', fontSize: 13 }}
                  >
                    <FlaskConical size={14} />
                    {mixing && selectedTrait.id === trait.id
                      ? 'Karıştırılıyor...'
                      : readyWithIngredient
                      ? `${trait.ingredientName} ile Karıştır!`
                      : `Tüpte Karıştır (${trait.tokenCost} Token)`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
