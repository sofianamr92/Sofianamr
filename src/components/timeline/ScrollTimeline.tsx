import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import type { ExperienceMilestone } from '../../types/portfolio';
import { useLanguage } from '../../context/LanguageContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useFinePointer } from '../../hooks/useFinePointer';
import { MOTION_EASE } from '../animations/MotionPrimitives';
import { WriteText } from '../animations/TextReveal';

interface ScrollTimelineProps {
  milestones: ExperienceMilestone[];
  theme?: 'light' | 'dark';
  compact?: boolean;
}

export const ScrollTimeline: React.FC<ScrollTimelineProps> = ({
  milestones,
  theme = 'light',
  compact = false,
}) => {
  const { t, isRtl } = useLanguage();
  const reducedMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 80%', 'end 68%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  const isDark = theme === 'dark';

  return (
    <div ref={containerRef} className="relative overflow-x-clip" data-testid="scroll-timeline">
      {/* Vertical Track Background Rail */}
      <div
        aria-hidden="true"
        className={`absolute top-2 bottom-2 start-[11px] sm:start-[15px] w-[2px] ${
          isDark ? 'bg-[#F7F3EC]/15' : 'bg-[#1A1A1A]/12'
        }`}
      />

      {/* Scroll-Driven Animated Golden Ribbon */}
      {!reducedMotion ? (
        <motion.div
          aria-hidden="true"
          style={{ scaleY: smoothProgress }}
          className="absolute top-2 bottom-2 start-[11px] sm:start-[15px] w-[2px] origin-top bg-[#D98E2B]"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 start-[11px] sm:start-[15px] w-[2px] bg-[#D98E2B]"
        />
      )}

      {/* Progressive Milestone Stream */}
      <div className={compact ? 'space-y-6 sm:space-y-7' : 'space-y-6 sm:space-y-10'}>
        {milestones.map((item, idx) => (
          <motion.article
            key={item.id}
            initial={
              reducedMotion
                ? false
                : { opacity: 0, x: isRtl ? -12 : 12, y: 8 }
            }
            whileInView={{
              opacity: 1,
              x: 0,
              y: 0,
              transition: {
                duration: 0.32,
                delay: Math.min(idx * 0.025, 0.08),
                ease: MOTION_EASE,
              },
            }}
            viewport={{ once: true, amount: 'some', margin: '0px 0px 80px 0px' }}
            className="relative ps-9 sm:ps-12"
          >
            {/* Glowing Timeline Marker Node */}
            <motion.span
              aria-hidden="true"
              initial={reducedMotion ? false : { scale: 0.55, opacity: 0.45 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true, amount: 'some', margin: '0px 0px 60px 0px' }}
              transition={{ duration: 0.3, ease: MOTION_EASE }}
              className={`absolute start-[3px] sm:start-[7px] top-1.5 w-[18px] h-[18px] rounded-full border-2 border-[#D98E2B] flex items-center justify-center shadow-[0_0_0_3px_rgba(217,142,43,0.14)] ${
                isDark ? 'bg-[#1A1A1A]' : 'bg-[#F7F3EC]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#D98E2B]" />
            </motion.span>

            {/* Milestone Card */}
            <motion.div
              whileHover={
                reducedMotion || !finePointer
                  ? undefined
                  : { x: isRtl ? -3 : 3, transition: { duration: 0.2, ease: MOTION_EASE } }
              }
              className={`rounded-2xl border transition-[border-color,box-shadow] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                compact ? 'p-4 sm:p-6' : 'p-5 sm:p-8'
              } ${
                isDark
                  ? 'border-[#F7F3EC]/12 bg-[#232220] text-[#F7F3EC] hover:border-[#D98E2B]/55'
                  : 'border-[#1A1A1A]/12 bg-[#FFFFFF] text-[#1A1A1A] hover:border-[#D98E2B] hover:shadow-md'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-[11px] sm:text-xs font-semibold text-[#D98E2B] tabular-nums">
                  {t(item.phase)} · {t(item.period)}
                </span>
                <span
                  className={`text-[11px] tabular-nums ${
                    isDark ? 'text-[#8A8378]' : 'text-[#8A8378]'
                  }`}
                >
                  0{idx + 1}
                </span>
              </div>

              <WriteText
                as="h3"
                delay={0.02}
                text={t(item.title)}
                className={`font-bold tracking-tight ${
                  compact ? 'text-base sm:text-xl' : 'text-lg sm:text-2xl'
                } ${isDark ? 'text-[#FFFFFF]' : 'text-[#1A1A1A]'}`}
              />

              <WriteText
                as="p"
                delay={0.06}
                text={t(item.summary)}
                className={`mt-2 leading-relaxed ${
                  compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
                } ${isDark ? 'text-[#F7F3EC]/75' : 'text-[#1A1A1A]/75'}`}
              />

              {!compact && item.highlights.length > 0 && (
                <div
                  className={`mt-4 pt-3.5 border-t flex flex-wrap gap-x-6 gap-y-1.5 text-xs ${
                    isDark
                      ? 'border-[#F7F3EC]/10 text-[#8A8378]'
                      : 'border-[#1A1A1A]/10 text-[#8A8378]'
                  }`}
                >
                  {item.highlights.map((h) => (
                    <span key={h.en}>· {t(h)}</span>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.article>
        ))}
      </div>
    </div>
  );
};
