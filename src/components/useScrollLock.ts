import { useEffect } from 'react';

/** Açılır pencere açıkken arkadaki sayfa kaymasın (telefonda parmakla kaydırınca da). */
export function useScrollLock(active = true) {
  useEffect(() => {
    if (!active) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [active]);
}
