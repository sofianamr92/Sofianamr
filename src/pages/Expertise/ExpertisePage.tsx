import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Code2, Film, Layers, Megaphone } from 'lucide-react';
import { motion } from 'motion/react';
import { EXPERTISE_GROUPS } from '../../data/expertise';
import { PROJECTS } from '../../data/projects';
import { useLanguage } from '../../context/LanguageContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { TextReveal, WriteText } from '../../components/animations/TextReveal';
import { MOTION_EASE, RevealBlock, StaggerGrid, StaggerItem } from '../../components/animations/MotionPrimitives';
import { MatterCapabilitySandbox } from '../../components/animations/MatterCapabilitySandbox';
import { ProjectDetailModal } from '../../components/gallery/ProjectDetailModal';
import type { ExpertiseGroup, ProjectRecord } from '../../types/portfolio';

const THEME_ICONS: Record<ExpertiseGroup['visualTheme'], React.ComponentType<{ className?: string }>> = {
  tech: Code2,
  design: Layers,
  media: Film,
  marketing: Megaphone,
};

const SidebarMotif: React.FC<{ theme: ExpertiseGroup['visualTheme']; reducedMotion: boolean }> = ({
  theme,
  reducedMotion,
}) => {
  const pathProps = reducedMotion
    ? {}
    : {
        initial: { pathLength: 0, opacity: 0.35 },
        whileInView: { pathLength: 1, opacity: 1 },
        viewport: { once: true, amount: 'some' as const },
        transition: { duration: 0.9, ease: MOTION_EASE },
      };

  switch (theme) {
    case 'tech':
      return (
        <svg aria-hidden="true" viewBox="0 0 220 120" className="w-full h-20 opacity-35">
          <motion.path d="M10 30 H80 V70 H145 M40 95 H115 V45 H205" fill="none" stroke="#D98E2B" strokeWidth="1.4" {...pathProps} />
          <circle cx="80" cy="30" r="3" fill="#D98E2B" />
          <circle cx="145" cy="70" r="3" fill="#F7F3EC" />
          <circle cx="205" cy="45" r="3" fill="#D98E2B" />
        </svg>
      );
    case 'design':
      return (
        <svg aria-hidden="true" viewBox="0 0 220 120" className="w-full h-20 opacity-35">
          <motion.rect x="20" y="18" width="60" height="60" rx="8" fill="none" stroke="#D98E2B" strokeWidth="1.4" {...pathProps} />
          <motion.rect x="52" y="38" width="60" height="60" rx="8" fill="none" stroke="#F7F3EC" strokeWidth="1.2" {...pathProps} />
          <circle cx="160" cy="60" r="24" fill="none" stroke="#D98E2B" strokeWidth="1.2" strokeDasharray="4 4" />
        </svg>
      );
    case 'media':
      return (
        <svg aria-hidden="true" viewBox="0 0 220 120" className="w-full h-20 opacity-35">
          <motion.path d="M20 20 H38 M20 20 V38 M200 20 H182 M200 20 V38 M20 100 H38 M20 100 V82 M200 100 H182 M200 100 V82" fill="none" stroke="#F7F3EC" strokeWidth="1.4" {...pathProps} />
          <motion.circle cx="110" cy="60" r="26" fill="none" stroke="#D98E2B" strokeWidth="1.4" {...pathProps} />
          <circle cx="110" cy="60" r="8" fill="#D98E2B" />
        </svg>
      );
    case 'marketing':
      return (
        <svg aria-hidden="true" viewBox="0 0 220 120" className="w-full h-20 opacity-35">
          <motion.path d="M18 96 Q 75 82 115 52 T 195 20" fill="none" stroke="#D98E2B" strokeWidth="1.6" {...pathProps} />
          <circle cx="115" cy="52" r="3.5" fill="#F7F3EC" />
          <circle cx="195" cy="20" r="4" fill="#D98E2B" />
          <line x1="18" y1="96" x2="202" y2="96" stroke="#F7F3EC" strokeOpacity="0.35" strokeWidth="1" />
        </svg>
      );
  }
};

