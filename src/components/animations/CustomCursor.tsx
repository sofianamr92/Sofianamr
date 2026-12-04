import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export const CustomCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let isHoveringInteractive = false;
    let isPressed = false;
    let rafId = 0;

    const renderRing = () => {
      if (!ringRef.current) return;
      const baseScale = isHoveringInteractive ? 1.55 : 1;
      const scale = isPressed ? baseScale * 0.82 : baseScale;
      ringRef.current.style.transform = `translate3d(${ringX - 18}px, ${ringY - 18}px, 0) scale(${scale})`;
      ringRef.current.style.opacity = mouseX < 0 ? '0' : '1';
      ringRef.current.style.borderColor = isHoveringInteractive
        ? '#D98E2B'
        : 'rgba(138, 131, 120, 0.55)';
      ringRef.current.style.backgroundColor = isHoveringInteractive
        ? 'rgba(217, 142, 43, 0.10)'
        : 'transparent';
    };

    const loop = () => {
      const dx = mouseX - ringX;
      const dy = mouseY - ringY;
      ringX += dx * 0.24;
      ringY += dy * 0.24;

      if (Math.abs(dx) < 0.2 && Math.abs(dy) < 0.2) {
        ringX = mouseX;
        ringY = mouseY;
        renderRing();
        rafId = 0;
        return;
      }

      renderRing();
      rafId = requestAnimationFrame(loop);
    };

    const scheduleLoop = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(loop);
      }
    };

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      const target = e.target as HTMLElement | null;
      isHoveringInteractive = Boolean(
        target?.closest('a, button, [role="button"], input, textarea, select')
      );
      if (dotRef.current) {
        const dotScale = isPressed ? 1.4 : 1;
        dotRef.current.style.transform = `translate3d(${mouseX - 4}px, ${mouseY - 4}px, 0) scale(${dotScale})`;
        dotRef.current.style.opacity = '1';
      }
      scheduleLoop();
    };

    const onDown = () => {
      isPressed = true;
      scheduleLoop();
    };

    const onUp = () => {
      isPressed = false;
      scheduleLoop();
    };

    const onLeave = () => {
      isPressed = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (dotRef.current) dotRef.current.style.opacity = '0';
      if (ringRef.current) ringRef.current.style.opacity = '0';
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div aria-hidden="true" className="hidden lg:block pointer-events-none fixed inset-0 z-[90]">
      <div
        ref={ringRef}
        className="fixed top-0 left-0 w-9 h-9 rounded-full border transition-colors duration-200 opacity-0 will-change-transform"
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-2 h-2 rounded-full bg-[#D98E2B] opacity-0 will-change-transform"
      />
    </div>
  );
};
