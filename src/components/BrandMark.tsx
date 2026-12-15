import React from 'react';
import type { GrowthStage, SpeciesId } from '../types';
import { AxolotlAvatar } from './AxolotlAvatar';
import { TeacherMark } from './TeacherMark';

interface BrandMarkProps {
  /** Öğrencinin çıkardığı tür. Yumurta çatlamadan önce null: yumurta konuşur. */
  species: SpeciesId | null;
  stage?: GrowthStage;
  /** Aksolotlun kapladığı alanın yüksekliği (px). */
  size?: number;
  /** Öğretmen paneli: kitaplı aksolotl logosu gösterilir, tür ve evre yok sayılır. */
  teacher?: boolean;
}

/** Logo: öğrencinin aksolotlu "axostudy" diye konuşuyor. Sekme ikonu (favicon) bundan bağımsızdır. */
export const BrandMark: React.FC<BrandMarkProps> = ({ species, stage = 1, size = 44, teacher = false }) => (
  <span className="brand-mark" style={{ ['--mark' as string]: `${size}px` }}>
    <span className="brand-mark-axo" aria-hidden="true">
      {teacher ? (
        <TeacherMark />
      ) : species ? (
        <AxolotlAvatar species={species} stage={stage} size={size * 1.35} />
      ) : (
        <img
          src={`${import.meta.env.BASE_URL}sprites/egg.png`}
          alt=""
          width={size * 0.9}
          height={size * 0.9}
        />
      )}
    </span>
    <span className="brand-mark-bubble font-display">axostudy</span>
  </span>
);
