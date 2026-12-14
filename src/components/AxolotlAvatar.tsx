import React, { useId } from 'react';
import type { GrowthStage, SpeciesId } from '../types';

interface AxolotlAvatarProps {
  species: SpeciesId;
  stage: GrowthStage;
  mode?: 'stand' | 'swim';
  equippedTraits?: string[];
  equippedAccessory?: string | null;
  size?: number;
  idleAnimate?: boolean;
  className?: string;
}

export const AxolotlAvatar: React.FC<AxolotlAvatarProps> = ({
  species,
  stage,
  mode = 'stand',
  equippedTraits = [],
  equippedAccessory = null,
  size = 180,
  idleAnimate = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const baseUrl = import.meta.env.BASE_URL;
  const spriteSrc =
    mode === 'swim'
      ? `${baseUrl}sprites/${species}/swim.png`
      : `${baseUrl}sprites/${species}/stage${stage}.png`;

  const hasTrait = (id: string) => equippedTraits.includes(id);

  // Exact measured per-stage anatomical anchor coordinates in 200x200 viewBox space
  const anchors =
    mode === 'swim'
      ? {
          headX: 130,
          crownY: 64,
          eyeY: 94,
          eyeSpread: 18,
          neckY: 122,
          shoulderX: 100,
          shoulderY: 100,
          gillCenterY: 82,
          gillSpread: 44,
          tailX: 34,
          tailY: 96,
          bellyX: 114,
          bellyY: 124,
        }
      : stage === 1
      ? {
          headX: 114,
          crownY: 16,
          eyeY: 59,
          eyeSpread: 25,
          neckY: 104,
          shoulderX: 110,
          shoulderY: 108,
          gillCenterY: 54,
          gillSpread: 60,
          tailX: 34,
          tailY: 136,
          bellyX: 114,
          bellyY: 136,
        }
      : stage === 2
      ? {
          headX: 112,
          crownY: 36,
          eyeY: 68,
          eyeSpread: 20,
          neckY: 102,
          shoulderX: 110,
          shoulderY: 108,
          gillCenterY: 58,
          gillSpread: 56,
          tailX: 36,
          tailY: 134,
          bellyX: 112,
          bellyY: 134,
        }
      : {
          headX: 84,
          crownY: 34,
          eyeY: 60,
          eyeSpread: 19,
          neckY: 94,
          shoulderX: 86,
          shoulderY: 104,
          gillCenterY: 54,
          gillSpread: 54,
          tailX: 168,
          tailY: 116,
          bellyX: 84,
          bellyY: 132,
        };

  return (
    <div
      className={`${idleAnimate ? 'animate-axo-idle' : ''} ${className}`}
      style={{
        position: 'relative',
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
        pointerEvents: 'none',
      }}
    >
      {/* BACK LAYER SVG: Organic cel-shaded wings, gill bioluminescence & elemental auras behind sprite */}
      <svg
        viewBox="0 0 200 200"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          zIndex: 1,
          overflow: 'visible',
        }}
      >
        <defs>
          <linearGradient id={`wingGradL-${uid}`} x1="100%" y1="30%" x2="0%" y2="80%">
            <stop offset="0%" stopColor="#E6FBFF" stopOpacity="0.96" />
            <stop offset="55%" stopColor="#9CE2F2" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#77C3DC" stopOpacity="0.82" />
          </linearGradient>
          <linearGradient id={`wingGradR-${uid}`} x1="0%" y1="30%" x2="100%" y2="80%">
            <stop offset="0%" stopColor="#E6FBFF" stopOpacity="0.96" />
            <stop offset="55%" stopColor="#9CE2F2" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#77C3DC" stopOpacity="0.82" />
          </linearGradient>
          <radialGradient id={`gillGlow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#79FFE8" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#35D4BF" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#35D4BF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`moonAura-${uid}`} cx="50%" cy="46%" r="50%">
            <stop offset="0%" stopColor="#FFF2B8" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#B8C5FF" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#B8C5FF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`iceAura-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#B4EBFF" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#B4EBFF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`heatAura-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFBA8C" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#FFBA8C" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Yıldızlı Ay Parıltısı: Soft moonlit halo behind silhouette */}
        {hasTrait('yildizli') && (
          <g className="animate-aura">
            <circle cx={anchors.headX} cy={anchors.gillCenterY + 30} r="76" fill={`url(#moonAura-${uid})`} />
            <ellipse
              cx={anchors.headX}
              cy={anchors.gillCenterY + 26}
              rx="70"
              ry="52"
              fill="none"
              stroke="rgba(232, 206, 128, 0.45)"
              strokeWidth="1.6"
              strokeDasharray="6 8"
              transform={`rotate(-12 ${anchors.headX} ${anchors.gillCenterY + 26})`}
            />
          </g>
        )}

        {/* Parlayan Solungaçlar: Soft fan-shaped bioluminescent glow hugging both gill clusters */}
        {hasTrait('parlayan-solungac') && (
          <g className="animate-aura">
            <ellipse
              cx={anchors.headX - anchors.gillSpread}
              cy={anchors.gillCenterY}
              rx="34"
              ry="38"
              fill={`url(#gillGlow-${uid})`}
              transform={`rotate(-18 ${anchors.headX - anchors.gillSpread} ${anchors.gillCenterY})`}
            />
            <ellipse
              cx={anchors.headX + anchors.gillSpread}
              cy={anchors.gillCenterY}
              rx="34"
              ry="38"
              fill={`url(#gillGlow-${uid})`}
              transform={`rotate(18 ${anchors.headX + anchors.gillSpread} ${anchors.gillCenterY})`}
            />
          </g>
        )}

        {/* Buz & Isı Aurası: Harmonious dual-elemental soft mist swirling behind */}
        {hasTrait('buz-ates') && (
          <g className="animate-aura">
            <ellipse cx={anchors.headX - 36} cy={anchors.shoulderY + 8} rx="44" ry="48" fill={`url(#iceAura-${uid})`} />
            <ellipse cx={anchors.headX + 36} cy={anchors.shoulderY + 4} rx="44" ry="48" fill={`url(#heatAura-${uid})`} />
            <path
              d={`M ${anchors.headX - 58} ${anchors.shoulderY + 28} C ${anchors.headX - 72} ${anchors.shoulderY - 10}, ${anchors.headX - 30} ${anchors.shoulderY - 40}, ${anchors.headX - 6} ${anchors.shoulderY - 26}`}
              fill="none"
              stroke="rgba(128, 212, 245, 0.6)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d={`M ${anchors.headX + 58} ${anchors.shoulderY + 28} C ${anchors.headX + 72} ${anchors.shoulderY - 10}, ${anchors.headX + 30} ${anchors.shoulderY - 40}, ${anchors.headX + 6} ${anchors.shoulderY - 26}`}
              fill="none"
              stroke="rgba(247, 159, 108, 0.58)"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Rüzgâr Kanatları: Anatomically anchored cel-shaded aquatic fairy-fin wings matching character ink outlines */}
        {hasTrait('kanat') && mode === 'stand' && (
          <g transform={`translate(${anchors.shoulderX - 102}, ${anchors.shoulderY - 118})`}>
            {/* Left Wing */}
            <g className="animate-wing-left">
              <path
                d="M84 118 C64 92, 30 82, 18 100 C11 111, 20 124, 34 126 C24 134, 28 147, 46 146 C62 145, 76 136, 86 128 Z"
                fill={`url(#wingGradL-${uid})`}
                stroke="#5D3247"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path
                d="M78 120 C58 104, 36 100, 26 106 M76 125 C58 122, 42 126, 36 135"
                fill="none"
                stroke="rgba(255, 255, 255, 0.85)"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </g>
            {/* Right Wing */}
            <g className="animate-wing-right">
              <path
                d="M120 118 C140 92, 174 82, 186 100 C193 111, 184 124, 170 126 C180 134, 176 147, 158 146 C142 145, 128 136, 118 128 Z"
                fill={`url(#wingGradR-${uid})`}
                stroke="#5D3247"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path
                d="M126 120 C146 104, 168 100, 178 106 M128 125 C146 122, 162 126, 168 135"
                fill="none"
                stroke="rgba(255, 255, 255, 0.85)"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </g>
          </g>
        )}

        {hasTrait('kanat') && mode === 'swim' && (
          <g className="animate-wing-left" style={{ transformOrigin: '94px 96px' }}>
            <path
              d="M96 96 C78 60, 44 52, 42 74 C40 88, 56 98, 92 102 Z"
              fill={`url(#wingGradL-${uid})`}
              stroke="#5D3247"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <path
              d="M86 92 C70 74, 56 70, 50 76"
              fill="none"
              stroke="rgba(255,255,255,0.82)"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </g>
        )}
      </svg>

      {/* MAIN ILLUSTRATED CHARACTER SPRITE */}
      <img
        src={spriteSrc}
        alt={`${species} aksolotl`}
        draggable={false}
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          filter: hasTrait('parlayan-solungac')
            ? 'drop-shadow(0 0 9px rgba(62, 224, 196, 0.48))'
            : hasTrait('yildizli')
            ? 'drop-shadow(0 0 8px rgba(240, 210, 120, 0.35))'
            : species === 'parlayan'
            ? 'drop-shadow(0 0 7px rgba(64, 214, 176, 0.35))'
            : 'drop-shadow(0 4px 7px rgba(45, 55, 65, 0.12))',
        }}
      />

      {/* FRONT LAYER SVG: Smooth, anatomically contoured traits & cozy accessories */}
      <svg
        viewBox="0 0 200 200"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          zIndex: 3,
          overflow: 'visible',
        }}
      >
        <defs>
          <linearGradient id={`opalGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5C6EC" stopOpacity="0.82" />
            <stop offset="50%" stopColor="#B8ECF9" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#FCE7A2" stopOpacity="0.82" />
          </linearGradient>
          <linearGradient id={`beretGrad-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F2B077" />
            <stop offset="100%" stopColor="#D67F45" />
          </linearGradient>
          <linearGradient id={`leafGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9CE2A6" />
            <stop offset="100%" stopColor="#4FA868" />
          </linearGradient>
        </defs>

        {/* Renk Değiştiren Pullar: Delicate pearlescent crescent scales hugging the belly contour */}
        {hasTrait('pul') && (
          <g opacity="0.82" className="animate-aura" style={{ transformOrigin: `${anchors.bellyX}px ${anchors.bellyY}px` }}>
            <path
              d={`M${anchors.bellyX - 16} ${anchors.bellyY - 4} Q${anchors.bellyX - 8} ${anchors.bellyY + 4} ${anchors.bellyX} ${anchors.bellyY - 4} Q${anchors.bellyX + 8} ${anchors.bellyY + 4} ${anchors.bellyX + 16} ${anchors.bellyY - 4}`}
              fill="none"
              stroke={`url(#opalGrad-${uid})`}
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d={`M${anchors.bellyX - 11} ${anchors.bellyY + 7} Q${anchors.bellyX} ${anchors.bellyY + 14} ${anchors.bellyX + 11} ${anchors.bellyY + 7}`}
              fill="none"
              stroke={`url(#opalGrad-${uid})`}
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <circle cx={anchors.bellyX - 14} cy={anchors.bellyY + 12} r="2.2" fill="#FFF7D6" opacity="0.9" />
            <circle cx={anchors.bellyX + 14} cy={anchors.bellyY + 3} r="2" fill="#D5F6FF" opacity="0.9" />
          </g>
        )}

        {/* Parlayan Solungaçlar: Tiny bioluminescent light motes drifting off the gill tips */}
        {hasTrait('parlayan-solungac') && (
          <g>
            <circle className="animate-twinkle" cx={anchors.headX - anchors.gillSpread - 8} cy={anchors.gillCenterY - 18} r="3" fill="#B5FFF3" />
            <circle className="animate-twinkle" cx={anchors.headX + anchors.gillSpread + 10} cy={anchors.gillCenterY - 14} r="2.8" fill="#B5FFF3" style={{ animationDelay: '0.6s' }} />
            <circle className="animate-twinkle" cx={anchors.headX - anchors.gillSpread - 12} cy={anchors.gillCenterY + 6} r="2.2" fill="#7BF7E0" style={{ animationDelay: '1.1s' }} />
            <circle className="animate-twinkle" cx={anchors.headX + anchors.gillSpread + 12} cy={anchors.gillCenterY + 10} r="2.4" fill="#7BF7E0" style={{ animationDelay: '0.3s' }} />
          </g>
        )}

        {/* Yıldızlı Ay Parıltısı: Refined 4-point celestial star glints & soft crescent accent */}
        {hasTrait('yildizli') && (
          <g>
            <path
              className="animate-twinkle"
              d={`M${anchors.headX - 54} ${anchors.crownY + 4} Q${anchors.headX - 50} ${anchors.crownY + 11} ${anchors.headX - 43} ${anchors.crownY + 13} Q${anchors.headX - 50} ${anchors.crownY + 15} ${anchors.headX - 54} ${anchors.crownY + 22} Q${anchors.headX - 56} ${anchors.crownY + 15} ${anchors.headX - 63} ${anchors.crownY + 13} Q${anchors.headX - 56} ${anchors.crownY + 11} ${anchors.headX - 54} ${anchors.crownY + 4} Z`}
              fill="#FFE793"
              stroke="#9C7A2B"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              className="animate-twinkle"
              style={{ animationDelay: '0.8s' }}
              d={`M${anchors.headX + 54} ${anchors.crownY + 2} Q${anchors.headX + 56} ${anchors.crownY + 7} ${anchors.headX + 61} ${anchors.crownY + 9} Q${anchors.headX + 56} ${anchors.crownY + 11} ${anchors.headX + 54} ${anchors.crownY + 16} Q${anchors.headX + 52} ${anchors.crownY + 11} ${anchors.headX + 47} ${anchors.crownY + 9} Q${anchors.headX + 52} ${anchors.crownY + 7} ${anchors.headX + 54} ${anchors.crownY + 2} Z`}
              fill="#D4DEFF"
              stroke="#6876B5"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            <circle className="animate-twinkle" cx={anchors.headX + 44} cy={anchors.crownY + 26} r="2.2" fill="#FFE793" style={{ animationDelay: '0.4s' }} />
            <circle className="animate-twinkle" cx={anchors.headX - 40} cy={anchors.crownY - 2} r="2" fill="#D4DEFF" style={{ animationDelay: '1.2s' }} />
          </g>
        )}

        {/* Buz & Isı Aurası: Delicate floating frost diamond & warm ember tear */}
        {hasTrait('buz-ates') && (
          <g>
            <path
              className="animate-twinkle"
              d={`M${anchors.headX - 56} ${anchors.shoulderY + 2} L${anchors.headX - 51} ${anchors.shoulderY - 6} L${anchors.headX - 46} ${anchors.shoulderY + 2} L${anchors.headX - 51} ${anchors.shoulderY + 10} Z`}
              fill="#D4F4FF"
              stroke="#4692B5"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              className="animate-twinkle"
              style={{ animationDelay: '0.7s' }}
              d={`M${anchors.headX + 51} ${anchors.shoulderY + 9} C${anchors.headX + 46} ${anchors.shoulderY + 6}, ${anchors.headX + 46} ${anchors.shoulderY - 1}, ${anchors.headX + 51} ${anchors.shoulderY - 8} C${anchors.headX + 56} ${anchors.shoulderY - 1}, ${anchors.headX + 56} ${anchors.shoulderY + 6}, ${anchors.headX + 51} ${anchors.shoulderY + 9} Z`}
              fill="#FFB384"
              stroke="#B5552E"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Kıvılcımlı Kuyruk: Sleek cel-shaded electric arcs hugging the tail fin curve */}
        {hasTrait('kivilcim') && (
          <g transform={`translate(${anchors.tailX}, ${anchors.tailY})`}>
            <circle cx="0" cy="0" r="18" fill="rgba(255, 229, 117, 0.32)" filter="blur(5px)" />
            <path
              className="animate-twinkle"
              d="M-12 -10 L-2 -14 L-6 -4 L6 -6 L-4 8 L-1 -1 L-12 2 Z"
              fill="#FFF2A6"
              stroke="#B3801A"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              className="animate-twinkle"
              style={{ animationDelay: '0.5s' }}
              d="M8 -16 Q16 -10 12 -2"
              fill="none"
              stroke="#FFE066"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle className="animate-twinkle" cx="-14" cy="10" r="2.3" fill="#FFF3AD" />
          </g>
        )}

        {/* Doğa Filizi Tacı: Snug curved botanical crown hugging the exact top of the head */}
        {hasTrait('geri-donusum') && (
          <g transform={`translate(${anchors.headX}, ${anchors.crownY + 2})`}>
            <path
              d="M-24 6 Q0 -4 24 6"
              fill="none"
              stroke="#467A4F"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M-14 2 C-24 -8, -12 -15, -4 -3 C-2 0, -8 4, -14 2 Z"
              fill={`url(#leafGrad-${uid})`}
              stroke="#355E3E"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d="M14 2 C24 -8, 12 -15, 4 -3 C2 0, 8 4, 14 2 Z"
              fill={`url(#leafGrad-${uid})`}
              stroke="#355E3E"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d="M0 -1 C-4 -13, 4 -18, 6 -8 C7 -4, 3 0, 0 -1 Z"
              fill="#B3ECBA"
              stroke="#355E3E"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="0" r="3.6" fill="#FCE08B" stroke="#7A5A1E" strokeWidth="1.5" />
          </g>
        )}

        {/* Hazine Köşesi Accessories — Contoured cleanly to the character's head/eyes/neck */}
        {equippedAccessory === 'acc-beret' && (
          <g transform={`translate(${anchors.headX}, ${anchors.crownY + 3}) rotate(-6)`}>
            <path
              d="M-27 5 C-28 -10, -10 -15, 2 -14 C16 -13, 28 -5, 26 6 C14 11, -14 11, -27 5 Z"
              fill={`url(#beretGrad-${uid})`}
              stroke="#5D3247"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <path
              d="M-22 4 Q0 9 21 4"
              fill="none"
              stroke="#5D3247"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path d="M0 -14 L3 -19" stroke="#5D3247" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}

        {equippedAccessory === 'acc-glasses' && mode === 'stand' && (
          <g transform={`translate(${anchors.headX}, ${anchors.eyeY})`}>
            <circle cx={-anchors.eyeSpread} cy="0" r="12" fill="rgba(255,255,255,0.22)" stroke="#485B68" strokeWidth="2.3" />
            <circle cx={anchors.eyeSpread} cy="0" r="12" fill="rgba(255,255,255,0.22)" stroke="#485B68" strokeWidth="2.3" />
            <path d={`M${-anchors.eyeSpread + 12} -1 Q0 -4 ${anchors.eyeSpread - 12} -1`} fill="none" stroke="#485B68" strokeWidth="2.3" strokeLinecap="round" />
          </g>
        )}

        {equippedAccessory === 'acc-bowtie' && mode === 'stand' && (
          <g transform={`translate(${anchors.headX}, ${anchors.neckY})`}>
            <path
              d="M-3 0 C-10 -8, -19 -8, -18 0 C-19 8, -10 8, -3 0 Z"
              fill="#E87387"
              stroke="#5D3247"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M3 0 C10 -8, 19 -8, 18 0 C19 8, 10 8, 3 0 Z"
              fill="#E87387"
              stroke="#5D3247"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="0" r="4.5" fill="#F7A2B1" stroke="#5D3247" strokeWidth="2.1" />
          </g>
        )}

        {equippedAccessory === 'acc-flower' && (
          <g transform={`translate(${anchors.headX + 25}, ${anchors.crownY + 13}) rotate(12)`}>
            <circle cx="0" cy="-6" r="5.5" fill="#FCD4E0" stroke="#6E3B4E" strokeWidth="1.7" />
            <circle cx="6" cy="-1" r="5.5" fill="#F8BACD" stroke="#6E3B4E" strokeWidth="1.7" />
            <circle cx="3.5" cy="6" r="5.5" fill="#FCD4E0" stroke="#6E3B4E" strokeWidth="1.7" />
            <circle cx="-3.5" cy="6" r="5.5" fill="#F8BACD" stroke="#6E3B4E" strokeWidth="1.7" />
            <circle cx="-6" cy="-1" r="5.5" fill="#FCD4E0" stroke="#6E3B4E" strokeWidth="1.7" />
            <circle cx="0" cy="1" r="4.2" fill="#F8D46B" stroke="#7A5A1E" strokeWidth="1.5" />
          </g>
        )}

        {equippedAccessory === 'acc-scarf' && mode === 'stand' && (
          <g transform={`translate(${anchors.headX}, ${anchors.neckY - 2})`}>
            <path
              d="M-23 -1 Q0 9 23 -1 C25 6, 21 11, 15 13 Q0 18 -15 13 C-21 11, -25 6, -23 -1 Z"
              fill="#77B4CF"
              stroke="#3B5B6E"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M9 9 L16 24 C13 26, 8 26, 5 24 L2 11 Z"
              fill="#62A0BD"
              stroke="#3B5B6E"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </g>
        )}
      </svg>
    </div>
  );
};
