import React, { useMemo, useState } from 'react';
import { FolderClock } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, WORK_CATEGORIES } from '../../data/projects';
import { filterProjectsByCategory } from '../../utils/portfolioLogic';
import { useLanguage } from '../../context/LanguageContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { ProjectRecord, WorkCategory } from '../../types/portfolio';
import { TextReveal, WriteText } from '../../components/animations/TextReveal';
import { MOTION_EASE, MOTION_SPRING, RevealBlock } from '../../components/animations/MotionPrimitives';
import { ProjectCard } from '../../components/cards/ProjectCard';
import { ProjectDetailModal } from '../../components/gallery/ProjectDetailModal';

export const WorkPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const reducedMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<WorkCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);

  const filteredProjects = useMemo(
    () => filterProjectsByCategory(PROJECTS, activeCategory),
    [activeCategory]
  );

  return (
    <div className="bg-[#F7F3EC] text-[#1A1A1A] pt-28 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-6 overflow-x-clip">
      <div className="max-w-[1360px] mx-auto space-y-10 sm:space-y-14">
        <header className="max-w-3xl space-y-3 sm:space-y-4">
          <div className="text-xs font-semibold text-[#D98E2B]">
            {t({ en: 'Selected Work & Projects', ar: 'الأعمال والمشاريع المختارة' })}
          </div>
          <TextReveal immediate>
            <h1 className="text-[2rem] sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.24] sm:leading-[1.14] editorial-balance">
              {t({
                en: 'Curated portfolio architecture.',
                ar: 'معرض أعمال مبني على التوثيق الحقيقي.',
              })}
            </h1>
          </TextReveal>
          <WriteText
            as="p"
            immediate
            delay={0.18}
            text={t({
              en: 'Filter across disciplines. Entries below are currently preserved in unpublished draft status until verified project photography and video files are supplied.',
              ar: 'تصفح المشاريع حسب التخصص. تبقى السجلات أدناه في حالة مسودة قيد الإعداد حتى يتم تزويد الصور ومقاطع الفيديو الموثقة.',
            })}
            className="text-[15px] sm:text-lg text-[#1A1A1A]/75 leading-relaxed"
          />
        </header>

        {/* Functional Category Filter Controls — sleek horizontal swipe on mobile, wrapped/pill-free tab bar on desktop */}
        <div
          role="tablist"
          aria-label={lang === 'ar' ? 'تصفية المشاريع' : 'Filter projects by category'}
          className="flex sm:flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#FFFFFF] border border-[#1A1A1A]/12 max-w-full overflow-x-auto scrollbar-none sm:w-fit"
        >
          {WORK_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <motion.button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                transition={{ duration: 0.12 }}
                onClick={() => setActiveCategory(cat.id)}
                className={`relative min-h-[40px] px-3.5 sm:px-4 py-2 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[#F7F3EC]'
                    : 'text-[#1A1A1A]/70 hover:text-[#1A1A1A]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={reducedMotion ? undefined : 'work-tab-active'}
                    transition={MOTION_SPRING}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg bg-[#1A1A1A]"
                  />
                )}
                <span className="relative z-10">{t(cat.label)}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Project Grid */}
        <AnimatePresence mode="wait">
          {filteredProjects.length === 0 ? (
            <motion.div
              key="empty"
              initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: MOTION_EASE }}
              className="rounded-2xl border border-[#1A1A1A]/12 bg-[#FFFFFF] p-8 sm:p-12 text-center space-y-3"
            >
              <FolderClock className="w-8 h-8 text-[#D98E2B] mx-auto" />
              <h2 className="text-lg sm:text-xl font-bold">
                {t({
                  en: 'No published entries in this filter yet',
                  ar: 'لا توجد مشاريع منشورة في هذا التصنيف حالياً',
                })}
              </h2>
              <p className="text-sm text-[#8A8378] max-w-md mx-auto">
                {t({
                  en: 'Switch back to All or another category to inspect the draft archive.',
                  ar: 'اختر تصنيف الكل أو تصنيفاً آخر لمعاينة الأرشيف.',
                })}
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory('All')}
                className="mt-2 min-h-[44px] px-5 py-2 text-xs font-semibold rounded-lg bg-[#1A1A1A] text-[#F7F3EC] hover:bg-[#D98E2B] hover:text-[#1A1A1A] active:scale-[0.97] transition-all duration-150"
              >
                {t({ en: 'Show All Projects', ar: 'عرض جميع المشاريع' })}
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={activeCategory}
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: MOTION_EASE }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6"
            >
              {filteredProjects.map((project, idx) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={idx}
                  featuredSpan={filteredProjects.length === 1}
                  onSelect={setSelectedProject}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Transparent Asset Supply Banner */}
        <RevealBlock>
          <section className="rounded-2xl border border-[#1A1A1A]/12 bg-[#FFFFFF] p-5 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
            <div className="space-y-1">
              <h2 className="text-sm sm:text-base font-bold">
                {t({
                  en: 'Asset Integration Ready',
                  ar: 'جاهز لإرفاق الأصول الفعلية',
                })}
              </h2>
              <p className="text-xs sm:text-sm text-[#8A8378] leading-relaxed">
                {t({
                  en: 'Real photography, reels, and case study metrics slot directly into src/data/projects.ts without fabrication.',
                  ar: 'يمكن إضافة الصور والفيديوهات الحقيقية مباشرة داخل ملف البيانات بمجرد توفرها دون أي بيانات مصطنعة.',
                })}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#D98E2B] whitespace-nowrap tabular-nums">
              {filteredProjects.length} / {PROJECTS.length} {lang === 'ar' ? 'مسودات' : 'Draft Slots'}
            </span>
          </section>
        </RevealBlock>
      </div>

      <ProjectDetailModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
};
