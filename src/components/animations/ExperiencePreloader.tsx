import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../../context/LanguageContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { BRAND_IDENTITY } from '../../data/navigation';
import { MOTION_EASE } from './MotionPrimitives';

export const ExperiencePreloader: React.FC = () => {
  const { lang } = useLanguage();
  const reducedMotion = useReducedMotion();

  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('skipIntro') === '1') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return true;
  });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(false);
      return;
    }
    if (!visible) return;

    let raf = 0;
    let holdTimer: number | undefined;
    const duration = 980;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = Math.max(0, now - start);
      const t = Math.max(0, Math.min(elapsed / duration, 1));
      // Smooth cubic-out ramp matching editorial motion
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.max(0, Math.min(Math.round(eased * 100), 100));
      setProgress(next);

      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setProgress(100);
        holdTimer = window.setTimeout(() => {
          setVisible(false);
        }, 160);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      if (holdTimer !== undefined) {
        window.clearTimeout(holdTimer);
      }
    };
  }, [visible, reducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="experience-preloader"
          data-testid="experience-preloader"
          data-progress={progress}
          role="status"
          aria-live="polite"
          aria-label={lang === 'ar' ? 'جاري تحميل الموقع' : 'Loading Experience'}
          initial={{ opacity: 1, y: 0 }}
          exit={{
            opacity: 0,
            y: -20,
            transition: { duration: 0.42, ease: MOTION_EASE },
          }}
          className="fixed inset-0 z-[9999] bg-[#1A1A1A] text-[#F7F3EC] flex flex-col items-center justify-center px-6 overflow-hidden select-none"
        >
          {/* Ambient warm amber radial glow behind preloader center */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[420px] h-[420px] rounded-full bg-[#D98E2B] opacity-[0.12] blur-[140px]"
          />

          <div className="relative z-10 w-full max-w-md flex flex-col items-center text-center space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, ease: MOTION_EASE }}
              className="space-y-2"
            >
              <div className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D98E2B]">
                {lang === 'ar' ? 'التسويق الحلال · منظومة تنفيذ متكاملة' : 'HALAL MARKETING · FULL EXECUTION'}
              </div>
              <div className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F7F3EC]">
                {lang === 'ar' ? BRAND_IDENTITY.nameAr : BRAND_IDENTITY.nameEn}
              </div>
              <p className="text-xs sm:text-sm text-[#8A8378]">
                {lang === 'ar'
                  ? 'رائد أعمال · مؤسس · مطوّر مشاريع رقمية'
                  : 'Entrepreneur · Founder · Digital Venture Builder'}
              </p>
            </motion.div>

            {/* Progress bar & percentage counter */}
            <div className="w-full max-w-[290px] space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                <span className="text-[#8A8378]">
                  {lang === 'ar' ? 'جاري تحضير التجربة...' : 'Loading Experience...'}
                </span>
                <span className="text-[#D98E2B] font-bold">{progress}%</span>
              </div>

              <div className="h-[3px] w-full rounded-full bg-[#F7F3EC]/12 overflow-hidden">
                <div
                  className="h-full bg-[#D98E2B] rounded-full transition-[width] duration-75 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              data-testid="skip-preloader-btn"
              onClick={() => setVisible(false)}
              className="mt-2 px-3.5 py-1.5 rounded-full border border-[#F7F3EC]/15 text-[11px] font-medium text-[#8A8378] hover:text-[#F7F3EC] hover:border-[#D98E2B]/60 transition-colors"
            >
              {lang === 'ar' ? 'تخطي' : 'Skip'}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
