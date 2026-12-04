import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, FolderClock } from 'lucide-react';
import type { ProjectRecord } from '../../types/portfolio';
import { useLanguage } from '../../context/LanguageContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useFinePointer } from '../../hooks/useFinePointer';
import { MOTION_EASE } from '../animations/MotionPrimitives';
import { WriteText } from '../animations/TextReveal';
import { SpotlightCard } from '../animations/SpotlightCard';

interface ProjectCardProps {
  project: ProjectRecord;
  index: number;
  onSelect: (project: ProjectRecord) => void;
  featuredSpan?: boolean;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  index,
  onSelect,
  featuredSpan = false,
}) => {
  const { lang, t } = useLanguage();
  const reducedMotion = useReducedMotion();
  const finePointer = useFinePointer();

  return (
    <motion.article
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
          : { y: -4, transition: { duration: 0.2, ease: MOTION_EASE } }
      }
      whileTap={
        reducedMotion
          ? undefined
          : { scale: 0.99, transition: { duration: 0.1, ease: MOTION_EASE } }
      }
      viewport={{ once: true, amount: 'some', margin: '0px 0px 60px 0px' }}
      className={`group rounded-2xl border border-[#1A1A1A]/12 bg-[#FFFFFF] overflow-hidden flex flex-col justify-between transition-[border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#D98E2B]/80 hover:shadow-lg ${
        featuredSpan ? 'lg:col-span-2' : ''
      }`}
    >
      <SpotlightCard tilt className="h-full rounded-2xl">
        {/* Editorial Placeholder Media Frame — Clearly identified as awaiting supplied assets */}
        <button
          type="button"
          onClick={() => onSelect(project)}
          className="relative z-[2] w-full h-full text-start focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D98E2B]"
          aria-label={`${t(project.title)} — ${t({ en: 'View project status', ar: 'عرض تفاصيل المسودة' })}`}
        >
          <div
            className={`relative overflow-hidden bg-[#1A1A1A] text-[#F7F3EC] flex flex-col justify-between p-5 sm:p-8 ${
              featuredSpan ? 'min-h-[240px] sm:min-h-[320px]' : 'min-h-[210px] sm:min-h-[240px]'
            }`}
          >
            {/* Architectural Grid Pattern */}
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-20 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(247,243,236,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(247,243,236,0.12) 1px, transparent 1px)',
                backgroundSize: '42px 42px',
              }}
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-16 -right-16 w-60 h-60 rounded-full bg-[radial-gradient(circle,rgba(217,142,43,0.22),transparent_70%)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-125"
            />

            <div className="relative z-10 flex items-center justify-between gap-4 text-xs text-[#8A8378] tabular-nums">
              <span dir="ltr" className="font-medium text-[#D98E2B]">{project.mediaPlaceholderCode}</span>
              <span dir="ltr">{project.yearLabel}</span>
            </div>

            <div className="relative z-10 my-4 sm:my-6 space-y-2">
              <div className="inline-flex items-center gap-2 text-xs text-[#F7F3EC]/75">
                <FolderClock className="w-4 h-4 text-[#D98E2B] shrink-0 transition-transform duration-200 group-hover:scale-105" />
                <span>{t(project.assetNote)}</span>
              </div>
              <p className="text-xs text-[#8A8378] max-w-md leading-relaxed">
                {lang === 'ar'
                  ? 'مساحة عرض مخصصة — لم يتم استيراد صور أو مقاطع وهمية.'
                  : 'Temporary editorial slot — no fabricated photos or invented metrics.'}
              </p>
            </div>

            <div className="relative z-10 flex items-center justify-between gap-2 text-xs text-[#F7F3EC]/80 border-t border-[#F7F3EC]/12 pt-3.5 sm:pt-4">
              <span className="truncate">{t(project.industry)}</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#D98E2B] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform duration-200 shrink-0">
                <span>{t({ en: 'Inspect Slot', ar: 'معاينة الحالة' })}</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5" />
              </span>
            </div>
          </div>

          {/* Clean Unboxed Content Section */}
          <div className="p-5 sm:p-7 space-y-2.5 sm:space-y-3">
            <div className="text-[11px] sm:text-xs text-[#8A8378] leading-snug">
              {project.categories.join(' · ')}
            </div>
            <WriteText
              as="h3"
              delay={Math.min(index * 0.025, 0.08)}
              text={t(project.title)}
              className="text-lg sm:text-2xl font-bold text-[#1A1A1A] tracking-tight group-hover:text-[#D98E2B] transition-colors duration-200"
            />
            <WriteText
              as="p"
              delay={Math.min(index * 0.025 + 0.04, 0.1)}
              text={t(project.shortDescription)}
              className="text-xs sm:text-sm text-[#1A1A1A]/75 leading-relaxed"
            />
          </div>
        </button>
      </SpotlightCard>
    </motion.article>
  );
};

