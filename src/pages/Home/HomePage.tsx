import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowLeft, Landmark } from 'lucide-react';
import { AnimatePresence, motion, useMotionValue, useScroll, useTransform } from 'motion/react';
import { BRAND_IDENTITY } from '../../data/navigation';
import { PORTFOLIO_ASSETS } from '../../data/assets';
import { EXPERTISE_GROUPS } from '../../data/expertise';
import { PROJECTS, WORK_CATEGORIES } from '../../data/projects';
import { EXPERIENCE_TIMELINE } from '../../data/experience';
import { CHANNELS } from '../../data/channels';
import { filterProjectsByCategory } from '../../utils/portfolioLogic';
import { useLanguage } from '../../context/LanguageContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useFinePointer } from '../../hooks/useFinePointer';
import { MagneticButton } from '../../components/buttons/MagneticButton';
import { GoldToInkHeadline, TextReveal, WriteText } from '../../components/animations/TextReveal';
import {
  AnimatedStatNumber,
  HairlineRule,
  ImageRevealMask,
  MOTION_EASE,
  MOTION_SPRING,
  RevealBlock,
  StaggerGrid,
  StaggerItem,
} from '../../components/animations/MotionPrimitives';
import { HeroPortraitStage } from '../../components/hero/HeroPortraitStage';
import { ExpertiseCard } from '../../components/cards/ExpertiseCard';
import { ScrollTimeline } from '../../components/timeline/ScrollTimeline';
import { ProjectCard } from '../../components/cards/ProjectCard';
import { ProjectDetailModal } from '../../components/gallery/ProjectDetailModal';
import { ProjectPlanner } from '../../components/planner/ProjectPlanner';
import { Image } from '../../components/media/Image';
import type { ProjectRecord, WorkCategory } from '../../types/portfolio';

