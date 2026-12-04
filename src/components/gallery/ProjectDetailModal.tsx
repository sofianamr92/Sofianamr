import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Code2,
  Compass,
  Film,
  FolderClock,
  Layers,
  Megaphone,
  PenTool,
  Video,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { BilingualText, ProjectRecord, WorkCategory } from '../../types/portfolio';
import { WORK_CATEGORIES } from '../../data/projects';
import { getProjectTrackTabs, mapProjectCategoriesToPlannerIds } from '../../utils/portfolioLogic';
import { useLanguage } from '../../context/LanguageContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { MOTION_EASE } from '../animations/MotionPrimitives';

interface ProjectDetailModalProps {
  project: ProjectRecord | null;
  onClose: () => void;
  onPlanProject?: (project: ProjectRecord, mappedPlannerIds: string[]) => void;
}

const TRACK_DETAILS: Record<
  Exclude<WorkCategory, 'All'>,
  {
    icon: React.ComponentType<{ className?: string }>;
    focus: BilingualText;
    awaiting: BilingualText;
  }
> = {
  'Media Production': {
    icon: Film,
    focus: {
      en: 'Commercial filming, lighting direction, studio photography, and real-world visual storytelling.',
      ar: 'التصوير التجاري، الإخراج البصري، تصوير الاستوديو، وتوثيق الهوية على أرض الواقع.',
    },
    awaiting: {
      en: 'Reserved for supplied studio shoots, production stills, and camera reels.',
      ar: 'مساحة مخصصة لجلسات التصوير والمواد المرئية المعتمدة فور إرفاقها.',
    },
  },
  'Video Editing': {
    icon: Video,
    focus: {
      en: 'Retention-paced reels, short-form commercial cuts, sound pacing, and motion transitions.',
      ar: 'مونتاج الريلز والإعلانات القصيرة بإيقاع بصري وصوتي متماسك.',
    },
    awaiting: {
      en: 'Reserved for verified MP4 edits, campaign cuts, and final color-graded reels.',
      ar: 'مساحة مخصصة لمقاطع المونتاج والريلز المعتمدة فور توفيرها.',
    },
  },
  'Graphic Design': {
    icon: PenTool,
    focus: {
      en: 'Packaging layouts, social campaign artboards, print stationery, and visual consistency.',
      ar: 'تصميم العبوات والمطبوعات والحملات الإعلانية بدقة بصرية موحدة.',
    },
    awaiting: {
      en: 'Reserved for approved key visuals, print mockups, and campaign design boards.',
      ar: 'مساحة مخصصة للتصميمات والمخرجات الجرافيكية المعتمدة.',
    },
  },
  Branding: {
    icon: Layers,
    focus: {
      en: 'Core identity architecture, typography pairing, palette systems, and brand guidelines.',
      ar: 'بناء الهوية البصرية، اختيار الخطوط والألوان، ودليل استخدام العلامة التجارية.',
    },
    awaiting: {
      en: 'Reserved for official brand books, logo marks, and identity system sheets.',
      ar: 'مساحة مخصصة لملفات الهوية البصرية والشعارات الرسمية المعتمدة.',
    },
  },
  Technology: {
    icon: Code2,
    focus: {
      en: 'Custom web platforms, operational dashboards, API architecture, and software systems.',
      ar: 'تطوير المواقع المخصصة، لوحات التحكم التشغيلية، والأنظمة البرمجية المتكاملة.',
    },
    awaiting: {
      en: 'Reserved for live interface captures, system architecture views, and verified releases.',
      ar: 'مساحة مخصصة للقطات الواجهات الفعلية والمخرجات التقنية المعتمدة.',
    },
  },
  Marketing: {
    icon: Megaphone,
    focus: {
      en: 'Market positioning, bilingual content systems, launch strategy, and commercial growth.',
      ar: 'تموضع السوق، صناعة المحتوى، واستراتيجيات الإطلاق والتسويق التجاري.',
    },
    awaiting: {
      en: 'Reserved for verified campaign documentation and approved growth briefs.',
      ar: 'مساحة مخصصة لتوثيق الحملات والنتائج المعتمدة عند نشرها.',
    },
  },
};

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  onClose,
  onPlanProject,
}) => {
  const { lang, isRtl, t } = useLanguage();
  const reducedMotion = useReducedMotion();
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);

  const trackTabs = useMemo(() => (project ? getProjectTrackTabs(project) : []), [project]);
  const mappedPlannerIds = useMemo(
    () => (project ? mapProjectCategoriesToPlannerIds(project.categories) : []),
    [project]
  );

  useEffect(() => {
    setActiveTrackIndex(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  const activeTrack = trackTabs[activeTrackIndex] ?? trackTabs[0];
  const activeCategory = (activeTrack?.category ?? 'Branding') as Exclude<WorkCategory, 'All'>;
  const trackMeta = TRACK_DETAILS[activeCategory] ?? TRACK_DETAILS.Branding;
  const TrackIcon = trackMeta.icon;
  const activeCatLabel = WORK_CATEGORIES.find((c) => c.id === activeCategory)?.label ?? {
    en: activeCategory,
    ar: activeCategory,
  };
  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-detail-title"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.22, ease: MOTION_EASE }}
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-6 bg-[#1A1A1A]/80 backdrop-blur-[3px]"
          onClick={onClose}
        >
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.28, ease: MOTION_EASE }}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-[#1A1A1A]/15 bg-[#F7F3EC] text-[#1A1A1A] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 p-5 sm:p-7 border-b border-[#1A1A1A]/10">
              <div className="space-y-1.5">
                <div className="text-xs text-[#8A8378] tabular-nums flex flex-wrap items-center gap-1.5">
                  <span dir="ltr" className="font-semibold text-[#D98E2B]">
                    {project.mediaPlaceholderCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{t(project.industry)}</span>
                  <span aria-hidden="true">·</span>
                  <span dir="ltr">{project.yearLabel}</span>
                </div>
                <h2 id="project-detail-title" className="text-xl sm:text-3xl font-bold tracking-tight">
                  {t(project.title)}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={lang === 'ar' ? 'إغلاق التفاصيل' : 'Close project detail'}
                className="w-10 h-10 rounded-lg border border-[#1A1A1A]/15 flex items-center justify-center text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#F7F3EC] active:scale-95 transition-all duration-150 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-7 space-y-5 sm:space-y-6">
              {/* Interactive Track Stage (Switches cleanly per deliverable category) */}
              <div className="rounded-2xl bg-[#1A1A1A] text-[#F7F3EC] p-5 sm:p-7 space-y-5 overflow-hidden relative border border-[#1A1A1A]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -end-16 w-56 h-56 rounded-full bg-[radial-gradient(circle,rgba(217,142,43,0.18),transparent_70%)]"
                />

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D98E2B]">
                    <FolderClock className="w-4 h-4 shrink-0" />
                    <span>{t(project.assetNote)}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#8A8378] tabular-nums">
                    {lang === 'ar'
                      ? `المسار ${activeTrack?.indexLabel ?? '01'} / ${String(trackTabs.length).padStart(2, '0')}`
                      : `Track ${activeTrack?.indexLabel ?? '01'} / ${String(trackTabs.length).padStart(2, '0')}`}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCategory}
                    initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: MOTION_EASE }}
                    data-testid="modal-active-track-panel"
                    className="relative z-10 rounded-xl border border-[#F7F3EC]/12 bg-[#22201D] p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#D98E2B]/15 border border-[#D98E2B]/40 text-[#D98E2B] flex items-center justify-center shrink-0">
                        <TrackIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[11px] text-[#D98E2B] font-semibold tabular-nums">
                          {activeTrack?.indexLabel} · {t(activeCatLabel)}
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-[#FFFFFF]">
                          {t(project.title)} — {t(activeCatLabel)}
                        </h3>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#F7F3EC]/85 leading-relaxed">
                      {t(trackMeta.focus)}
                    </p>
                    <p className="text-[11px] sm:text-xs text-[#8A8378] leading-relaxed border-t border-[#F7F3EC]/10 pt-2.5">
                      {t(trackMeta.awaiting)}
                    </p>
                  </motion.div>
                </AnimatePresence>

                {/* Bottom Track Switcher Strip (mirrors Balance Agency interactive playlist switcher) */}
                {trackTabs.length > 0 && (
                  <div className="relative z-10 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-[#8A8378]">
                      <span>
                        {t({
                          en: 'Switch Deliverable Track Inside This Slot',
                          ar: 'التبديل بين مسارات العمل داخل هذا المشروع',
                        })}
                      </span>
                      <span className="tabular-nums">
                        {trackTabs.length} {t({ en: 'tracks', ar: 'مسارات' })}
                      </span>
                    </div>
                    <div
                      role="tablist"
                      aria-label={t({ en: 'Project discipline tracks', ar: 'مسارات التخصص' })}
                      className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none"
                    >
                      {trackTabs.map((tab, idx) => {
                        const isActive = idx === activeTrackIndex;
                        const label =
                          WORK_CATEGORIES.find((c) => c.id === tab.category)?.label ?? {
                            en: tab.category,
                            ar: tab.category,
                          };
                        return (
                          <button
                            key={tab.category}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            data-testid={`modal-track-tab-${idx}`}
                            onClick={() => setActiveTrackIndex(idx)}
                            className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-2 transition-colors ${
                              isActive
                                ? 'bg-[#D98E2B] text-[#1A1A1A]'
                                : 'bg-[#26231E] text-[#F7F3EC]/80 border border-[#F7F3EC]/12 hover:border-[#D98E2B]/60'
                            }`}
                          >
                            <span className="tabular-nums opacity-75">{tab.indexLabel}</span>
                            <span>{t(label)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Authentic Registered Scope */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-[#8A8378]">
                  {lang === 'ar' ? 'نطاق العمل المسجل' : 'Registered Scope & Authentic Status'}
                </h3>
                <p className="text-sm text-[#1A1A1A]/85 leading-relaxed">{t(project.details)}</p>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-[#1A1A1A]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  {onPlanProject ? (
                    <button
                      type="button"
                      data-testid="modal-plan-similar-btn"
                      onClick={() => onPlanProject(project, mappedPlannerIds)}
                      className="btn-sheen min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold rounded-lg bg-[#D98E2B] text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#F7F3EC] active:scale-[0.98] transition-all duration-150"
                    >
                      <Compass className="w-4 h-4" />
                      <span>
                        {lang === 'ar' ? 'خطّط مشروعاً مشابهاً الآن' : 'Plan Similar Scope Now'}
                      </span>
                      <DirArrow className="w-4 h-4" />
                    </button>
                  ) : (
                    <Link
                      to={`/?tracks=${mappedPlannerIds.join(',')}#planner`}
                      onClick={onClose}
                      className="btn-sheen min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold rounded-lg bg-[#D98E2B] text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#F7F3EC] active:scale-[0.98] transition-all duration-150"
                    >
                      <Compass className="w-4 h-4" />
                      <span>
                        {lang === 'ar' ? 'خطّط مشروعاً مشابهاً الآن' : 'Plan Similar Scope Now'}
                      </span>
                      <DirArrow className="w-4 h-4" />
                    </Link>
                  )}
                  <Link
                    to="/contact"
                    onClick={onClose}
                    className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#1A1A1A] text-[#F7F3EC] hover:bg-[#D98E2B] hover:text-[#1A1A1A] active:scale-[0.98] transition-all duration-150"
                  >
                    {lang === 'ar' ? 'تواصل مباشر' : 'Open Contact Form'}
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium rounded-lg border border-[#1A1A1A]/20 text-[#1A1A1A] hover:border-[#1A1A1A] active:scale-[0.98] transition-all duration-150"
                >
                  {lang === 'ar' ? 'إغلاق' : 'Close'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
