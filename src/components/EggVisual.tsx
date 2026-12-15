import React from 'react';

interface EggVisualProps {
  taps: number;
  wobbleKey: number;
  size: number;
}

/** Yumurta resmi ve dokundukça beliren çatlaklar. */
export const EggVisual: React.FC<EggVisualProps> = ({ taps, wobbleKey, size }) => (
  <div
    key={wobbleKey}
    className={wobbleKey > 0 ? 'animate-egg-wobble' : 'animate-egg-float'}
    style={{ position: 'relative', width: size, height: size }}
  >
    <img
      src={`${import.meta.env.BASE_URL}sprites/egg.png`}
      alt="Aksolotl yumurtası"
      draggable={false}
      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
    />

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
);
