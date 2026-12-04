import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useTransform } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useFinePointer } from '../../hooks/useFinePointer';
import { useLanguage } from '../../context/LanguageContext';

export const MOTION_EASE: readonly [number, number, number, number] = [0.16, 1, 0.3, 1];
export const MOTION_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.65,
};

interface RevealBlockProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export const RevealBlock: React.FC<RevealBlockProps> = ({
  children,
  delay = 0,
  y = 14,
  className = '',
}) => {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some', margin: '0px 0px 60px 0px' }}
      transition={{
        duration: 0.42,
        delay: Math.min(delay, 0.16),
        ease: MOTION_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface HairlineRuleProps {
  className?: string;
  tone?: 'dark' | 'light' | 'gold';
  delay?: number;
  immediate?: boolean;
}

export const HairlineRule: React.FC<HairlineRuleProps> = ({
  className = '',
  tone = 'dark',
  delay = 0,
  immediate = false,
}) => {
  const reducedMotion = useReducedMotion();
  const { isRtl } = useLanguage();

  const colorClass =
    tone === 'gold'
      ? 'bg-[#D98E2B]/55'
      : tone === 'light'
      ? 'bg-[#F7F3EC]/14'
      : 'bg-[#1A1A1A]/12';

  if (reducedMotion) {
    return <div aria-hidden="true" className={`h-[1px] w-full ${colorClass} ${className}`} />;
  }

  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0, opacity: 0.4 }}
      {...(immediate
        ? { animate: { scaleX: 1, opacity: 1 } }
        : {
            whileInView: { scaleX: 1, opacity: 1 },
            viewport: { once: true, amount: 'some', margin: '0px 0px 60px 0px' },
          })}
      transition={{ duration: 0.6, delay, ease: MOTION_EASE }}
      className={`h-[1px] w-full ${colorClass} ${
        isRtl ? 'origin-right' : 'origin-left'
      } ${className}`}
    />
  );
};

interface ImageRevealMaskProps {
  children: React.ReactNode;
  className?: string;
  immediate?: boolean;
  parallax?: boolean;
  delay?: number;
}

/**
 * Editorial clipping mask + optional subtle scroll parallax for portrait containers.
 * Uses GPU-only clip-path and transform, disabling parallax on coarse touch devices.
 */
export const ImageRevealMask: React.FC<ImageRevealMaskProps> = ({
  children,
  className = '',
  immediate = false,
  parallax = false,
  delay = 0,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const { isRtl } = useLanguage();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [-14, 14]);
  const enableParallax = parallax && finePointer && !reducedMotion;

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const hiddenClip = isRtl ? 'inset(0 0 0 12%)' : 'inset(0 12% 0 0)';

  return (
    <motion.div
      ref={ref}
      initial={{ clipPath: hiddenClip, opacity: 0.7, scale: 1.03 }}
      {...(immediate
        ? { animate: { clipPath: 'inset(0 0% 0 0%)', opacity: 1, scale: 1 } }
        : {
            whileInView: { clipPath: 'inset(0 0% 0 0%)', opacity: 1, scale: 1 },
            viewport: { once: true, amount: 'some', margin: '0px 0px 60px 0px' },
          })}
      transition={{ duration: 0.65, delay, ease: MOTION_EASE }}
      className={`overflow-hidden ${className}`}
    >
      {enableParallax ? (
        <motion.div style={{ y: parallaxY }} className="w-full h-[106%] -my-[3%]">
          {children}
        </motion.div>
      ) : (
        children
      )}
    </motion.div>
  );
};

interface StaggerGridProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}

export const StaggerGrid: React.FC<StaggerGridProps> = ({
  children,
  className = '',
  stagger = 0.04,
}) => {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 'some', margin: '0px 0px 60px 0px' }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: Math.min(stagger, 0.06),
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerItem: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 12, scale: 0.99 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            duration: 0.34,
            ease: MOTION_EASE,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface AnimatedStatNumberProps {
  target: number;
  prefix?: string;
  suffix?: string;
  useArabicDigits?: boolean;
}

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function formatStatNumber(value: number, useArabicDigits: boolean): string {
  const str = String(Math.round(value));
  if (!useArabicDigits) return str;
  return str.replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
}

export const AnimatedStatNumber: React.FC<AnimatedStatNumberProps> = ({
  target,
  prefix = '',
  suffix = '',
  useArabicDigits = false,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 'some', margin: '0px 0px 60px 0px' });
  const reducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(reducedMotion ? target : 0);

  useEffect(() => {
    if (reducedMotion) {
      setDisplayValue(target);
      return;
    }
    if (!inView) return;

    let raf = 0;
    const duration = 560;
    const start = performance.now();
    const startVal = target > 100 ? Math.max(target - 12, 0) : 0;

    const frame = (now: number) => {
      const t = Math.max(0, Math.min((now - start) / duration, 1));
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setDisplayValue(startVal + (target - startVal) * eased);
      if (t < 1) {
        raf = requestAnimationFrame(frame);
      } else {
        setDisplayValue(target);
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, reducedMotion]);

  return (
    <span ref={ref} className="tabular-nums inline-block">
      {prefix}
      {formatStatNumber(displayValue, useArabicDigits)}
      {suffix}
    </span>
  );
};
