import React, { useId } from 'react';
import type { AccessorySlot, EquippedAccessories, GrowthStage, SpeciesId } from '../types';
import { WARDROBE_ITEMS } from '../data/gameData';
import { AccessoryGraphic } from './AccessoryArt';

interface AxolotlAvatarProps {
  species: SpeciesId;
  stage: GrowthStage;
  mode?: 'stand' | 'swim';
  equippedTraits?: string[];
  equippedAccessory?: string | null;
  equippedAccessories?: EquippedAccessories;
  size?: number;
  idleAnimate?: boolean;
  className?: string;
}

function resolveAccessories(
  equippedAccessories?: EquippedAccessories,
  legacySingle?: string | null
): EquippedAccessories {
  const result: EquippedAccessories = { ...(equippedAccessories || {}) };
  if (legacySingle) {
    const item = WARDROBE_ITEMS.find((w) => w.id === legacySingle);
    const slot: AccessorySlot = item?.slot ?? 'head';
    if (!result[slot]) result[slot] = legacySingle;
  }
  return result;
}

export const AxolotlAvatar: React.FC<AxolotlAvatarProps> = ({
  species,
  stage,
  mode = 'stand',
  equippedTraits = [],
  equippedAccessory = null,
  equippedAccessories,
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
  const worn = resolveAccessories(equippedAccessories, equippedAccessory);

  // Exact measured per-stage anatomical anchor coordinates in 200x200 viewBox space
  const anchors =
    mode === 'swim'
      ? {
          headX: 132,
          crownY: 66,
          headScale: 0.78,
          headTilt: 10,
          flowerX: 152,
          flowerY: 74,
          flowerTilt: 18,
          eyeX: 136,
          eyeY: 94,
          eyeSpread: 17,
          eyeScale: 0.8,
          eyeTilt: 8,
          neckX: 120,
          neckY: 120,
          neckScale: 0.75,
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
          crownY: 18,
          headScale: 1.08,
          headTilt: -4,
          flowerX: 146,
          flowerY: 31,
          flowerTilt: 22,
          eyeX: 116,
          eyeY: 59,
          eyeSpread: 25,
          eyeScale: 1.06,
          eyeTilt: -2,
          neckX: 114,
          neckY: 103,
          neckScale: 0.96,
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
          crownY: 37,
          headScale: 0.95,
          headTilt: -4,
          flowerX: 138,
          flowerY: 47,
          flowerTilt: 18,
          eyeX: 113,
          eyeY: 67,
          eyeSpread: 20,
          eyeScale: 0.93,
          eyeTilt: -2,
          neckX: 112,
          neckY: 101,
          neckScale: 0.88,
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
          headScale: 0.94,
          headTilt: 3,
          flowerX: 110,
          flowerY: 45,
          flowerTilt: 18,
          eyeX: 84,
          eyeY: 59,
          eyeSpread: 19,
          eyeScale: 0.9,
          eyeTilt: 2,
          neckX: 84,
          neckY: 94,
          neckScale: 0.92,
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

        {/* Yıldızlı Ay Parıltısı */}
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

        {/* Parlayan Solungaçlar */}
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

        {/* Buz & Isı Aurası */}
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

        {/* Rüzgâr Kanatları */}
        {hasTrait('kanat') && mode === 'stand' && (
          <g transform={`translate(${anchors.shoulderX - 102}, ${anchors.shoulderY - 118})`}>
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

      {/* FRONT LAYER SVG: Fen Lab traits + Multi-slot calibrated cel-shaded accessories */}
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
          <linearGradient id={`leafGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9CE2A6" />
            <stop offset="100%" stopColor="#4FA868" />
          </linearGradient>
        </defs>

        {/* Renk Değiştiren Pullar */}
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

        {/* Parlayan Solungaçlar */}
        {hasTrait('parlayan-solungac') && (
          <g>
            <circle className="animate-twinkle" cx={anchors.headX - anchors.gillSpread - 8} cy={anchors.gillCenterY - 18} r="3" fill="#B5FFF3" />
            <circle className="animate-twinkle" cx={anchors.headX + anchors.gillSpread + 10} cy={anchors.gillCenterY - 14} r="2.8" fill="#B5FFF3" style={{ animationDelay: '0.6s' }} />
            <circle className="animate-twinkle" cx={anchors.headX - anchors.gillSpread - 12} cy={anchors.gillCenterY + 6} r="2.2" fill="#7BF7E0" style={{ animationDelay: '1.1s' }} />
            <circle className="animate-twinkle" cx={anchors.headX + anchors.gillSpread + 12} cy={anchors.gillCenterY + 10} r="2.4" fill="#7BF7E0" style={{ animationDelay: '0.3s' }} />
          </g>
        )}

        {/* Yıldızlı Ay Parıltısı */}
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

        {/* Buz & Isı Aurası */}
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

        {/* Kıvılcımlı Kuyruk */}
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

        {/* Doğa Filizi Tacı (Fen Lab) */}
        {hasTrait('geri-donusum') && (
          <g transform={`translate(${anchors.headX}, ${anchors.crownY + 2})`}>
            <path d="M-24 6 Q0 -4 24 6" fill="none" stroke="#467A4F" strokeWidth="2.8" strokeLinecap="round" />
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

        {/* ====== MULTI-SLOT CALIBRATED ACCESSORIES ====== */}

        {/* SLOT 1: NECK (Bowtie / Scarf) */}
        {worn.neck && mode === 'stand' && (
          <g transform={`translate(${anchors.neckX}, ${anchors.neckY}) scale(${anchors.neckScale})`}>
            <AccessoryGraphic id={worn.neck} uid={`${uid}-neck`} />
          </g>
        )}

        {/* SLOT 2: EYES (Glasses / Diving Goggles — goggles also stay on while swimming!) */}
        {worn.eyes && (mode === 'stand' || worn.eyes === 'acc-goggles') && (
          <g
            transform={`translate(${anchors.eyeX}, ${anchors.eyeY}) rotate(${anchors.eyeTilt}) scale(${anchors.eyeScale})`}
          >
            <AccessoryGraphic
              id={worn.eyes}
              uid={`${uid}-eyes`}
              eyeSpread={anchors.eyeSpread / anchors.eyeScale}
            />
          </g>
        )}

        {/* SLOT 3: HEAD (Beret / Captain Cap / Lotus Flower — stays securely on in stand & swim!) */}
        {worn.head && worn.head === 'acc-flower' && (
          <g
            transform={`translate(${anchors.flowerX}, ${anchors.flowerY}) rotate(${anchors.flowerTilt}) scale(${anchors.headScale * 0.92})`}
          >
            <AccessoryGraphic id="acc-flower" uid={`${uid}-head`} />
          </g>
        )}

        {worn.head && worn.head !== 'acc-flower' && (
          <g
            transform={`translate(${anchors.headX}, ${anchors.crownY + (worn.head === 'acc-captain' ? 1 : 3)}) rotate(${anchors.headTilt}) scale(${anchors.headScale})`}
          >
            <AccessoryGraphic id={worn.head} uid={`${uid}-head`} />
          </g>
        )}
      </svg>
    </div>
  );
};
