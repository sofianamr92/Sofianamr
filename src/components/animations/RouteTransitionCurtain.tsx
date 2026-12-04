import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../../context/LanguageContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { getRouteTransitionMeta } from '../../utils/portfolioLogic';
import { MOTION_EASE } from './MotionPrimitives';

export const RouteTransitionCurtain: React.FC = () => {
  const location = useLocation();
  const { lang } = useLanguage();
  const reducedMotion = useReducedMotion();

  const isFirstMount = useRef(true);
  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);

  const meta = getRouteTransitionMeta(location.pathname);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    if (reducedMotion) {
      setActive(false);
      return;
    }

    setActive(true);
    setProgress(8);

    let raf = 0;
    let holdTimer: number | undefined;
    const duration = 360;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = Math.max(0, now - start);
      const t = Math.max(0, Math.min(elapsed / duration, 1));
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.max(8, Math.min(Math.round(8 + eased * 92), 100)));

      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setProgress(100);
        holdTimer = window.setTimeout(() => {
          setActive(false);
        }, 110);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      if (holdTimer !== undefined) {
        window.clearTimeout(holdTimer);
      }
    };
  }, [location.pathname, reducedMotion]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key={`curtain-${location.pathname}`}
          data-testid="route-transition-curtain"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.14, ease: MOTION_EASE } }}
          exit={{
            opacity: 0,
            transition: { duration: 0.24, ease: MOTION_EASE },
          }}
          className="fixed inset-0 z-[9998] bg-[#1A1A1A]/96 backdrop-blur-md text-[#F7F3EC] flex flex-col items-center justify-center px-6 pointer-events-none select-none"
        >
          <div className="w-full max-w-sm flex flex-col items-center text-center space-y-4">
            <div className="space-y-1.5">
              <div className="text-lg sm:text-2xl font-bold tracking-tight text-[#F7F3EC]">
                {meta.title[lang]}
              </div>
              <p className="text-xs text-[#8A8378]">{meta.subtitle[lang]}</p>
            </div>

            <div className="w-full max-w-[240px] space-y-2">
              <div className="h-[2px] w-full rounded-full bg-[#F7F3EC]/15 overflow-hidden">
                <div
                  className="h-full bg-[#D98E2B] rounded-full transition-[width] duration-75 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="text-[11px] font-semibold text-[#D98E2B] tabular-nums">
                {progress}% {lang === 'ar' ? 'مكتمل' : 'Loaded'}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
