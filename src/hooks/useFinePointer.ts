import { useEffect, useState } from 'react';

/**
 * Tracks whether the primary pointer supports true hover + fine precision (mouse/trackpad).
 * Keeps touch devices free from hover-dependent tilt, magnetic drag, and cursor effects.
 */
export function useFinePointer(): boolean {
  const [finePointer, setFinePointer] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setFinePointer(mq.matches);
    const handler = (event: MediaQueryListEvent) => setFinePointer(event.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return finePointer;
}