export const HomePage: React.FC = () => {
  const { lang, isRtl, t } = useLanguage();
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const [activeWorkCategory, setActiveWorkCategory] = useState<WorkCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [preselectedPlannerIds, setPreselectedPlannerIds] = useState<string[]>([]);
  const [preselectVersion, setPreselectVersion] = useState(0);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const heroRectRef = useRef<DOMRect | null>(null);
  const heroRef = useRef<HTMLElement>(null);

  const filteredProjects = useMemo(
    () => filterProjectsByCategory(PROJECTS, activeWorkCategory),
    [activeWorkCategory]
  );

  const scrollToPlanner = () => {
    const plannerEl = document.getElementById('planner');
    if (plannerEl) {
      plannerEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tracksParam = params.get('tracks');
    if (tracksParam) {
      const validIds = tracksParam
        .split(',')
        .map((s) => s.trim())
        .filter((id) => EXPERTISE_GROUPS.some((g) => g.id === id));
      if (validIds.length > 0) {
        setPreselectedPlannerIds(validIds);
        setPreselectVersion((v) => v + 1);
      }
    }
    if (location.hash === '#planner') {
      const timer = window.setTimeout(scrollToPlanner, 120);
      return () => window.clearTimeout(timer);
    }
  }, [location.search, location.hash]);

  const handlePlanSimilar = (_project: ProjectRecord, mappedIds: string[]) => {
    setSelectedProject(null);
    if (mappedIds.length > 0) {
      setPreselectedPlannerIds(mappedIds);
      setPreselectVersion((v) => v + 1);
    }
    window.setTimeout(scrollToPlanner, 140);
  };

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroVignetteY = useTransform(heroScroll, [0, 1], ['0%', '18%']);
  const heroContentExitY = useTransform(heroScroll, [0, 1], [0, -24]);

  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  const handleHeroMouseEnter = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion || !finePointer) return;
    heroRectRef.current = e.currentTarget.getBoundingClientRect();
  };

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion || !finePointer) return;
    const rect = heroRectRef.current ?? e.currentTarget.getBoundingClientRect();
    heroRectRef.current = rect;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const handleHeroMouseLeave = () => {
    heroRectRef.current = null;
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <div className="w-full overflow-x-clip">
      {/* 1. CLEAN ARCHITECTURAL EDITORIAL HERO (No distracting background geometry) */}
      <section
        ref={heroRef}
        onMouseEnter={handleHeroMouseEnter}
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="relative min-h-[100svh] bg-[#1A1A1A] text-[#F7F3EC] flex flex-col justify-between pt-24 sm:pt-28 md:pt-32 pb-8 sm:pb-10 px-4 sm:px-6 overflow-hidden"
      >
        {/* Subtle Ambient Warm Edge Vignette & Architectural Blur Orb */}
        <motion.div
          aria-hidden="true"
          style={reducedMotion || !finePointer ? undefined : { y: heroVignetteY }}
          className="absolute inset-0 bg-[radial-gradient(circle_at_80%_25%,rgba(217,142,43,0.11),transparent_55%)] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -start-24 w-96 h-96 rounded-full bg-[#D98E2B] opacity-[0.12] blur-[140px]"
        />

        {/* Top Corner Editorial Metadata */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: MOTION_EASE }}
          className="relative z-10 max-w-[1360px] w-full mx-auto flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs text-[#F7F3EC]/75"
        >
          <div className="tabular-nums">
            {t(BRAND_IDENTITY.experienceBadge)} · {lang === 'ar' ? 'بدأ في ٢٠٢٠' : 'Started in 2020'}
          </div>
          <div>
            {t({
              en: 'Egypt · Jordan · UAE',
              ar: 'مصر · الأردن · الإمارات',
            })}
          </div>
        </motion.div>

        {/* Center Hero Composition */}
        <motion.div
          style={reducedMotion || !finePointer ? undefined : { y: heroContentExitY }}
          className="relative z-10 max-w-[1360px] w-full mx-auto my-auto py-6 sm:py-9 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center"
        >
          {/* Left / Primary Editorial Typography */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-7">
            <div className="space-y-3 sm:space-y-4">
              <WriteText
                as="p"
                immediate
                delay={0.01}
                text={t(BRAND_IDENTITY.positioning)}
                className="text-xs sm:text-base font-medium text-[#D98E2B]"
              />

              <TextReveal immediate delay={0.05}>
                <h1 className="text-[2.5rem] sm:text-6xl xl:text-8xl font-bold tracking-tight leading-[1.12] sm:leading-[1.02] text-[#FFFFFF] editorial-balance">
                  {lang === 'ar' ? 'سفيان عمرو' : 'SOFIAN AMR'}
                </h1>
              </TextReveal>

              <WriteText
                as="p"
                immediate
                delay={0.08}
                text={lang === 'ar' ? 'SOFIAN AMR' : 'سفيان عمرو'}
                className="text-base sm:text-2xl font-medium text-[#F7F3EC]/85 pt-0.5"
              />
            </div>

            <blockquote className="pt-1 sm:pt-2 space-y-2">
              <WriteText
                as="p"
                immediate
                delay={0.1}
                wordDelay={0.032}
                text={`“${BRAND_IDENTITY.slogan.ar}”`}
                className="text-xl sm:text-3xl font-semibold text-[#D98E2B] text-start leading-snug"
              />
              {lang === 'en' && (
                <WriteText
                  as="p"
                  immediate
                  delay={0.14}
                  text="Real talk, practical execution, zero theory."
                  className="text-xs sm:text-sm text-[#8A8378] text-start"
                />
              )}
            </blockquote>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.14, ease: MOTION_EASE }}
              className="pt-2 sm:pt-3 space-y-3"
            >
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-3 sm:gap-4">
                <MagneticButton to="/work" variant="gold" className="w-full sm:w-auto">
                  <span>{t({ en: 'Explore My Work', ar: 'استكشف أعمالي' })}</span>
                  <DirArrow className="w-4 h-4" />
                </MagneticButton>
                <MagneticButton to="/about" variant="ghost" className="w-full sm:w-auto">
                  <span>{t({ en: 'Meet Sofian', ar: 'تعرف على سفيان' })}</span>
                </MagneticButton>
              </div>
              <button
                type="button"
                onClick={scrollToPlanner}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D98E2B] hover:text-[#FFFFFF] transition-colors"
              >
                <span className="editorial-underline">
                  {t({ en: 'Or plan your project scope directly', ar: 'أو خطّط نطاق مشروعك الآن' })}
                </span>
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          </div>

          {/* Right / Left (RTL): Synchronized Animated Portrait + Floating Client Widgets */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <HeroPortraitStage pointerX={pointerX} pointerY={pointerY} />
          </div>
        </motion.div>

        {/* Bottom Scroll Indicator */}
        <div className="relative z-10 max-w-[1360px] w-full mx-auto pe-14 sm:pe-16 flex items-center justify-between text-[11px] sm:text-xs text-[#8A8378]">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="w-[1px] h-6 sm:h-7 bg-[#D98E2B] animate-scroll-line block" />
            <span>{t({ en: 'Scroll to explore', ar: 'مرر للاستكشاف' })}</span>
          </div>
          <span className="hidden sm:inline">
            {t({
              en: 'Technology · Visual Identity · Media · Marketing',
              ar: 'التكنولوجيا · الهوية البصرية · الإعلام · التسويق',
            })}
          </span>
        </div>
      </section>

      {/* SEAMLESS PASSING BRAND MARQUEE STRIP (Flows continuously Right-to-Left) */}
      <div
        dir="ltr"
        data-testid="brand-marquee"
        className="border-y border-[#1A1A1A]/12 bg-[#FFFFFF] py-3.5 sm:py-4 overflow-hidden select-none"
      >
        <div className="animate-marquee-slow whitespace-nowrap text-xs sm:text-sm font-semibold text-[#1A1A1A]">
          {[0, 1, 2, 3].map((dup) => (
            <div key={dup} className="flex items-center gap-6 sm:gap-8 px-4 shrink-0">
              <span className="text-[#D98E2B] font-bold">{BRAND_IDENTITY.marqueeTag.ar}</span>
              <span aria-hidden="true" className="text-[#8A8378]">·</span>
              <span>سفيان عمرو</span>
              <span aria-hidden="true" className="text-[#8A8378]">·</span>
              <span className="tracking-wide">SOFIAN AMR</span>
              <span aria-hidden="true" className="text-[#8A8378]">·</span>
              <span className="text-[#8A8378]">ENTREPRENEUR · FOUNDER · BUSINESS BUILDER</span>
              <span aria-hidden="true" className="text-[#8A8378]">·</span>
              <span className="text-[#8A8378]">EGYPT · JORDAN · UAE</span>
              <span aria-hidden="true" className="text-[#8A8378]">·</span>
            </div>
          ))}
        </div>
      </div>

      {/* ARCHITECTURAL HAIRLINE-DIVIDED PROOF STRIP (Verified Identity Coordinates) */}
      <section
        id="proof-strip"
        aria-label={t({ en: 'Key Experience Coordinates', ar: 'أبرز محاور الخبرة' })}
        data-testid="proof-strip"
        className="bg-[#F7F3EC] border-b border-[#1A1A1A]/12"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
          <StaggerGrid
            className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#1A1A1A]/12 rtl:sm:divide-x-reverse"
            stagger={0.06}
          >
            <StaggerItem className="py-5 sm:py-7 sm:pe-6 flex items-baseline justify-between sm:justify-start sm:gap-4">
              <div className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1A1A1A] tabular-nums">
                {lang === 'ar' ? (
                  <>
                    +<AnimatedStatNumber target={6} useArabicDigits />
                  </>
                ) : (
                  <AnimatedStatNumber target={6} suffix="+" />
                )}
              </div>
              <div>
                <div className="text-xs sm:text-sm font-semibold text-[#1A1A1A]">
                  {t({ en: 'Years Hands-On', ar: 'سنوات خبرة عملية' })}
                </div>
                <div className="text-[11px] sm:text-xs text-[#8A8378]">
                  {t({ en: 'Building since 2020', ar: 'منذ عام ٢٠٢٠' })}
                </div>
              </div>
            </StaggerItem>

            <StaggerItem className="py-5 sm:py-7 sm:px-6 flex items-baseline justify-between sm:justify-start sm:gap-4">
              <div className="text-2xl sm:text-4xl font-bold tracking-tight text-[#D98E2B] tabular-nums">
                {lang === 'ar' ? (
                  <AnimatedStatNumber target={10} useArabicDigits />
                ) : (
                  <AnimatedStatNumber target={10} />
                )}
              </div>
              <div>
                <div className="text-xs sm:text-sm font-semibold text-[#1A1A1A]">
                  {t({ en: 'Core Disciplines', ar: 'مجالات تخصص' })}
                </div>
                <div className="text-[11px] sm:text-xs text-[#8A8378]">
                  {t({ en: 'Tech, Media & Growth', ar: 'التقنية، الإعلام والنمو' })}
                </div>
              </div>
            </StaggerItem>

            <StaggerItem className="py-5 sm:py-7 sm:ps-6 flex items-baseline justify-between sm:justify-start sm:gap-4">
              <div className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1A1A1A] tabular-nums">
                {lang === 'ar' ? (
                  <AnimatedStatNumber target={3} useArabicDigits />
                ) : (
                  <AnimatedStatNumber target={3} />
                )}
              </div>
              <div>
                <div className="text-xs sm:text-sm font-semibold text-[#1A1A1A]">
                  {t({ en: 'Active Markets', ar: 'أسواق إقليمية' })}
                </div>
                <div className="text-[11px] sm:text-xs text-[#8A8378]">
                  {t({ en: 'Egypt · Jordan · UAE', ar: 'مصر · الأردن · الإمارات' })}
                </div>
              </div>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* 2. PERSONAL INTRODUCTION */}
      <section className="bg-[#F7F3EC] text-[#1A1A1A] py-16 sm:py-24 lg:py-28 px-4 sm:px-6">
        <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-stretch">
          <div className="lg:col-span-5">
            <ImageRevealMask
              parallax
              className="aspect-[4/5] max-w-[420px] mx-auto w-full lg:max-w-none lg:aspect-auto lg:h-full lg:min-h-[400px] rounded-2xl border border-[#1A1A1A]/12 bg-[#FFFFFF]"
            >
              <Image
                asset={PORTFOLIO_ASSETS.responsive.editorialBlazer}
                alt={t({
                  en: 'Sofian Amr formal editorial portrait',
                  ar: 'صورة رسمية لسفيان عمرو',
                })}
                className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:hover:scale-[1.03]"
              />
            </ImageRevealMask>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between space-y-6 sm:space-y-8 py-1 sm:py-2">
            <div className="space-y-4 sm:space-y-5">
              <div className="text-xs font-semibold text-[#D98E2B]">
                {t({ en: '01. Personal Introduction', ar: '٠١. نبذة تعريفية' })}
              </div>
              <TextReveal>
                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.3] sm:leading-[1.22] editorial-balance">
                  {t({
                    en: 'Building businesses where software, visual identity, media, and market strategy move as one unit.',
                    ar: 'بناء الأعمال حيث تتكامل البرمجة والهوية البصرية والإنتاج الإعلامي والتسويق في منظومة واحدة.',
                  })}
                </h2>
              </TextReveal>
              <WriteText
                as="p"
                delay={0.12}
                text={t({
                  en: 'Since starting in 2020, Sofian Amr has worked hands-on across software and systems engineering, brand identity, media production, and digital marketing—helping founders, companies, and brands across Egypt, Jordan, and the UAE turn ideas into real commercial presence.',
                  ar: 'منذ انطلاقته عام ٢٠٢٠، عمل سفيان عمرو بشكل مباشر عبر هندسة الأنظمة والمواقع، تصميم الهوية البصرية، الإنتاج الإعلامي، والتسويق الرقمي — لمساعدة المؤسسين والشركات والعلامات التجارية في مصر والأردن والإمارات على تحويل الأفكار إلى حضور تجاري حقيقي.',
                })}
                className="text-[15px] sm:text-lg text-[#1A1A1A]/75 leading-relaxed max-w-2xl"
              />
            </div>

            <div className="space-y-5 sm:space-y-6">
              <HairlineRule tone="dark" />
              <div className="grid grid-cols-3 gap-3 sm:gap-6">
              <div>
                <div className="text-lg sm:text-2xl font-bold tabular-nums text-[#1A1A1A]">
                  {lang === 'ar' ? (
                    <>
                      +<AnimatedStatNumber target={6} useArabicDigits /> سنوات
                    </>
                  ) : (
                    <>
                      <AnimatedStatNumber target={6} suffix="+" /> Years
                    </>
                  )}
                </div>
                <div className="text-[11px] sm:text-xs text-[#8A8378] mt-1 leading-snug">
                  {t({ en: 'Since 2020', ar: 'خبرة منذ ٢٠٢٠' })}
                </div>
              </div>
              <div>
                <div className="text-lg sm:text-2xl font-bold text-[#1A1A1A]">
                  {lang === 'ar' ? (
                    <>
                      <AnimatedStatNumber target={10} useArabicDigits /> مجالات
                    </>
                  ) : (
                    <>
                      <AnimatedStatNumber target={10} /> Disciplines
                    </>
                  )}
                </div>
                <div className="text-[11px] sm:text-xs text-[#8A8378] mt-1 leading-snug">
                  {t({ en: 'Tech, Media & Growth', ar: 'التقنية، الإعلام والنمو' })}
                </div>
              </div>
              <div>
                <div className="text-lg sm:text-2xl font-bold text-[#1A1A1A]">
                  {lang === 'ar' ? (
                    <>
                      <AnimatedStatNumber target={3} useArabicDigits /> أسواق
                    </>
                  ) : (
                    <>
                      <AnimatedStatNumber target={3} /> Markets
                    </>
                  )}
                </div>
                <div className="text-[11px] sm:text-xs text-[#8A8378] mt-1 leading-snug">
                  {t({ en: 'Egypt · Jordan · UAE', ar: 'مصر · الأردن · الإمارات' })}
                </div>
              </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. EXPERTISE PREVIEW (Upgraded Visual Architectural Cards) */}
      <section className="bg-[#F7F3EC] text-[#1A1A1A] py-16 sm:py-24 lg:py-28 px-4 sm:px-6 border-t border-[#1A1A1A]/10">
        <div className="max-w-[1360px] mx-auto space-y-10 sm:space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
            <div className="space-y-2.5 sm:space-y-3 max-w-2xl">
              <div className="text-xs font-semibold text-[#D98E2B]">
                {t({ en: '02. Expertise Preview', ar: '٠٢. مجالات الخبرة' })}
              </div>
              <TextReveal>
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight leading-snug editorial-balance">
                  {t({
                    en: 'Four interconnected pillars of execution.',
                    ar: 'أربعة محاور متكاملة للتنفيذ وبناء الأعمال.',
                  })}
                </h2>
              </TextReveal>
            </div>
            <Link
              to="/expertise"
              className="group inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#1A1A1A] hover:text-[#D98E2B] transition-colors duration-200 whitespace-nowrap"
            >
              <span className="editorial-underline">{t({ en: 'Explore All Capabilities', ar: 'استعراض جميع القدرات' })}</span>
              <DirArrow className="w-4 h-4 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:rtl:group-hover:-translate-x-0.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {EXPERTISE_GROUPS.map((group, idx) => (
              <ExpertiseCard key={group.id} group={group} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. SELECTED WORK PREVIEW (With Interactive Category Filter Bar) */}
      <section
        id="selected-work"
        className="bg-[#FFFFFF] text-[#1A1A1A] py-16 sm:py-24 lg:py-28 px-4 sm:px-6 border-t border-[#1A1A1A]/10"
      >
        <div className="max-w-[1360px] mx-auto space-y-8 sm:space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
            <div className="space-y-2.5 sm:space-y-3 max-w-2xl">
              <div className="text-xs font-semibold text-[#D98E2B]">
                {t({ en: '03. Selected Work Preview', ar: '٠٣. مختارات من الأعمال' })}
              </div>
              <TextReveal>
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight leading-snug editorial-balance">
                  {t({
                    en: 'Portfolio slots prepared for verified project assets.',
                    ar: 'مساحات عرض مخصصة للمشاريع المعتمدة.',
                  })}
                </h2>
              </TextReveal>
            </div>
            <Link
              to="/work"
              className="group inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#1A1A1A] hover:text-[#D98E2B] transition-colors duration-200 whitespace-nowrap"
            >
              <span className="editorial-underline">{t({ en: 'View Work Gallery', ar: 'الانتقال إلى معرض الأعمال' })}</span>
              <DirArrow className="w-4 h-4 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:rtl:group-hover:-translate-x-0.5" />
            </Link>
          </div>

          {/* Interactive Work Category Filter Bar (Sliding Spring Indicator) */}
          <div
            role="tablist"
            aria-label={lang === 'ar' ? 'تصفية الأعمال في الرئيسية' : 'Filter showcase by discipline'}
            data-testid="home-work-filter"
            className="flex sm:flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#F7F3EC] border border-[#1A1A1A]/12 max-w-full overflow-x-auto scrollbar-none sm:w-fit"
          >
            {WORK_CATEGORIES.map((cat) => {
              const active = activeWorkCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`home-work-tab-${cat.id}`}
                  onClick={() => setActiveWorkCategory(cat.id)}
                  className={`relative min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    active ? 'text-[#F7F3EC]' : 'text-[#1A1A1A]/70 hover:text-[#1A1A1A]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={reducedMotion ? undefined : 'home-work-tab-active'}
                      transition={MOTION_SPRING}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg bg-[#1A1A1A]"
                    />
                  )}
                  <span className="relative z-10">{t(cat.label)}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeWorkCategory}
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: MOTION_EASE }}
              data-testid="home-work-grid"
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
          </AnimatePresence>
        </div>
      </section>

      {/* 5. SCROLL-DRIVEN EXPERIENCE TIMELINE & CONFIRMED CLIENT */}
      <section className="bg-[#1A1A1A] text-[#F7F3EC] py-16 sm:py-24 lg:py-28 px-4 sm:px-6">
        <div className="max-w-[1360px] mx-auto space-y-12 sm:space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4 sm:space-y-6">
              <div className="text-xs font-semibold text-[#D98E2B]">
                {t({ en: '04. Experience & Client', ar: '٠٤. المسيرة والعملاء' })}
              </div>
              <TextReveal>
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight leading-snug editorial-balance">
                  {t({
                    en: 'Six+ years of hands-on growth since 2020.',
                    ar: 'أكثر من ست سنوات من البناء العملي منذ ٢٠٢٠.',
                  })}
                </h2>
              </TextReveal>
              <WriteText
                as="p"
                delay={0.1}
                text={t({
                  en: 'Scroll through the progressive timeline—from early creative execution to building Balance across Egypt, Jordan, and the UAE.',
                  ar: 'مرر للأسفل لمتابعة الخط الزمني التصاعدي — من البدايات العملية في التصميم والبرمجة إلى تأسيس بالانس والعمل في أسواق مصر والأردن والإمارات.',
                })}
                className="text-sm sm:text-base text-[#F7F3EC]/75 leading-relaxed"
              />
              <MagneticButton to="/experience" variant="gold">
                <span>{t({ en: 'Full Experience Timeline', ar: 'الخط الزمني الكامل' })}</span>
                <DirArrow className="w-4 h-4" />
              </MagneticButton>
            </div>

            <div className="lg:col-span-7">
              <ScrollTimeline
                milestones={EXPERIENCE_TIMELINE}
                theme="dark"
                compact
              />
            </div>
          </div>

          {/* Confirmed Institutional Client Spotlight */}
          <RevealBlock>
            <div className="rounded-2xl border border-[#F7F3EC]/15 bg-[#22211F] p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6 transition-colors duration-250 hover:border-[#D98E2B]/45">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D98E2B]">
                  <Landmark className="w-4 h-4" />
                  <span>{t({ en: 'Selected Confirmed Client', ar: 'عميل مؤسسي مؤكد' })}</span>
                </div>
                <WriteText
                  as="h3"
                  text={t(BRAND_IDENTITY.confirmedClient)}
                  className="text-xl sm:text-3xl font-bold text-[#FFFFFF]"
                />
                <WriteText
                  as="p"
                  delay={0.1}
                  text={t({
                    en: 'Confirmed institutional client relationship. Specific engagement scope and deliverables are omitted where public documentation has not been supplied.',
                    ar: 'علاقة عمل مؤكدة مع وزارة الصحة والسكان المصرية، مع الالتزام بعدم إضافة أي تفاصيل تعاقدية أو أرقام غير مزودة.',
                  })}
                  className="text-xs sm:text-sm text-[#8A8378] leading-relaxed"
                />
              </div>
              <Link
                to="/experience"
                className="group inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#D98E2B] hover:text-[#FFFFFF] transition-colors duration-200 whitespace-nowrap shrink-0"
              >
                <span className="editorial-underline">{t({ en: 'View Client & Markets', ar: 'استعراض الأسواق والخبرة' })}</span>
                <DirArrow className="w-4 h-4 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:rtl:group-hover:-translate-x-0.5" />
              </Link>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* 6. CHANNEL PREVIEW */}
      <section className="bg-[#F7F3EC] text-[#1A1A1A] py-16 sm:py-24 lg:py-28 px-4 sm:px-6 border-b border-[#1A1A1A]/10">
        <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="text-xs font-semibold text-[#D98E2B]">
              {t({ en: '05. Interactive Channel Hub', ar: '٠٥. مركز القنوات التفاعلي' })}
            </div>
            <TextReveal>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight leading-snug editorial-balance">
                {t({
                  en: 'Five distinct channels, one personal lens.',
                  ar: 'خمس قنوات متخصصة برؤية شخصية واحدة.',
                })}
              </h2>
            </TextReveal>
            <WriteText
              as="p"
              delay={0.1}
              text={t({
                en: 'Navigate Sofian’s active Facebook channels across entrepreneurship, content creation, and marketing—plus upcoming fitness and software initiatives—through an interactive directional hub.',
                ar: 'استكشف قنوات سفيان عمرو النشطة في ريادة الأعمال وصناعة المحتوى والتسويق، بالإضافة إلى القنوات القادمة في اللياقة والبرمجة عبر تجربة تفاعلية موجهة.',
              })}
              className="text-sm sm:text-base text-[#1A1A1A]/75 leading-relaxed max-w-xl"
            />
            <div className="pt-1 sm:pt-2">
              <MagneticButton to="/channels" variant="primary">
                <span>{t({ en: 'Launch Channel Hub', ar: 'دخول مركز القنوات' })}</span>
                <DirArrow className="w-4 h-4" />
              </MagneticButton>
            </div>
          </div>

          <StaggerGrid className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4" stagger={0.05}>
            {CHANNELS.map((ch) => (
              <StaggerItem key={ch.id}>
                <Link
                  to="/channels"
                  className="h-full rounded-xl border border-[#1A1A1A]/12 bg-[#FFFFFF] p-4 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-3 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:hover:border-[#D98E2B] [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:shadow-md active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between text-[11px] sm:text-xs text-[#8A8378]">
                    <span>{ch.platform}</span>
                    <span className={ch.status === 'active' ? 'text-[#D98E2B] font-semibold' : ''}>
                      {ch.status === 'active'
                        ? t({ en: 'Active', ar: 'نشط' })
                        : t({ en: 'Coming Soon', ar: 'قريباً' })}
                    </span>
                  </div>
                  <div className="font-bold text-sm sm:text-base text-[#1A1A1A]">{t(ch.name)}</div>
                  <div className="text-xs text-[#1A1A1A]/70 leading-snug">{t(ch.tagline)}</div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 7. INTERACTIVE PROJECT PLANNER & CLOSING CTA */}
      <section
        id="planner"
        className="bg-[#FFFFFF] text-[#1A1A1A] py-16 sm:py-24 md:py-28 px-4 sm:px-6 scroll-mt-24"
      >
        <div className="max-w-[1180px] mx-auto space-y-10 sm:space-y-12">
          <div className="max-w-[820px] mx-auto text-center space-y-4 sm:space-y-5">
            <div className="text-xs font-semibold text-[#D98E2B]">
              {t({ en: '06. Interactive Project Planner', ar: '٠٦. خطّط مشروعك الآن' })}
            </div>
            <GoldToInkHeadline
              text={t({
                en: 'Ready to build something real, clear, and built to last?',
                ar: 'مستعد لبناء مشروع حقيقي وواضح ومصمم للاستمرار؟',
              })}
              className="text-2xl sm:text-5xl font-bold tracking-tight leading-[1.32] sm:leading-[1.2] editorial-balance"
            />
            <WriteText
              as="p"
              dir="rtl"
              delay={0.25}
              text={`“${BRAND_IDENTITY.slogan.ar}”`}
              className="text-base sm:text-lg font-medium text-[#8A8378]"
            />
          </div>

          <RevealBlock>
            <ProjectPlanner
              preselectedIds={preselectedPlannerIds}
              preselectVersion={preselectVersion}
            />
          </RevealBlock>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#8A8378]">
            <span>
              {t({
                en: 'Prefer full inquiry inbox options?',
                ar: 'تفضل نموذج التواصل التفصيلي؟',
              })}
            </span>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 font-semibold text-[#1A1A1A] hover:text-[#D98E2B] editorial-underline"
            >
              <span>{t({ en: 'Open Contact Page', ar: 'انتقل لصفحة التواصل' })}</span>
              <DirArrow className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onPlanProject={handlePlanSimilar}
      />
    </div>
  );
};
