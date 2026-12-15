import React, { useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { SPECIES_LIST, SPECIES_MAP } from '../data/gameData';
import type { SpeciesId } from '../types';
import { AxolotlAvatar } from './AxolotlAvatar';
import { soundEngine } from '../utils/sound';

interface EggHatchScreenProps {
  initialName?: string;
  onComplete: (species: SpeciesId, studentName: string) => void;
}

export const EggHatchScreen: React.FC<EggHatchScreenProps> = ({
  initialName = '',
  onComplete,
}) => {
  const [name, setName] = useState(initialName);
  const [taps, setTaps] = useState(0);
  const [wobbleKey, setWobbleKey] = useState(0);
  const [hatchedSpecies, setHatchedSpecies] = useState<SpeciesId | null>(null);

  const handleEggTap = () => {
    if (hatchedSpecies || taps >= 3) return;
    const nextTaps = taps + 1;
    setTaps(nextTaps);
    setWobbleKey((k) => k + 1);

    if (nextTaps < 3) {
      soundEngine.playCrack();
    } else {
      const randomSpecies =
        SPECIES_LIST[Math.floor(Math.random() * SPECIES_LIST.length)].id;
      soundEngine.playHatchCelebration();
      setTimeout(() => {
        setHatchedSpecies(randomSpecies);
      }, 280);
    }
  };

  const speciesInfo = hatchedSpecies ? SPECIES_MAP[hatchedSpecies] : null;

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-ground)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        className="surface-card animate-pop-in"
        style={{
          maxWidth: 540,
          width: '100%',
          padding: '32px 28px',
          textAlign: 'center',
        }}
      >
        {/* Product Mark */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '5px 14px',
            borderRadius: 999,
            background: 'var(--brand-teal-soft)',
            color: 'var(--brand-teal-dark)',
            fontWeight: 700,
            fontSize: 13,
            marginBottom: 14,
          }}
        >
          <Sparkles size={14} />
          axostudy · 5. Sınıf Su Patikası
        </div>

        {!hatchedSpecies ? (
          <>
            <h1 style={{ fontSize: 28, margin: '0 0 8px', color: 'var(--ink-primary)' }}>
              Yol Arkadaşın Yumurtada!
            </h1>
            <p style={{ margin: '0 auto 20px', maxWidth: 400, color: 'var(--ink-secondary)', fontSize: 14.5 }}>
              10 farklı aksolotl türünden hangisi çıkacak? Yumurtaya{' '}
              <strong>{Math.max(0, 3 - taps)} kez</strong> dokunup çatlat!
            </p>

            {/* Optional Name Input */}
            <div style={{ maxWidth: 300, margin: '0 auto 22px' }}>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 24))}
                placeholder="Adın nedir? (isteğe bağlı)"
                aria-label="Öğrenci adı"
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  borderRadius: 999,
                  border: '1px solid var(--border-strong)',
                  background: 'var(--bg-ground)',
                  fontSize: 14,
                  fontFamily: 'var(--font-body)',
                  textAlign: 'center',
                  color: 'var(--ink-primary)',
                }}
              />
            </div>

            {/* Interactive Egg Pond */}
            <button
              type="button"
              onClick={handleEggTap}
              aria-label="Yumurtaya dokun"
              style={{
                background: 'radial-gradient(circle at 50% 60%, #E7F5F4 0%, #F7F4EC 72%)',
                border: '1px solid var(--border-hairline)',
                borderRadius: 28,
                width: 240,
                height: 240,
                margin: '0 auto 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                transition: 'transform 0.15s ease',
              }}
            >
              <div
                key={wobbleKey}
                className={wobbleKey > 0 ? 'animate-egg-wobble' : 'animate-egg-float'}
                style={{ position: 'relative', width: 175, height: 175 }}
              >
                <img
                  src={`${import.meta.env.BASE_URL}sprites/egg.png`}
                  alt="Aksolotl yumurtası"
                  draggable={false}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />

                {/* Progressive glowing crack lines */}
                {taps >= 1 && (
                  <svg
                    viewBox="0 0 180 180"
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
                  >
                    <path
                      d="M72 78 L86 90 L78 104 L94 114"
                      fill="none"
                      stroke="#6E3B4E"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {taps >= 2 && (
                      <>
                        <path
                          d="M110 68 L96 86 L108 98 L95 114"
                          fill="none"
                          stroke="#6E3B4E"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle cx="92" cy="94" r="18" fill="#FFF7D1" opacity="0.55" filter="blur(6px)" />
                      </>
                    )}
                  </svg>
                )}
              </div>
            </button>

            {/* Tap Progress Dots */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 14 }}>
              {[1, 2, 3].map((step) => (
                <span
                  key={step}
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 999,
                    background: taps >= step ? 'var(--accent-coral)' : 'var(--border-hairline)',
                    transition: 'background-color 0.2s ease',
                  }}
                />
              ))}
            </div>

            <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
              Pembe, Vahşi, Altın, Albino, Siyah, Bakır, Mozaik, Benekli, Lavanta veya Parlayan…
            </div>
          </>
        ) : (
          speciesInfo && (
            <div className="animate-pop-in">
              <div
                style={{
                  display: 'inline-block',
                  padding: '4px 12px',
                  borderRadius: 999,
                  background: speciesInfo.softBg,
                  color: speciesInfo.accent,
                  fontWeight: 800,
                  fontSize: 12.5,
                  marginBottom: 8,
                }}
              >
                {speciesInfo.rarity} Tür · Evre 1 Yavru
              </div>

              <h1 style={{ fontSize: 28, margin: '0 0 6px', color: 'var(--ink-primary)' }}>
                Merhaba, {speciesInfo.name}!
              </h1>
              <p style={{ margin: '0 auto 18px', maxWidth: 380, color: 'var(--ink-secondary)', fontSize: 14.5 }}>
                {speciesInfo.description}
              </p>

              <div
                style={{
                  width: 224,
                  height: 224,
                  margin: '0 auto 22px',
                  borderRadius: 28,
                  background: speciesInfo.softBg,
                  border: '1px solid var(--border-hairline)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <AxolotlAvatar species={hatchedSpecies} stage={1} size={186} idleAnimate />
              </div>

              <button
                type="button"
                className="btn-primary"
                onClick={() => onComplete(hatchedSpecies, name.trim())}
                style={{ padding: '12px 28px', fontSize: 15 }}
              >
                Hadi Başlayalım
                <ArrowRight size={17} />
              </button>
            </div>
          )
        )}

        {!hatchedSpecies && (
          <a href="#ogretmen" className="text-link" style={{ marginTop: 16 }}>
            Öğretmen misin? Öğretmen paneline geç
          </a>
        )}
      </div>
    </div>
  );
};