export const ExpertisePage: React.FC = () => {
  const { lang, isRtl, t } = useLanguage();
  const reducedMotion = useReducedMotion();
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="bg-[#F7F3EC] text-[#1A1A1A] pt-28 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-6 overflow-x-clip">
      <div className="max-w-[1360px] mx-auto space-y-12 sm:space-y-20">
        <header className="max-w-3xl space-y-3 sm:space-y-4">
          <div className="text-xs font-semibold text-[#D98E2B]">
            {t({ en: 'Expertise & Capabilities', ar: 'الخبرات والقدرات المهنية' })}
          </div>
          <TextReveal immediate>
            <h1 className="text-[2rem] sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.24] sm:leading-[1.14] editorial-balance">
              {t({
                en: 'Ten disciplines unified under four business pillars.',
                ar: 'عشرة تخصصات عملية تحت أربعة محاور متكاملة.',
              })}
            </h1>
          </TextReveal>
          <WriteText
            as="p"
            immediate
            delay={0.18}
            text={t({
              en: 'From software engineering and visual identity to photography, video production, and digital marketing—built to operate cohesively rather than in isolated silos.',
              ar: 'من هندسة البرمجيات والهوية البصرية إلى التصوير والإنتاج الإعلامي والتسويق الرقمي — منظومة مترابطة تعمل لخدمة نمو المشروع.',
            })}
            className="text-[15px] sm:text-lg text-[#1A1A1A]/75 leading-relaxed"
          />
        </header>

        {/* Four Major Capability Sections */}
        <section className="space-y-6 sm:space-y-8">
          {EXPERTISE_GROUPS.map((group, groupIndex) => {
            const Icon = THEME_ICONS[group.visualTheme];
            const relatedProjects = PROJECTS.filter((p) =>
              group.relatedProjectIds.includes(p.id)
            );

            return (
              <RevealBlock key={group.id} delay={Math.min(groupIndex * 0.05, 0.18)}>
                <article className="group rounded-2xl border border-[#1A1A1A]/12 bg-[#FFFFFF] overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-colors duration-300 hover:border-[#D98E2B]">
                  {/* Left Editorial Visual Column */}
                  <div className="lg:col-span-5 bg-[#1A1A1A] text-[#F7F3EC] p-6 sm:p-10 flex flex-col justify-between gap-5 sm:gap-6">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#D98E2B] tabular-nums">
                        {group.indexLabel}
                      </span>
                      <div className="w-10 h-10 rounded-xl border border-[#D98E2B]/35 bg-[#26231E] flex items-center justify-center text-[#D98E2B]">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>

                    <div className="space-y-2.5 sm:space-y-3">
                      <WriteText
                        as="h2"
                        text={t(group.title)}
                        className="text-xl sm:text-3xl font-bold tracking-tight"
                      />
                      <WriteText
                        as="p"
                        delay={0.08}
                        text={t(group.valueProposition)}
                        className="text-xs sm:text-sm text-[#8A8378] leading-relaxed"
                      />
                    </div>

                    <SidebarMotif theme={group.visualTheme} reducedMotion={reducedMotion} />

                    <div className="pt-3.5 sm:pt-4 border-t border-[#F7F3EC]/12 text-xs text-[#F7F3EC]/70">
                      {lang === 'ar'
                        ? 'الربط المباشر بقيمة المشروع والتنفيذ الواقعي.'
                        : 'Built for operational clarity and commercial value.'}
                    </div>
                  </div>

                  {/* Right Capabilities & Related Draft Projects */}
                  <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-6 sm:gap-8">
                    <div className="space-y-3 sm:space-y-4">
                      <h3 className="text-xs font-semibold text-[#8A8378]">
                        {t({ en: 'Core Capabilities', ar: 'المسارات الأساسية' })}
                      </h3>
                      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4" stagger={0.04}>
                        {group.capabilities.map((cap, idx) => (
                          <StaggerItem key={cap.en}>
                            <div className="p-3.5 sm:p-4 rounded-xl border border-[#1A1A1A]/10 bg-[#F7F3EC]/70 flex items-center justify-between gap-3 transition-[border-color,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#D98E2B]/70">
                              <span className="text-xs sm:text-sm font-semibold text-[#1A1A1A]">
                                {t(cap)}
                              </span>
                              <span className="text-xs font-semibold text-[#D98E2B] tabular-nums">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                            </div>
                          </StaggerItem>
                        ))}
                      </StaggerGrid>
                    </div>

                    <div className="pt-5 sm:pt-6 border-t border-[#1A1A1A]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="text-xs font-semibold text-[#8A8378]">
                          {t({ en: 'Related Archive Slots', ar: 'المشاريع المرتبطة (مسودات)' })}
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-2">
                          {relatedProjects.map((proj) => (
                            <button
                              key={proj.id}
                              type="button"
                              onClick={() => setSelectedProject(proj)}
                              className="text-xs font-semibold text-[#1A1A1A] underline underline-offset-4 decoration-[#D98E2B] hover:text-[#D98E2B] transition-colors"
                            >
                              {t(proj.title)}
                            </button>
                          ))}
                        </div>
                      </div>

                      <Link
                        to="/contact"
                        className="group/scope inline-flex items-center gap-2 text-xs font-semibold text-[#D98E2B] hover:text-[#1A1A1A] transition-colors whitespace-nowrap shrink-0 active:scale-[0.98]"
                      >
                        <span className="editorial-underline">{t({ en: 'Discuss Scope', ar: 'ناقش احتياجك' })}</span>
                        <DirArrow className="w-3.5 h-3.5 transition-transform duration-200 group-hover/scope:translate-x-0.5 rtl:group-hover/scope:-translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              </RevealBlock>
            );
          })}
        </section>

        {/* Matter.js Physics Interactive Discipline Sandbox */}
        <RevealBlock className="space-y-4">
          <MatterCapabilitySandbox />
        </RevealBlock>
      </div>

      <ProjectDetailModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
};
