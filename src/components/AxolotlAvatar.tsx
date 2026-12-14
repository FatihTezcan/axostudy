import React from 'react';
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
  const spriteSrc =
    mode === 'swim'
      ? `/sprites/${species}/swim.png`
      : `/sprites/${species}/stage${stage}.png`;

  const hasTrait = (id: string) => equippedTraits.includes(id);

  // Per-stage anchor adjustments (in 200x200 SVG coordinate space)
  const headY = mode === 'swim' ? 68 : stage === 1 ? 58 : stage === 2 ? 42 : 34;
  const headX = mode === 'swim' ? 128 : 104;
  const eyeY = mode === 'swim' ? 92 : stage === 1 ? 98 : stage === 2 ? 78 : 72;
  const neckY = mode === 'swim' ? 122 : stage === 1 ? 132 : stage === 2 ? 116 : 108;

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
      {/* Back Layer SVG: Wings & Glow Auras behind the sprite */}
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
        {/* Parlayan Solungaç aura */}
        {hasTrait('parlayan-solungac') && (
          <g opacity="0.72">
            <ellipse cx={headX - 46} cy={headY + 24} rx="24" ry="26" fill="#4FF0D6" filter="blur(10px)" />
            <ellipse cx={headX + 46} cy={headY + 24} rx="24" ry="26" fill="#4FF0D6" filter="blur(10px)" />
          </g>
        )}

        {/* Buz & Ateş aurası */}
        {hasTrait('buz-ates') && (
          <g>
            <circle cx="48" cy="118" r="24" fill="#9BDDFB" opacity="0.34" filter="blur(8px)" />
            <circle cx="152" cy="116" r="24" fill="#FF9E6B" opacity="0.34" filter="blur(8px)" />
          </g>
        )}

        {/* Rüzgâr Kanatları (behind back) */}
        {hasTrait('kanat') && mode === 'stand' && (
          <g className="animate-wing">
            <path
              d="M78 112 C40 82, 14 96, 22 126 C28 144, 54 144, 78 130 Z"
              fill="rgba(164, 231, 247, 0.85)"
              stroke="#3B8DA6"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M66 116 C44 102, 28 108, 32 122"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M126 112 C164 82, 190 96, 182 126 C176 144, 150 144, 126 130 Z"
              fill="rgba(164, 231, 247, 0.85)"
              stroke="#3B8DA6"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M138 116 C160 102, 176 108, 172 122"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        )}
        {hasTrait('kanat') && mode === 'swim' && (
          <g className="animate-wing">
            <path
              d="M95 88 C74 44, 48 48, 56 80 C62 96, 78 100, 95 96 Z"
              fill="rgba(164, 231, 247, 0.85)"
              stroke="#3B8DA6"
              strokeWidth="2.6"
            />
          </g>
        )}
      </svg>

      {/* Main Illustrated Character Sprite */}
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
            ? 'drop-shadow(0 0 8px rgba(62, 224, 196, 0.45))'
            : species === 'parlayan'
            ? 'drop-shadow(0 0 7px rgba(64, 214, 176, 0.35))'
            : 'drop-shadow(0 4px 6px rgba(45, 55, 65, 0.12))',
        }}
      />

      {/* Front Layer SVG: Accessories + Sparkles/Traits */}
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
        {/* Yıldızlı Ay Parıltısı */}
        {hasTrait('yildizli') && (
          <g>
            <path
              d="M36 44 C30 48, 30 58, 38 61 C32 61, 26 56, 27 49 C28 44, 32 42, 36 44 Z"
              fill="#F2C95D"
              stroke="#8F6B24"
              strokeWidth="1.5"
            />
            <polygon
              className="animate-twinkle"
              points="168,38 171,45 178,46 172,51 174,58 168,54 162,58 164,51 158,46 165,45"
              fill="#FFE07D"
              stroke="#A37A29"
              strokeWidth="1.2"
            />
            <circle className="animate-twinkle" cx="156" cy="70" r="3" fill="#B5C4FF" />
            <circle className="animate-twinkle" cx="44" cy="76" r="2.6" fill="#FFE07D" />
          </g>
        )}

        {/* Renk Değiştiren Pullar */}
        {hasTrait('pul') && (
          <g opacity="0.88">
            <path d="M96 132 Q102 124 108 132 Q102 140 96 132 Z" fill="#F2B8E8" stroke="#9B5994" strokeWidth="1.2" />
            <path d="M110 140 Q115 133 120 140 Q115 147 110 140 Z" fill="#AEE6F5" stroke="#4D8CA0" strokeWidth="1.2" />
            <path d="M84 142 Q89 135 94 142 Q89 149 84 142 Z" fill="#FCE29C" stroke="#A6822E" strokeWidth="1.2" />
          </g>
        )}

        {/* Buz & Ateş küçük parçacıklar */}
        {hasTrait('buz-ates') && (
          <g>
            <path
              d="M38 112 L42 104 L46 112 L42 120 Z"
              fill="#BCEBFF"
              stroke="#3D8FB3"
              strokeWidth="1.5"
            />
            <path
              d="M160 116 C158 107, 165 103, 164 96 C170 102, 171 112, 166 117 C163 119, 160 118, 160 116 Z"
              fill="#FF9B6A"
              stroke="#B54D28"
              strokeWidth="1.4"
            />
          </g>
        )}

        {/* Kıvılcımlı Kuyruk */}
        {hasTrait('kivilcim') && (
          <g className="animate-twinkle">
            <polygon
              points={mode === 'swim' ? '34,90 44,82 40,94 50,94 36,108 40,96 30,96' : '32,124 43,115 39,127 49,127 35,142 39,129 29,129'}
              fill="#FFE169"
              stroke="#B88414"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Doğa Filizi Tacı (Fen Geri Dönüşüm) */}
        {hasTrait('geri-donusum') && (
          <g transform={`translate(${headX}, ${headY + 4})`}>
            <path d="M0 4 Q0 -10 0 -14" stroke="#3D7A4C" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path
              d="M0 -10 C-14 -20, -24 -10, -10 -2 C-5 1, -1 -4, 0 -10 Z"
              fill="#7ED18F"
              stroke="#356E43"
              strokeWidth="2"
            />
            <path
              d="M0 -12 C14 -24, 24 -12, 10 -3 C5 0, 1 -5, 0 -12 Z"
              fill="#5CBF74"
              stroke="#356E43"
              strokeWidth="2"
            />
          </g>
        )}

        {/* Wardrobe Accessories (shown primarily cleanly in stand mode, and softly adapted in swim mode) */}
        {equippedAccessory === 'acc-beret' && (
          <g transform={`translate(${headX}, ${headY + 4}) rotate(-7)`}>
            <ellipse cx="0" cy="4" rx="30" ry="12" fill="#E39558" stroke="#6E3F22" strokeWidth="2.5" />
            <path d="M-24 2 C-18 -14, 18 -14, 24 2" fill="#ECA46B" stroke="#6E3F22" strokeWidth="2.5" />
            <path d="M0 -11 L3 -17" stroke="#6E3F22" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        )}

        {equippedAccessory === 'acc-glasses' && mode === 'stand' && (
          <g transform={`translate(${headX}, ${eyeY})`}>
            <circle cx="-17" cy="0" r="12" fill="rgba(255,255,255,0.28)" stroke="#3D5A66" strokeWidth="2.6" />
            <circle cx="17" cy="0" r="12" fill="rgba(255,255,255,0.28)" stroke="#3D5A66" strokeWidth="2.6" />
            <path d="M-5 0 Q0 -3 5 0" fill="none" stroke="#3D5A66" strokeWidth="2.6" />
          </g>
        )}

        {equippedAccessory === 'acc-bowtie' && mode === 'stand' && (
          <g transform={`translate(${headX}, ${neckY})`}>
            <polygon points="-18,-8 -3,0 -18,8" fill="#E66F83" stroke="#753042" strokeWidth="2.2" strokeLinejoin="round" />
            <polygon points="18,-8 3,0 18,8" fill="#E66F83" stroke="#753042" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="0" cy="0" r="4.5" fill="#F294A4" stroke="#753042" strokeWidth="2.2" />
          </g>
        )}

        {equippedAccessory === 'acc-flower' && (
          <g transform={`translate(${headX + 26}, ${headY + 12})`}>
            <circle cx="0" cy="-7" r="6" fill="#FAD0DC" stroke="#8C4257" strokeWidth="1.8" />
            <circle cx="7" cy="-1" r="6" fill="#F7B8CB" stroke="#8C4257" strokeWidth="1.8" />
            <circle cx="4" cy="7" r="6" fill="#FAD0DC" stroke="#8C4257" strokeWidth="1.8" />
            <circle cx="-4" cy="7" r="6" fill="#F7B8CB" stroke="#8C4257" strokeWidth="1.8" />
            <circle cx="-7" cy="-1" r="6" fill="#FAD0DC" stroke="#8C4257" strokeWidth="1.8" />
            <circle cx="0" cy="1" r="4.5" fill="#F6D068" stroke="#9A721E" strokeWidth="1.6" />
          </g>
        )}

        {equippedAccessory === 'acc-scarf' && mode === 'stand' && (
          <g transform={`translate(${headX}, ${neckY - 2})`}>
            <path
              d="M-24 -2 Q0 10 24 -2 Q26 7 20 11 Q0 19 -20 11 Q-26 7 -24 -2 Z"
              fill="#72AFCB"
              stroke="#335C70"
              strokeWidth="2.2"
            />
            <path
              d="M10 8 L18 26 L6 27 L3 10 Z"
              fill="#5D9BBA"
              stroke="#335C70"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </g>
        )}
      </svg>
    </div>
  );
};
