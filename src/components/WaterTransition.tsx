import React, { useEffect, useMemo, useState } from 'react';
import type { SpeciesId } from '../types';

interface WaterTransitionProps {
  species: SpeciesId;
}

const BUBBLE_COUNT = 44;

/**
 * Sayfa değişirken ekranı kaplayan su perdesi: bir sürü baloncuk yükselir, aksolotl yüzüp geçer.
 * Yeni sayfa perdenin ortasında alttan değişir (App bunu zamanlar), perde dağılırken görünür olur.
 */
export const WaterTransition: React.FC<WaterTransitionProps> = ({ species }) => {
  const bubbles = useMemo(
    () =>
      Array.from({ length: BUBBLE_COUNT }, () => ({
        left: Math.random() * 100,
        size: 10 + Math.random() * 54,
        delay: Math.random() * 500,
        dur: 800 + Math.random() * 650,
        drift: (Math.random() - 0.5) * 90,
      })),
    []
  );

  return (
    <div className="water-fx" aria-hidden="true">
      <div className="water-fx-tint" />
      {bubbles.map((b, i) => (
        <i
          key={i}
          className="water-fx-bubble"
          style={{
            left: `${b.left}%`,
            ['--s' as string]: `${b.size}px`,
            ['--delay' as string]: `${b.delay}ms`,
            ['--dur' as string]: `${b.dur}ms`,
            ['--drift' as string]: `${b.drift}px`,
          }}
        />
      ))}
      <div className="water-fx-swimmer">
        <img
          src={`${import.meta.env.BASE_URL}sprites/${species}/swim.png`}
          alt=""
          width={230}
          height={230}
        />
        <i />
        <i />
        <i />
        <i />
      </div>
    </div>
  );
};

const EVENT = 'axostudy:water';
const SWAP_AT = 620;
const TOTAL = 1950;
let busy = false;

/** Perdeyi açar, sayfa değişimini (action) perdenin en yoğun anına denk getirir. */
export function runWaterTransition(species: SpeciesId, action: () => void) {
  if (busy || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    action();
    return;
  }
  busy = true;
  window.dispatchEvent(new CustomEvent<SpeciesId>(EVENT, { detail: species }));
  window.setTimeout(action, SWAP_AT);
  window.setTimeout(() => {
    busy = false;
  }, TOTAL);
}

/** Uygulamanın en üstünde bir kez durur; sayfa ağacı değişse de perde kesilmez. */
export const WaterHost: React.FC = () => {
  const [fx, setFx] = useState<{ key: number; species: SpeciesId } | null>(null);
  useEffect(() => {
    let timer = 0;
    const onWater = (e: Event) => {
      setFx({ key: Date.now(), species: (e as CustomEvent<SpeciesId>).detail });
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setFx(null), TOTAL);
    };
    window.addEventListener(EVENT, onWater);
    return () => {
      window.removeEventListener(EVENT, onWater);
      window.clearTimeout(timer);
    };
  }, []);
  return fx ? <WaterTransition key={fx.key} species={fx.species} /> : null;
};
