import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Code2, Film, Layers, Megaphone } from 'lucide-react';
import { motion } from 'motion/react';
import type { ExpertiseGroup } from '../../types/portfolio';
import { useLanguage } from '../../context/LanguageContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useFinePointer } from '../../hooks/useFinePointer';
import { MOTION_EASE } from '../animations/MotionPrimitives';
import { WriteText } from '../animations/TextReveal';
import { SpotlightCard } from '../animations/SpotlightCard';

interface ExpertiseCardProps {
  group: ExpertiseGroup;
  index: number;
}

const THEME_ICONS: Record<
  ExpertiseGroup['visualTheme'],
  React.ComponentType<{ className?: string }>
> = {
  tech: Code2,
  design: Layers,
  media: Film,
  marketing: Megaphone,
};

const ThemePattern: React.FC<{ theme: ExpertiseGroup['visualTheme']; reducedMotion: boolean }> = ({
  theme,
  reducedMotion,
}) => {
  const pathProps = reducedMotion
    ? {}
    : {
        initial: { pathLength: 0, opacity: 0.35 },
        whileInView: { pathLength: 1, opacity: 1 },
        viewport: { once: true, amount: 'some' as const },
        transition: { duration: 0.85, ease: MOTION_EASE },
      };

  switch (theme) {
    case 'tech':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 260 110"
          className="absolute inset-0 w-full h-full opacity-25 pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover:scale-[1.03]"
          preserveAspectRatio="xMidYMid slice"
        >
          <motion.path
            d="M20 20 H110 V55 H190 M70 85 H155 V35 H240"
            fill="none"
            stroke="#D98E2B"
            strokeWidth="1.2"
            {...pathProps}
          />
          <circle cx="110" cy="20" r="3" fill="#D98E2B" />
          <circle cx="190" cy="55" r="3" fill="#F7F3EC" />
          <circle cx="155" cy="85" r="3" fill="#D98E2B" />
          <motion.rect
            x="200"
            y="72"
            width="28"
            height="20"
            rx="3"
            fill="none"
            stroke="#F7F3EC"
            strokeWidth="1"
            strokeOpacity="0.45"
            {...pathProps}
          />
        </svg>
      );
    case 'design':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 260 110"
          className="absolute inset-0 w-full h-full opacity-25 pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover:scale-[1.03]"
          preserveAspectRatio="xMidYMid slice"
        >
          <motion.rect
            x="135"
            y="14"
            width="66"
            height="66"
            rx="8"
            fill="none"
            stroke="#D98E2B"
            strokeWidth="1.2"
            {...pathProps}
          />
          <motion.rect
            x="165"
            y="30"
            width="66"
            height="66"
            rx="8"
            fill="none"
            stroke="#F7F3EC"
            strokeWidth="1"
            strokeOpacity="0.55"
            {...pathProps}
          />
          <circle cx="198" cy="63" r="14" fill="none" stroke="#D98E2B" strokeWidth="1.2" strokeDasharray="3 3" />
        </svg>
      );
    case 'media':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 260 110"
          className="absolute inset-0 w-full h-full opacity-25 pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover:scale-[1.03]"
          preserveAspectRatio="xMidYMid slice"
        >
          <motion.path
            d="M140 20 H156 M140 20 V36 M236 20 H220 M236 20 V36 M140 90 H156 M140 90 V74 M236 90 H220 M236 90 V74"
            fill="none"
            stroke="#F7F3EC"
            strokeWidth="1.2"
            strokeOpacity="0.6"
            {...pathProps}
          />
          <motion.circle
            cx="188"
            cy="55"
            r="22"
            fill="none"
            stroke="#D98E2B"
            strokeWidth="1.2"
            {...pathProps}
          />
          <circle cx="188" cy="55" r="7" fill="none" stroke="#D98E2B" strokeWidth="1.2" />
        </svg>
      );
    case 'marketing':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 260 110"
          className="absolute inset-0 w-full h-full opacity-25 pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover:scale-[1.03]"
          preserveAspectRatio="xMidYMid slice"
        >
          <motion.path
            d="M125 88 Q 168 78 190 48 T 242 18"
            fill="none"
            stroke="#D98E2B"
            strokeWidth="1.5"
            {...pathProps}
          />
          <circle cx="190" cy="48" r="3.5" fill="#F7F3EC" />
          <circle cx="242" cy="18" r="4" fill="#D98E2B" />
          <line x1="125" y1="88" x2="245" y2="88" stroke="#F7F3EC" strokeOpacity="0.3" strokeWidth="1" />
        </svg>
      );
  }
};

