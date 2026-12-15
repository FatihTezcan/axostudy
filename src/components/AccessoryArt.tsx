import React, { useId } from 'react';

interface AccessoryGraphicProps {
  id: string;
  uid: string;
  eyeSpread?: number;
}

/**
 * Shared cel-shaded SVG accessory illustrations matching the Pokémon-style
 * dark-plum (#5D3247) outline language of the axolotl sprites.
 * Centered at (0, 0) in local accessory space so both AxolotlAvatar and
 * WardrobeView miniature icons render the exact same high-craft art.
 */
export const AccessoryGraphic: React.FC<AccessoryGraphicProps> = ({
  id,
  uid,
  eyeSpread = 20,
}) => {
  if (id === 'acc-beret') {
    return (
      <g>
        <defs>
          <linearGradient id={`beretTop-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#F6BC83" />
            <stop offset="55%" stopColor="#E18D4E" />
            <stop offset="100%" stopColor="#C56D34" />
          </linearGradient>
          <linearGradient id={`beretBand-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8C4F32" />
            <stop offset="100%" stopColor="#693822" />
          </linearGradient>
        </defs>
        {/* Top beret stem */}
        <path
          d="M-1 -18 C-1 -24, 5 -25, 6 -20"
          fill="none"
          stroke="#5D3247"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Plush sculpted beret dome */}
        <path
          d="M-32 4 C-36 -9, -22 -19, -2 -19 C17 -19, 34 -11, 31 3 C25 11, -25 11, -32 4 Z"
          fill={`url(#beretTop-${uid})`}
          stroke="#5D3247"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Soft highlight crescent & fabric fold */}
        <path
          d="M-21 -7 C-12 -14, 6 -15, 16 -10"
          fill="none"
          stroke="rgba(255, 244, 224, 0.65)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M-18 1 C-6 -3, 8 -2, 19 1"
          fill="none"
          stroke="rgba(128, 58, 26, 0.35)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Snug curved leather rim band */}
        <path
          d="M-27 3 Q0 11 27 3 C27 8, 23 11, 18 12 Q0 16 -18 12 C-23 11, -27 8, -27 3 Z"
          fill={`url(#beretBand-${uid})`}
          stroke="#5D3247"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Tiny brass explorer compass pin */}
        <circle cx="14" cy="-2" r="4.5" fill="#FBE082" stroke="#5D3247" strokeWidth="1.6" />
        <path d="M14 -4.6 L15.4 -2 L14 0.6 L12.6 -2 Z" fill="#C95E3E" />
      </g>
    );
  }

  if (id === 'acc-captain') {
    return (
      <g>
        <defs>
          <linearGradient id={`capCrown-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E4EFF4" />
          </linearGradient>
          <linearGradient id={`capNavy-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2D6282" />
            <stop offset="100%" stopColor="#1B3E57" />
          </linearGradient>
        </defs>
        {/* Curved glossy visor peak */}
        <path
          d="M-25 7 Q0 16 25 7 C29 12, 16 18, 0 18 C-16 18, -29 12, -25 7 Z"
          fill={`url(#capNavy-${uid})`}
          stroke="#42283A"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M-12 12 Q0 15 12 12"
          fill="none"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Crisp white sailor crown */}
        <path
          d="M-29 -4 C-32 -16, -15 -21, 0 -21 C15 -21, 32 -16, 29 -4 L23 5 Q0 11 -23 5 Z"
          fill={`url(#capCrown-${uid})`}
          stroke="#42283A"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        {/* Navy hat band */}
        <path
          d="M-24 2 Q0 9 24 2 L23 8 Q0 14 -23 8 Z"
          fill={`url(#capNavy-${uid})`}
          stroke="#42283A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Golden braided cord */}
        <path
          d="M-21 7 Q0 12 21 7"
          fill="none"
          stroke="#F4C95D"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Embroidered golden anchor emblem */}
        <circle cx="0" cy="-5" r="7" fill="#1F4A66" stroke="#F4C95D" strokeWidth="1.6" />
        <path
          d="M0 -8.5 L0 -1.5 M-2.5 -6.2 L2.5 -6.2 M-3.8 -3.5 Q0 0 3.8 -3.5"
          fill="none"
          stroke="#FBE28A"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  if (id === 'acc-flower') {
    return (
      <g>
        <defs>
          <linearGradient id={`lotusOuter-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE4EC" />
            <stop offset="100%" stopColor="#F29DB6" />
          </linearGradient>
          <linearGradient id={`lotusInner-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF6F9" />
            <stop offset="100%" stopColor="#F7B2C7" />
          </linearGradient>
          <linearGradient id={`lotusLeaf-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8FD9A0" />
            <stop offset="100%" stopColor="#4A9B64" />
          </linearGradient>
        </defs>
        {/* Fresh emerald lotus leaves underneath */}
        <path
          d="M-4 6 C-16 14, -24 6, -15 -1 C-10 -4, -4 1, -4 6 Z"
          fill={`url(#lotusLeaf-${uid})`}
          stroke="#355C40"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M4 6 C17 14, 24 6, 15 -1 C10 -4, 4 1, 4 6 Z"
          fill={`url(#lotusLeaf-${uid})`}
          stroke="#355C40"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        {/* Back pointed lotus petals */}
        <path
          d="M0 4 C-16 4, -22 -10, -10 -14 C-4 -16, 0 -6, 0 4 Z"
          fill={`url(#lotusOuter-${uid})`}
          stroke="#5D3247"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M0 4 C16 4, 22 -10, 10 -14 C4 -16, 0 -6, 0 4 Z"
          fill={`url(#lotusOuter-${uid})`}
          stroke="#5D3247"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Center upright lotus petals */}
        <path
          d="M0 5 C-9 -2, -9 -16, 0 -20 C9 -16, 9 -2, 0 5 Z"
          fill={`url(#lotusInner-${uid})`}
          stroke="#5D3247"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M-2 6 C-13 8, -17 -2, -9 -6 C-4 -8, -1 -1, -2 6 Z"
          fill={`url(#lotusInner-${uid})`}
          stroke="#5D3247"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M2 6 C13 8, 17 -2, 9 -6 C4 -8, 1 -1, 2 6 Z"
          fill={`url(#lotusInner-${uid})`}
          stroke="#5D3247"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        {/* Golden glowing stamen center */}
        <circle cx="0" cy="1" r="4.8" fill="#FBD66B" stroke="#7A561D" strokeWidth="1.7" />
        <circle cx="-1.3" cy="-0.3" r="1.4" fill="#FFF7D6" />
      </g>
    );
  }

  if (id === 'acc-glasses') {
    const r = 13;
    const innerEdge = Math.max(2, eyeSpread - r);
    const outerEdge = eyeSpread + r;
    return (
      <g>
        <defs>
          <linearGradient id={`lensShine-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.46" />
            <stop offset="45%" stopColor="#D6F4FA" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#9CE0EC" stopOpacity="0.24" />
          </linearGradient>
          <linearGradient id={`frameGold-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E6B25E" />
            <stop offset="100%" stopColor="#A66A2B" />
          </linearGradient>
        </defs>
        {/* Subtle curved temple arms tucking gently toward gills */}
        <path
          d={`M${-outerEdge} -1 L${-outerEdge - 7} -4`}
          fill="none"
          stroke="#6E4420"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d={`M${outerEdge} -1 L${outerEdge + 7} -4`}
          fill="none"
          stroke="#6E4420"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* Curved scholar nose bridge */}
        <path
          d={`M${-innerEdge} -1 Q0 -6 ${innerEdge} -1`}
          fill="none"
          stroke="#6E4420"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* Left lens + double-bevel rim */}
        <circle cx={-eyeSpread} cy="0" r={r} fill={`url(#lensShine-${uid})`} stroke="#5D3247" strokeWidth="3.8" />
        <circle cx={-eyeSpread} cy="0" r={r} fill="none" stroke={`url(#frameGold-${uid})`} strokeWidth="2.1" />
        {/* Right lens + double-bevel rim */}
        <circle cx={eyeSpread} cy="0" r={r} fill={`url(#lensShine-${uid})`} stroke="#5D3247" strokeWidth="3.8" />
        <circle cx={eyeSpread} cy="0" r={r} fill="none" stroke={`url(#frameGold-${uid})`} strokeWidth="2.1" />
        {/* Crisp diagonal glass reflections */}
        <path
          d={`M${-eyeSpread - 6} -5 L${-eyeSpread - 1} -9 M${-eyeSpread - 7} 1 L${-eyeSpread + 2} -7`}
          fill="none"
          stroke="rgba(255,255,255,0.75)"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d={`M${eyeSpread - 6} -5 L${eyeSpread - 1} -9 M${eyeSpread - 7} 1 L${eyeSpread + 2} -7`}
          fill="none"
          stroke="rgba(255,255,255,0.75)"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (id === 'acc-goggles') {
    const r = 13.5;
    const innerEdge = Math.max(2, eyeSpread - r);
    const outerEdge = eyeSpread + r;
    return (
      <g>
        <defs>
          <linearGradient id={`goggleRim-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#6CE0EB" />
            <stop offset="100%" stopColor="#288E9E" />
          </linearGradient>
          <linearGradient id={`goggleLens-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E4FBFF" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#84DFEC" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#3AB8CC" stopOpacity="0.38" />
          </linearGradient>
        </defs>
        {/* Elastic diving strap hugging head sides */}
        <path
          d={`M${-outerEdge - 2} -1 L${-outerEdge - 9} -3 M${outerEdge + 2} -1 L${outerEdge + 9} -3`}
          fill="none"
          stroke="#DE6B7F"
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        <path
          d={`M${-outerEdge - 2} -1 L${-outerEdge - 9} -3 M${outerEdge + 2} -1 L${outerEdge + 9} -3`}
          fill="none"
          stroke="#5D3247"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Thick rubber nose bridge */}
        <rect
          x={-innerEdge - 1}
          y="-3.5"
          width={(innerEdge + 1) * 2}
          height="6"
          rx="3"
          fill="#DE6B7F"
          stroke="#5D3247"
          strokeWidth="2"
        />
        {/* Chunky cel-shaded aquatic goggle cups */}
        <ellipse cx={-eyeSpread} cy="0" rx={r + 1.5} ry={r - 1} fill={`url(#goggleRim-${uid})`} stroke="#5D3247" strokeWidth="2.4" />
        <ellipse cx={-eyeSpread} cy="0" rx={r - 2.6} ry={r - 4.6} fill={`url(#goggleLens-${uid})`} stroke="#1D6673" strokeWidth="1.5" />

        <ellipse cx={eyeSpread} cy="0" rx={r + 1.5} ry={r - 1} fill={`url(#goggleRim-${uid})`} stroke="#5D3247" strokeWidth="2.4" />
        <ellipse cx={eyeSpread} cy="0" rx={r - 2.6} ry={r - 4.6} fill={`url(#goggleLens-${uid})`} stroke="#1D6673" strokeWidth="1.5" />

        {/* Water-drop specular shines */}
        <ellipse cx={-eyeSpread - 4} cy="-4" rx="3.4" ry="1.8" fill="#FFFFFF" opacity="0.82" transform={`rotate(-25 ${-eyeSpread - 4} -4)`} />
        <ellipse cx={eyeSpread - 4} cy="-4" rx="3.4" ry="1.8" fill="#FFFFFF" opacity="0.82" transform={`rotate(-25 ${eyeSpread - 4} -4)`} />
      </g>
    );
  }

  if (id === 'acc-bowtie') {
    return (
      <g>
        <defs>
          <linearGradient id={`bowGrad-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F89AA9" />
            <stop offset="55%" stopColor="#E4697F" />
            <stop offset="100%" stopColor="#C44D65" />
          </linearGradient>
        </defs>
        {/* Subtle trailing silk tails */}
        <path
          d="M-3 4 L-11 15 L-4 13 L-1 5 Z"
          fill="#D4576E"
          stroke="#5D3247"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M3 4 L11 15 L4 13 L1 5 Z"
          fill="#D4576E"
          stroke="#5D3247"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        {/* Plush sculpted left & right bow loops */}
        <path
          d="M-4 -2 C-12 -12, -24 -11, -23 0 C-24 11, -12 12, -4 2 Z"
          fill={`url(#bowGrad-${uid})`}
          stroke="#5D3247"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path
          d="M4 -2 C12 -12, 24 -11, 23 0 C24 11, 12 12, 4 2 Z"
          fill={`url(#bowGrad-${uid})`}
          stroke="#5D3247"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        {/* Soft fabric pleats & highlights */}
        <path d="M-8 -1 L-16 -3 M-8 2 L-16 3" stroke="#8F3246" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
        <path d="M8 -1 L16 -3 M8 2 L16 3" stroke="#8F3246" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
        <path d="M-17 -5 Q-12 -8 -8 -5 M17 -5 Q12 -8 8 -5" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.8" strokeLinecap="round" />
        {/* Plump central knot */}
        <rect x="-5.5" y="-5.5" width="11" height="11" rx="4.5" fill="#F9A3B2" stroke="#5D3247" strokeWidth="2.2" />
      </g>
    );
  }

  if (id === 'acc-scarf') {
    return (
      <g>
        <defs>
          <linearGradient id={`scarfMain-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#89C7E0" />
            <stop offset="100%" stopColor="#4F93B3" />
          </linearGradient>
          <linearGradient id={`scarfTail-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#72B4D1" />
            <stop offset="100%" stopColor="#3F7E9E" />
          </linearGradient>
        </defs>
        {/* Softly draped scarf tail with cream knit stripe & fringes */}
        <path
          d="M7 6 L19 26 C15 29, 8 30, 4 27 L0 10 Z"
          fill={`url(#scarfTail-${uid})`}
          stroke="#422B3D"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M5 20 L15 18" stroke="#FFF4DF" strokeWidth="3.2" strokeLinecap="round" />
        {/* Cute tiny fringes */}
        <path
          d="M6 28 L5 33 M10 29 L10 34 M14 28 L15 33"
          stroke="#422B3D"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        {/* Cozy wrapped neck loop hugging the collar curve */}
        <path
          d="M-26 -3 Q0 8 26 -3 C29 5, 25 11, 18 14 Q0 20 -18 14 C-25 11, -29 5, -26 -3 Z"
          fill={`url(#scarfMain-${uid})`}
          stroke="#422B3D"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        {/* Ribbed knit stripes & highlight */}
        <path
          d="M-16 3 Q-14 8 -15 13 M-6 6 Q-5 11 -6 16 M6 6 Q5 11 6 16 M16 3 Q14 8 15 13"
          fill="none"
          stroke="rgba(255, 248, 232, 0.55)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M-20 1 Q0 9 20 1"
          fill="none"
          stroke="rgba(255, 255, 255, 0.45)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    );
  }

  return null;
};

/** Standalone miniature icon for Hazine Köşesi rows & equipped chips */
export const AccessoryIcon: React.FC<{ id: string; size?: number }> = ({ id, size = 40 }) => {
  const uid = useId().replace(/:/g, '');
  const viewBox =
    id === 'acc-glasses' || id === 'acc-goggles'
      ? '-46 -24 92 48'
      : id === 'acc-scarf'
      ? '-34 -14 68 56'
      : '-38 -30 76 58';

  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={size}
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0, overflow: 'visible' }}
    >
      <AccessoryGraphic id={id} uid={uid} eyeSpread={18} />
    </svg>
  );
};
