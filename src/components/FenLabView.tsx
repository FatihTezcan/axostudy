import React, { useRef, useState } from 'react';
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

type LabPhase = 'idle' | 'bubbling' | 'mist' | 'revealed';

export const FenLabView: React.FC<FenLabViewProps> = ({
  state,
  onUnlockTrait,
  onToggleTrait,
}) => {
  const stage = getGrowthStage(state.growthXp);
  const [selectedTrait, setSelectedTrait] = useState<FenTrait>(FEN_TRAITS[1]);
  const [labPhase, setLabPhase] = useState<LabPhase>('idle');
  const [mistKey, setMistKey] = useState(0);
  const [justRevealedName, setJustRevealedName] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const isBusy = labPhase === 'bubbling' || labPhase === 'mist';

  const hasIngredient = (trait: FenTrait) =>
    state.collectedIngredients.some((ing) => ing === trait.id || ing === trait.unitId);

  const isUnlocked = (traitId: string) => state.unlockedTraits.includes(traitId);
  const isEquipped = (traitId: string) => state.equippedTraits.includes(traitId);

  // Play mysterious mist curtain & reveal sequence for BOTH new mixing AND equipping/swapping traits!
  const runMistTransformation = (
    trait: FenTrait,
    applyAction: () => void,
    message: string
  ) => {
    clearTimers();
    setSelectedTrait(trait);
    setJustRevealedName(null);
    setLabPhase('bubbling');
    soundEngine.playBubbles();

    // Step 1 -> 2: Mystical steam/mist curtain sweeps smoothly across the lab stage
    const t1 = window.setTimeout(() => {
      setMistKey((k) => k + 1);
      setLabPhase('mist');
      soundEngine.playSplash(0.92);
    }, 520);

    // Behind the peak of the mist veil, quietly attach/apply the trait!
    const t2 = window.setTimeout(() => {
      applyAction();
    }, 1020);

    // Step 3: Mist parts gracefully, revealing the transformed axolotl!
    const t3 = window.setTimeout(() => {
      setLabPhase('revealed');
      setJustRevealedName(message);
      soundEngine.playHatchCelebration();
    }, 1780);

    const t4 = window.setTimeout(() => {
      setLabPhase('idle');
    }, 2400);

    timersRef.current = [t1, t2, t3, t4];
  };

  const handleMix = (trait: FenTrait) => {
    if (isBusy || isUnlocked(trait.id)) return;
    const freeByIngredient = hasIngredient(trait);
    if (!freeByIngredient && state.tokens < trait.tokenCost) return;

    runMistTransformation(
      trait,
      () => onUnlockTrait(trait, freeByIngredient),
      `${trait.name} sislerin arasından maskotuna işlendi!`
    );
  };

  const handleToggleWithMist = (trait: FenTrait) => {
    if (isBusy) return;
    const turningOn = !isEquipped(trait.id);
    if (turningOn) {
      runMistTransformation(
        trait,
        () => onToggleTrait(trait.id),
        `${trait.name} yeniden aktifleştirildi!`
      );
    } else {
      soundEngine.playSplash(1.1);
      onToggleTrait(trait.id);
      setJustRevealedName(null);
    }
  };

  return (
    <div className="lab-grid">
      {/* Left: Live Lab Bench with Mystical Mist Veil Reveal */}
      <section className="surface-card" style={{ padding: 20 }}>
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--brand-teal)' }}>
            Fen Bilimleri Deney Masası
          </div>
          <h1 style={{ margin: '2px 0 4px', fontSize: 22 }}>Deney Tüpü Atölyesi</h1>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-secondary)' }}>
            Fen özütlerini tüpte karıştır; gizemli deney sisi dağıldığında aksolotlunun yeni
            özelliği ortaya çıksın!
          </p>
        </div>

        <div
          style={{
            background:
              labPhase === 'mist'
                ? `radial-gradient(circle at 50% 45%, ${selectedTrait.liquidGlow}55 0%, #E7F3EF 80%)`
                : 'linear-gradient(180deg, #F4FAF8 0%, #E7F3EF 100%)',
            border: '1px solid var(--border-hairline)',
            borderRadius: 18,
            padding: '22px 16px 18px',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            gap: 14,
            minHeight: 255,
            position: 'relative',
            overflow: 'hidden',
            transition: 'background 0.45s ease',
          }}
        >
          {/* Axolotl standing beside test tube */}
          <div
            style={{
              position: 'relative',
              transform: labPhase === 'revealed' ? 'scale(1.03)' : 'scale(1)',
              transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <AxolotlAvatar
              species={state.species}
              stage={stage}
              equippedTraits={state.equippedTraits}
              equippedAccessory={state.equippedAccessory}
              size={186}
              idleAnimate
            />
          </div>

          {/* Interactive Bubbling Test Tube */}
          <div style={{ width: 78, height: 165, position: 'relative', flexShrink: 0, zIndex: 4 }}>
            <svg viewBox="0 0 80 170" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
              <defs>
                <clipPath id="tube-clip">
                  <path d="M22 26 L58 26 L58 126 A18 18 0 0 1 22 126 Z" />
                </clipPath>
              </defs>

              {isBusy && (
                <ellipse
                  cx="40"
                  cy="108"
                  rx="34"
                  ry="44"
                  fill={selectedTrait.liquidGlow}
                  opacity="0.68"
                  filter="blur(10px)"
                />
              )}

              {/* Rising steam wisps from tube top while bubbling */}
              {isBusy && (
                <g opacity="0.78">
                  <circle
                    cx="36"
                    cy="14"
                    r="8"
                    fill={selectedTrait.liquidGlow}
                    filter="blur(5px)"
                    style={{
                      animationName: 'bubble-rise',
                      animationDuration: '0.95s',
                      animationTimingFunction: 'ease-out',
                      animationIterationCount: 'infinite',
                    }}
                  />
                  <circle
                    cx="46"
                    cy="8"
                    r="11"
                    fill="#FFFFFF"
                    filter="blur(6px)"
                    style={{
                      animationName: 'bubble-rise',
                      animationDuration: '1.15s',
                      animationTimingFunction: 'ease-out',
                      animationIterationCount: 'infinite',
                      animationDelay: '0.2s',
                    }}
                  />
                </g>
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
                  y={isBusy ? 46 : 84}
                  width="44"
                  height="108"
                  fill={selectedTrait.liquidColor}
                  opacity="0.88"
                  style={{ transition: 'y 0.5s cubic-bezier(0.22, 1, 0.36, 1), fill 0.3s ease' }}
                />
                <ellipse
                  cx="40"
                  cy={isBusy ? 46 : 84}
                  rx="19"
                  ry="4.5"
                  fill={selectedTrait.liquidGlow}
                  style={{ transition: 'cy 0.5s cubic-bezier(0.22, 1, 0.36, 1)' }}
                />

                {(isBusy ? [0, 1, 2, 3, 4] : [0, 1]).map((b) => (
                  <circle
                    key={b}
                    cx={29 + ((b * 7) % 22)}
                    cy={132 - b * 8}
                    r={isBusy ? 3.5 + (b % 2) * 1.5 : 2.5}
                    fill="rgba(255,255,255,0.85)"
                    style={{
                      animationName: 'lab-bubble',
                      animationDuration: `${isBusy ? 0.65 + b * 0.13 : 2.2 + b * 0.6}s`,
                      animationTimingFunction: 'ease-in',
                      animationIterationCount: 'infinite',
                      animationDelay: `${b * 0.14}s`,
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

          {/* MYSTICAL MIST / CURTAIN REVEAL OVERLAY */}
          {labPhase === 'mist' && (
            <div
              key={mistKey}
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 12,
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {/* Soft frosted backdrop veil */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backdropFilter: 'blur(7px)',
                  background: `radial-gradient(circle at 46% 52%, rgba(255,255,255,0.9) 0%, ${selectedTrait.liquidGlow}cc 55%, rgba(244,250,248,0.88) 100%)`,
                  animationName: 'mist-veil-in',
                  animationDuration: '1.32s',
                  animationTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  animationFillMode: 'forwards',
                }}
              />

              {/* Left billowing mist curtain parting smoothly */}
              <svg
                viewBox="0 0 220 260"
                style={{
                  position: 'absolute',
                  left: -16,
                  top: 0,
                  width: '68%',
                  height: '100%',
                  animationName: 'mist-curtain-left',
                  animationDuration: '1.35s',
                  animationTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  animationFillMode: 'forwards',
                }}
              >
                <g opacity="0.95">
                  <circle cx="70" cy="70" r="68" fill="#FFFFFF" />
                  <circle cx="122" cy="128" r="76" fill={selectedTrait.liquidGlow} opacity="0.52" />
                  <circle cx="62" cy="182" r="72" fill="#FFFFFF" />
                  <circle cx="134" cy="64" r="52" fill="#FFFFFF" opacity="0.88" />
                </g>
              </svg>

              {/* Right billowing mist curtain parting smoothly */}
              <svg
                viewBox="0 0 220 260"
                style={{
                  position: 'absolute',
                  right: -16,
                  top: 0,
                  width: '68%',
                  height: '100%',
                  animationName: 'mist-curtain-right',
                  animationDuration: '1.35s',
                  animationTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  animationFillMode: 'forwards',
                }}
              >
                <g opacity="0.95">
                  <circle cx="150" cy="72" r="68" fill="#FFFFFF" />
                  <circle cx="96" cy="134" r="76" fill={selectedTrait.liquidGlow} opacity="0.52" />
                  <circle cx="158" cy="186" r="72" fill="#FFFFFF" />
                  <circle cx="88" cy="62" r="52" fill="#FFFFFF" opacity="0.88" />
                </g>
              </svg>

              {/* Gentle mysterious status whisper inside the mist */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 3,
                  background: 'rgba(255, 255, 255, 0.88)',
                  border: `1px solid ${selectedTrait.liquidColor}55`,
                  color: 'var(--ink-primary)',
                  padding: '6px 14px',
                  borderRadius: 999,
                  fontSize: 12.5,
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Sparkles size={13} color={selectedTrait.liquidColor} />
                Dönüşüm gerçekleşiyor...
              </div>
            </div>
          )}

          {/* Soft golden-aqua reveal burst right as the mist parts */}
          {labPhase === 'revealed' && (
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '36%',
                top: '48%',
                width: 170,
                height: 170,
                marginLeft: -85,
                marginTop: -85,
                borderRadius: 999,
                background: `radial-gradient(circle, ${selectedTrait.liquidGlow} 0%, transparent 72%)`,
                pointerEvents: 'none',
                zIndex: 10,
                animationName: 'reveal-glow-burst',
                animationDuration: '0.68s',
                animationTimingFunction: 'ease-out',
                animationFillMode: 'forwards',
              }}
            />
          )}
        </div>

        {justRevealedName && (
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
            {justRevealedName}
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
                onMouseEnter={() => !isBusy && setSelectedTrait(trait)}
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
                    disabled={isBusy}
                    onClick={() => handleToggleWithMist(trait)}
                    style={{ width: '100%', padding: '8px 12px', fontSize: 13 }}
                  >
                    {equipped ? (
                      <>
                        <Check size={14} /> Takılı (Çıkar)
                      </>
                    ) : (
                      'Sis ile Maskota Tak'
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    className={readyWithIngredient ? 'btn-primary' : 'btn-soft'}
                    disabled={isBusy || !canAfford}
                    onClick={() => handleMix(trait)}
                    style={{ width: '100%', padding: '8px 12px', fontSize: 13 }}
                  >
                    <FlaskConical size={14} />
                    {isBusy && selectedTrait.id === trait.id
                      ? labPhase === 'mist'
                        ? 'Sis Dağılıyor...'
                        : 'Karıştırılıyor...'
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