export const ExpertiseCard: React.FC<ExpertiseCardProps> = ({ group, index }) => {
  const { t, isRtl } = useLanguage();
  const reducedMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const Icon = THEME_ICONS[group.visualTheme];

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 14, scale: 0.99 }}
      whileInView={{
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.36, delay: Math.min(index * 0.04, 0.12), ease: MOTION_EASE },
      }}
      whileHover={
        reducedMotion || !finePointer
          ? undefined
          : { y: -4, transition: { duration: 0.22, ease: MOTION_EASE } }
      }
      whileTap={
        reducedMotion
          ? undefined
          : { scale: 0.99, transition: { duration: 0.1, ease: MOTION_EASE } }
      }
      viewport={{ once: true, amount: 'some', margin: '0px 0px 60px 0px' }}
      className="h-full"
    >
      <SpotlightCard tilt className="h-full rounded-2xl">
        <Link
          to="/expertise"
          className="group relative h-full rounded-2xl border border-[#1A1A1A]/12 bg-[#FFFFFF] overflow-hidden flex flex-col justify-between transition-[border-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#D98E2B] hover:shadow-xl"
        >
          {/* Top Animated Accent Sweeper */}
          <span
            aria-hidden="true"
            className={`absolute top-0 inset-x-0 h-[3px] bg-[#D98E2B] scale-x-0 [@media(hover:hover)]:group-hover:scale-x-100 transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] z-20 ${
              isRtl ? 'origin-right' : 'origin-left'
            }`}
          />

          {/* Visual Architectural Header Band */}
          <div className="relative bg-[#1A1A1A] text-[#F7F3EC] px-5 sm:px-7 py-5 sm:py-6 overflow-hidden">
            <ThemePattern theme={group.visualTheme} reducedMotion={reducedMotion} />

            <div className="relative z-10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl border border-[#D98E2B]/40 bg-[#26231E] flex items-center justify-center text-[#D98E2B] transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover:scale-105 [@media(hover:hover)]:group-hover:bg-[#D98E2B] [@media(hover:hover)]:group-hover:text-[#1A1A1A]">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-[#D98E2B] tabular-nums">
                    {group.indexLabel}
                  </div>
                  <WriteText
                    as="h3"
                    delay={Math.min(index * 0.025, 0.08)}
                    text={t(group.title)}
                    className="text-base sm:text-xl font-bold tracking-tight text-[#FFFFFF] leading-snug"
                  />
                </div>
              </div>

              <div className="w-8 h-8 rounded-full border border-[#F7F3EC]/15 flex items-center justify-center text-[#F7F3EC]/70 [@media(hover:hover)]:group-hover:border-[#D98E2B] [@media(hover:hover)]:group-hover:text-[#D98E2B] transition-colors duration-200 shrink-0">
                <ArrowUpRight className="w-4 h-4 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5 [@media(hover:hover)]:rtl:group-hover:-translate-x-0.5" />
              </div>
            </div>
          </div>

          {/* Clean Content + 2x2 Capability Grid */}
          <div className="relative z-[2] p-5 sm:p-7 flex-1 flex flex-col justify-between gap-5">
            <WriteText
              as="p"
              delay={Math.min(index * 0.025 + 0.04, 0.1)}
              text={t(group.valueProposition)}
              className="text-xs sm:text-sm text-[#1A1A1A]/75 leading-relaxed"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 pt-2.5 border-t border-[#1A1A1A]/8">
              {group.capabilities.map((cap, capIdx) => (
                <div
                  key={cap.en}
                  className="rounded-xl bg-[#F7F3EC]/85 border border-[#1A1A1A]/8 px-3 py-2.5 flex items-center justify-between gap-2 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover:border-[#D98E2B]/35 [@media(hover:hover)]:group-hover:-translate-y-0.5"
                >
                  <span className="text-[11px] sm:text-xs font-semibold text-[#1A1A1A] leading-snug">
                    {t(cap)}
                  </span>
                  <span className="text-[10px] font-semibold text-[#D98E2B] tabular-nums shrink-0">
                    0{capIdx + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Link>
      </SpotlightCard>
    </motion.div>
  );
};
