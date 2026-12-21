import { useState } from 'react';
import { SPECIES_LIST } from '../data/gameData';
import type { SpeciesId } from '../types';
import { soundEngine } from '../utils/sound';

/** Yumurta çatlatma mantığı: önce isim onayı, sonra üç dokunuş, rastgele tür. Hem kart hem ana sayfa görünümü kullanır. */
export function useEggHatch(initialName = '') {
  const [name, setName] = useState(initialName);
  // Ekrandaki sıra "adını onayla, sonra dokun": onaysız dokunuş sayılmaz, isimsiz başlanmaz
  const [nameConfirmed, setNameConfirmed] = useState(() => initialName.trim().length > 0);
  const [taps, setTaps] = useState(0);
  const [wobbleKey, setWobbleKey] = useState(0);
  const [hatchedSpecies, setHatchedSpecies] = useState<SpeciesId | null>(null);

  const handleEggTap = () => {
    if (!nameConfirmed || hatchedSpecies || taps >= 3) return;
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

  return { name, setName, nameConfirmed, setNameConfirmed, taps, wobbleKey, hatchedSpecies, handleEggTap };
}
