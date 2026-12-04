import React from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useLanguage } from '../../context/LanguageContext';

export const ScrollProgressBar: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const { isRtl } = useLanguage();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  if (reducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      className={`fixed top-0 inset-x-0 h-[2px] bg-[#D98E2B] z-[60] pointer-events-none ${
        isRtl ? 'origin-right' : 'origin-left'
      }`}
      style={{ scaleX }}
    />
  );
};

