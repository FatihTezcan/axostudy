import { useRef, useState } from 'react';

export interface Burst {
  id: number;
  x: number;
  size: number;
  dur: number;
}

/** Dokununca kısa ömürlü baloncuk, kalp ya da parıltı demeti üretir. */
export function useBursts() {
  const [bursts, setBursts] = useState<Burst[]>([]);
  const idRef = useRef(1);
  const fire = (count: number) => {
    const made: Burst[] = Array.from({ length: count }, () => ({
      id: idRef.current++,
      x: 12 + Math.random() * 76,
      size: 8 + Math.random() * 16,
      dur: 700 + Math.random() * 500,
    }));
    setBursts((prev) => [...prev, ...made]);
    window.setTimeout(() => {
      const ids = new Set(made.map((b) => b.id));
      setBursts((prev) => prev.filter((b) => !ids.has(b.id)));
    }, 1300);
  };
  return { bursts, fire };
}
