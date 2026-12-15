import { useState } from 'react';
import { SPECIES_LIST } from '../data/gameData';
import type { SpeciesId } from '../types';
import { soundEngine } from '../utils/sound';

/** Yumurta çatlatma mantığı: üç dokunuş, rastgele tür. Hem kart hem ana sayfa görünümü kullanır. */
export function useEggHatch(initialName = '') {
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
      const randomSpecies = SPECIES_LIST[Math.floor(Math.random() * SPECIES_LIST.length)].id;
      soundEngine.playHatchCelebration();
      setTimeout(() => {
        setHatchedSpecies(randomSpecies);
      }, 280);
    }
  };

  return { name, setName, taps, wobbleKey, hatchedSpecies, handleEggTap };
}
