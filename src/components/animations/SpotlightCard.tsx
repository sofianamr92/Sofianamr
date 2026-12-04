import React, { useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useFinePointer } from '../../hooks/useFinePointer';

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  radiusPx?: number;
  tilt?: boolean;
}

/**
 * Pointer-tracked radial glow + optional 3D tilt wrapper inspired by premium interactive agency cards.
 * Mutates CSS custom properties directly on DOM nodes (zero React re-renders on mousemove),
 * gated behind fine pointers and reduced-motion preferences.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  spotlightColor = 'rgba(217, 142, 43, 0.14)',
  radiusPx = 420,
  tilt = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const enabled = finePointer && !reducedMotion;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    containerRef.current.style.setProperty('--spot-x', `${x}px`);
    containerRef.current.style.setProperty('--spot-y', `${y}px`);
    if (tilt && rect.width > 0 && rect.height > 0) {
      const nx = x / rect.width - 0.5;
      const ny = y / rect.height - 0.5;
      containerRef.current.style.setProperty('--tilt-rx', `${(-ny * 4.5).toFixed(2)}deg`);
      containerRef.current.style.setProperty('--tilt-ry', `${(nx * 4.5).toFixed(2)}deg`);
    }
  };

  const handleMouseLeave = () => {
    if (!enabled || !tilt || !containerRef.current) return;
    containerRef.current.style.setProperty('--tilt-rx', '0deg');
    containerRef.current.style.setProperty('--tilt-ry', '0deg');
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={enabled ? handleMouseMove : undefined}
      onMouseLeave={enabled && tilt ? handleMouseLeave : undefined}
      className={`spotlight-surface ${enabled && tilt ? 'spotlight-tilt' : ''} relative group/spot ${className}`}
      style={
        enabled
          ? ({
              '--spot-color': spotlightColor,
              '--spot-size': `${radiusPx}px`,
            } as React.CSSProperties)
          : undefined
      }
    >
      {enabled && (
        <div
          aria-hidden="true"
          className="spotlight-glow pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100 z-[1]"
        />
      )}
      {children}
    </div>
  );
};
