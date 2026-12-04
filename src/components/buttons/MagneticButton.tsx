import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useFinePointer } from '../../hooks/useFinePointer';
import { MOTION_EASE } from '../animations/MotionPrimitives';

const MotionLink = motion.create(Link);

interface MagneticButtonProps {
  children: React.ReactNode;
  to?: string;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'gold' | 'ghost';
  className?: string;
  ariaLabel?: string;
  external?: boolean;
  disabled?: boolean;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  to,
  href,
  onClick,
  type = 'button',
  variant = 'primary',
  className = '',
  ariaLabel,
  external = false,
  disabled = false,
}) => {
  const ref = useRef<HTMLElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 320, damping: 24, mass: 0.45 });
  const springY = useSpring(rawY, { stiffness: 320, damping: 24, mass: 0.45 });
  const reducedMotion = useReducedMotion();
  const finePointer = useFinePointer();

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion || !finePointer || disabled) return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const dx = Math.max(-8, Math.min(8, (e.clientX - (rect.left + rect.width / 2)) * 0.16));
    const dy = Math.max(-5, Math.min(5, (e.clientY - (rect.top + rect.height / 2)) * 0.16));
    rawX.set(dx);
    rawY.set(dy);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const baseStyles =
    'inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-semibold rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D98E2B] disabled:opacity-50 disabled:cursor-not-allowed';

  const variantStyles: Record<NonNullable<MagneticButtonProps['variant']>, string> = {
    primary: 'btn-sheen bg-[#1A1A1A] text-[#F7F3EC] hover:bg-[#D98E2B] hover:text-[#1A1A1A]',
    secondary:
      'border border-[#1A1A1A]/25 text-[#1A1A1A] bg-transparent hover:border-[#1A1A1A] hover:bg-[#1A1A1A]/5',
    gold: 'btn-sheen bg-[#D98E2B] text-[#1A1A1A] hover:bg-[#FFFFFF] hover:text-[#1A1A1A]',
    ghost:
      'border border-[#F7F3EC]/25 text-[#F7F3EC] bg-transparent hover:border-[#D98E2B] hover:text-[#D98E2B]',
  };

  const combined = `${baseStyles} ${variantStyles[variant]} ${className}`;
  const hoverAnim = reducedMotion || !finePointer || disabled ? undefined : { y: -1.5 };
  const tapAnim = reducedMotion || disabled ? undefined : { scale: 0.975 };
  const motionStyle = reducedMotion || !finePointer ? undefined : { x: springX, y: springY };

  if (to) {
    return (
      <MotionLink
        ref={ref as React.RefObject<HTMLAnchorElement>}
        to={to}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={motionStyle}
        whileHover={hoverAnim}
        whileTap={tapAnim}
        transition={{ duration: 0.16, ease: MOTION_EASE }}
        className={combined}
        aria-label={ariaLabel}
      >
        {children}
      </MotionLink>
    );
  }

  if (href) {
    return (
      <motion.a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={motionStyle}
        whileHover={hoverAnim}
        whileTap={tapAnim}
        transition={{ duration: 0.16, ease: MOTION_EASE }}
        className={combined}
        aria-label={ariaLabel}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      onClick={onClick}
      disabled={disabled}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={motionStyle}
      whileHover={hoverAnim}
      whileTap={tapAnim}
      transition={{ duration: 0.16, ease: MOTION_EASE }}
      className={combined}
      aria-label={ariaLabel}
    >
      {children}
    </motion.button>
  );
};

