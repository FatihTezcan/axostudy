import React from 'react';
import type { GrowthStage, SpeciesId } from '../types';
import { AxolotlAvatar } from './AxolotlAvatar';

interface BrandMarkProps {
  /** Öğrencinin çıkardığı tür. Yumurta çatlamadan önce null: yumurta konuşur. */
  species: SpeciesId | null;
  stage?: GrowthStage;
  /** Daire çapı (px). */
  size?: number;
}

/** Logo: öğrencinin aksolotlu "axostudy" diye konuşuyor. Sekme ikonu (favicon) bundan bağımsızdır. */
export const BrandMark: React.FC<BrandMarkProps> = ({ species, stage = 1, size = 44 }) => (
  <span className="brand-mark" style={{ ['--mark' as string]: `${size}px` }}>
    <span className="brand-mark-axo" aria-hidden="true">
      {species ? (
        <AxolotlAvatar species={species} stage={stage} size={size * 1.7} />
      ) : (
        <img
          src={`${import.meta.env.BASE_URL}sprites/egg.png`}
          alt=""
          width={size * 0.78}
          height={size * 0.78}
        />
      )}
    </span>
    <span className="brand-mark-bubble font-display">axostudy</span>
  </span>
);
