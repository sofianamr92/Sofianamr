import { useCallback, useEffect, useRef } from 'react';
import Lenis from 'lenis';

/**
 * Integrates Lenis smooth wheel scrolling on desktop while keeping native mobile touch
 * scrolling intact, respecting prefers-reduced-motion, and pausing inside dialogs/sandboxes.
 */
export function useSmoothScroll(reducedMotion: boolean) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      autoRaf: true,
      autoToggle: true,
      allowNestedScroll: true,
      smoothWheel: true,
      syncTouch: false,
      lerp: 0.11,
      wheelMultiplier: 0.95,
      prevent: (node) =>
        Boolean(node.closest('[role="dialog"], [data-testid="matter-physics-canvas"]')),
    });

    lenisRef.current = lenis;

    return () => {
      lenis.destroy();
      if (lenisRef.current === lenis) {
        lenisRef.current = null;
      }
    };
  }, [reducedMotion]);

  const scrollToTop = useCallback(
    (immediate = false) => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate, force: immediate });
      } else {
        window.scrollTo({
          top: 0,
          left: 0,
          behavior: immediate || reducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [reducedMotion]
  );

  return { scrollToTop };
}
