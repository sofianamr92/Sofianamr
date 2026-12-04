import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Camera, Compass, Expand, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BRAND_IDENTITY } from '../../data/navigation';
import { PORTFOLIO_ASSETS } from '../../data/assets';
import { useLanguage } from '../../context/LanguageContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { TextReveal, WriteText } from '../../components/animations/TextReveal';
import {
  HairlineRule,
  ImageRevealMask,
  MOTION_EASE,
  RevealBlock,
} from '../../components/animations/MotionPrimitives';
import { SpotlightCard } from '../../components/animations/SpotlightCard';
import { MagneticButton } from '../../components/buttons/MagneticButton';
import { Image } from '../../components/media/Image';

const ABOUT_CHAPTERS = [
  {
    id: 'about-me',
    num: '01',
    title: { en: 'About Me', ar: 'من أنا' },
    body: {
      en: 'Sofian Amr is an entrepreneur, founder, and business builder operating at the intersection of software technology, visual identity, media production, and digital marketing. Rather than staying boxed inside a single job title, his work connects how a business is built technically, how it looks visually, and how it communicates commercially.',
      ar: 'سفيان عمرو رائد أعمال ومؤسس وباني أعمال يعمل عند نقطة التقاء التكنولوجيا والبرمجة، الهوية البصرية، الإنتاج الإعلامي، والتسويق الرقمي. بدلاً من الاكتفاء بتخصص واحد معزول، يربط عمله بين البناء التقني للمشروع وصورته البصرية وخطابه التجاري في السوق.',
    },
  },
  {
    id: 'journey-2020',
    num: '02',
    title: { en: 'My Journey Since 2020', ar: 'رحلتي منذ ٢٠٢٠' },
    body: {
      en: 'Starting in 2020, every stage of the past 6+ years has been built through practical execution across real businesses. From early website, software, and graphic design deliverables to managing multi-disciplinary creative and digital work across Egypt, Jordan, and the UAE, growth came directly from solving real operational challenges.',
      ar: 'بدأت الرحلة في عام ٢٠٢٠، وعلى مدار أكثر من ٦ سنوات تشكلت الخبرة عبر التنفيذ العملي داخل مشاريع حقيقية. من تطوير المواقع والتطبيقات والتصميم الجرافيكي إلى قيادة مسارات متكاملة في الإنتاج الإعلامي والتسويق بين مصر والأردن والإمارات، جاء التطور من مواجهة تحديات السوق الفعلية.',
    },
  },
  {
    id: 'how-i-think',
    num: '03',
    title: { en: 'How I Think', ar: 'كيف أفكر' },
    body: {
      en: 'Every business bottleneck is usually a connection problem: good technology fails if nobody understands the brand, and strong branding stalls if the underlying systems and content cannot keep up. Thinking across disciplines allows problems to be diagnosed at the root instead of patched on the surface.',
      ar: 'أغلب تحديات المشاريع هي تحديات ترابط؛ فالتقنية القوية تتعثر إذا لم تُفهم العلامة التجارية، والهوية الجيدة تفقد أثرها إذا غابت الأنظمة والمحتوى المستمر. التفكير متعدد التخصصات يسمح بمعالجة الجذر لا الاكتفاء بحلول شكلية.',
    },
  },
  {
    id: 'business-approach',
    num: '04',
    title: { en: 'My Approach to Building Businesses', ar: 'منهجيتي في بناء الأعمال' },
    body: {
      en: 'Build the foundation first, keep communication honest, and align every visual, technical, and marketing decision with business sustainability. Working across automotive businesses, restaurants, coffee brands, cosmetics, companies, and personal brands reinforces one rule: clarity beats noise.',
      ar: 'تأسيس البنية أولاً، الصدق في التواصل، وربط كل قرار تقني أو بصري أو تسويقي باستدامة المشروع. العمل عبر قطاعات السيارات والمطاعم والقهوة ومستحضرات التجميل والشركات والعلامات الشخصية أثبت قاعدة واحدة: الوضوح يتفوق دائماً على الضجيج.',
    },
  },
  {
    id: 'philosophy',
    num: '05',
    title: { en: 'My Professional Philosophy', ar: 'فلسفتي المهنية' },
    body: {
      en: '"كلام حقيقي، من غير تنظير." — Real talk without empty theory. Clients and audiences respect directness, measurable execution, and accountability over buzzwords or inflated promises.',
      ar: '«كلام حقيقي، من غير تنظير.» — الوضوح المباشر والعمل الواقعي أهم من الشعارات المبالغ فيها. القيمة الحقيقية تظهر في التنفيذ والالتزام لا في الكلام النظري.',
    },
  },
  {
    id: 'building-next',
    num: '06',
    title: { en: 'What I Am Building Next', ar: 'ما الذي أبنيه في المرحلة القادمة' },
    body: {
      en: 'Expanding entrepreneurial ventures including Balance, deepening regional collaborations across Egypt, Jordan, and the UAE, and launching upcoming personal channels—including Sofian Fitness and Sofian Program—to share practical lessons in discipline, building, and software.',
      ar: 'تطوير المسار الريادي عبر مشروع بالانس، وتوسيع الشراكات في مصر والأردن والإمارات، وإطلاق القنوات القادمة مثل سفيان فيتنس وسفيان بروجرام لمشاركة تجارب عملية في الالتزام وبناء المشاريع والبرمجة.',
    },
  },
];

type StudioShowcaseItem = {
  id: string;
  label: { en: string; ar: string };
  caption: { en: string; ar: string };
  asset: typeof PORTFOLIO_ASSETS.responsive.editorialBlazer;
  surfaceClass: string;
};

export const AboutPage: React.FC = () => {
  const { lang, isRtl, t } = useLanguage();
  const reducedMotion = useReducedMotion();
  const [lightboxItem, setLightboxItem] = useState<StudioShowcaseItem | null>(null);
  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  const studioItems: StudioShowcaseItem[] = [
    {
      id: 'editorial',
      label: { en: 'Formal Portrait', ar: 'الإطلالة الرسمية' },
      caption: {
        en: 'Executive identity portrait prepared for commercial & leadership communications.',
        ar: 'صورة رسمية مخصصة للتواصل المؤسسي والقيادي.',
      },
      asset: PORTFOLIO_ASSETS.responsive.editorialBlazer,
      surfaceClass: 'object-cover object-top',
    },
    {
      id: 'studio-cutout',
      label: { en: 'Studio Shoot', ar: 'صورة الاستوديو' },
      caption: {
        en: 'Core studio portrait used across the interactive Hero experience and personal branding.',
        ar: 'صورة الاستوديو الأساسية المستخدمة في الهوية الشخصية.',
      },
      asset: PORTFOLIO_ASSETS.responsive.heroCutout,
      surfaceClass: 'object-cover object-top mix-blend-multiply',
    },
  ];

  return (
    <div className="bg-[#F7F3EC] text-[#1A1A1A] pt-28 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-6 overflow-x-clip">
      <div className="max-w-[1360px] mx-auto space-y-12 sm:space-y-20">
        {/* Editorial Hero Header */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6 sm:space-y-8">
            <div className="space-y-3 sm:space-y-4">
              <div className="text-xs font-semibold text-[#D98E2B]">
                {t({ en: 'About Sofian Amr', ar: 'عن سفيان عمرو' })} · {t(BRAND_IDENTITY.experienceBadge)}
              </div>
              <TextReveal immediate>
                <h1 className="text-[2rem] sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.24] sm:leading-[1.14] editorial-balance">
                  {t({
                    en: 'Entrepreneur, founder, and builder across code, design, and media.',
                    ar: 'رائد أعمال ومؤسس وباني مشاريع يجمع بين التقنية والتصميم والإعلام.',
                  })}
                </h1>
              </TextReveal>
              <WriteText
                as="p"
                immediate
                delay={0.22}
                text={`“${BRAND_IDENTITY.slogan.ar}”`}
                className="text-lg sm:text-xl font-semibold text-[#D98E2B]"
              />
            </div>

            <div className="space-y-5 sm:space-y-6">
              <HairlineRule immediate />
              <div className="grid grid-cols-2 gap-4 sm:gap-6 text-xs sm:text-sm">
                <div>
                  <div className="text-xs text-[#8A8378]">{t({ en: 'Started', ar: 'البداية' })}</div>
                  <div className="font-semibold mt-1 tabular-nums">2020</div>
                </div>
                <div>
                  <div className="text-xs text-[#8A8378]">{t({ en: 'Markets', ar: 'الأسواق' })}</div>
                  <div className="font-semibold mt-1">
                    {t({ en: 'Egypt · Jordan · UAE', ar: 'مصر · الأردن · الإمارات' })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ImageRevealMask
              immediate
              parallax
              className="aspect-[4/5] max-w-[420px] mx-auto w-full lg:max-w-none lg:aspect-auto lg:h-full lg:min-h-[400px] rounded-2xl border border-[#1A1A1A]/12 bg-[#FFFFFF]"
            >
              <Image
                asset={PORTFOLIO_ASSETS.responsive.editorialBlazer}
                priority
                alt={t({
                  en: 'Sofian Amr formal portrait',
                  ar: 'سفيان عمرو — صورة شخصية رسمية',
                })}
                className="w-full h-full object-cover object-top transition-transform duration-700 [@media(hover:hover)]:hover:scale-[1.03]"
              />
            </ImageRevealMask>
          </div>
        </section>

        {/* 6 Editorial Chapters */}
        <section className="border-t border-[#1A1A1A]/12 divide-y divide-[#1A1A1A]/12">
          {ABOUT_CHAPTERS.map((chapter, idx) => (
            <RevealBlock key={chapter.id} delay={Math.min(idx * 0.04, 0.16)} y={16}>
              <article className="py-8 sm:py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-6 lg:gap-12 items-start">
                <div className="lg:col-span-4 flex items-baseline gap-3 sm:gap-4">
                  <span className="text-xs font-semibold text-[#D98E2B] tabular-nums">
                    {chapter.num}
                  </span>
                  <WriteText
                    as="h2"
                    text={t(chapter.title)}
                    className="text-xl sm:text-3xl font-bold tracking-tight"
                  />
                </div>
                <div className="lg:col-span-8">
                  <WriteText
                    as="p"
                    delay={0.08}
                    text={t(chapter.body)}
                    className="text-[15px] sm:text-lg text-[#1A1A1A]/80 leading-relaxed max-w-3xl"
                  />
                </div>
              </article>
            </RevealBlock>
          ))}
        </section>

        {/* Interactive Visual Presence & Studio Portraits Grid */}
        <RevealBlock>
          <section className="rounded-3xl bg-[#1A1A1A] text-[#F7F3EC] p-6 sm:p-10 lg:p-12 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D98E2B]">
                  <Camera className="w-4 h-4" />
                  <span>{t({ en: 'Visual Presence & Portraits', ar: 'الحضور البصري وجلسات التصوير' })}</span>
                </div>
                <WriteText
                  as="h2"
                  text={
                    lang === 'ar'
                      ? 'صور موثقة وتجربة تفاعلية ثلاثية الأبعاد.'
                      : 'Verified personal portraits and interactive 3D presence.'
                  }
                  className="text-xl sm:text-3xl font-bold tracking-tight leading-[1.3] editorial-balance"
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <MagneticButton to="/experience" variant="gold">
                  <span>{t({ en: 'Explore Experience', ar: 'استعراض الخبرة' })}</span>
                  <DirArrow className="w-4 h-4" />
                </MagneticButton>
                <MagneticButton to="/contact" variant="ghost">
                  <span>{t({ en: 'Contact Sofian', ar: 'تواصل مع سفيان' })}</span>
                </MagneticButton>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {studioItems.map((item) => (
                <SpotlightCard key={item.id} tilt className="rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="group relative w-full text-start rounded-2xl border border-[#F7F3EC]/14 bg-[#22201D] overflow-hidden p-4 flex flex-col gap-3.5 hover:border-[#D98E2B] transition-colors focus-visible:outline-2 focus-visible:outline-[#D98E2B]"
                  >
                    <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#F7F3EC]">
                      <Image
                        asset={item.asset}
                        sizes="(max-width: 767px) 92vw, 380px"
                        alt={t(item.label)}
                        className={`w-full h-full ${item.surfaceClass} transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.04]`}
                      />
                      <span className="absolute top-3 end-3 w-8 h-8 rounded-full bg-[#1A1A1A]/85 text-[#D98E2B] flex items-center justify-center">
                        <Expand className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-[#FFFFFF] group-hover:text-[#D98E2B] transition-colors">
                        {t(item.label)}
                      </div>
                      <p className="text-xs text-[#8A8378] leading-relaxed">{t(item.caption)}</p>
                    </div>
                  </button>
                </SpotlightCard>
              ))}

              <SpotlightCard tilt className="rounded-2xl">
                <Link
                  to="/channels"
                  className="group relative h-full w-full text-start rounded-2xl border border-[#F7F3EC]/14 bg-[#22201D] overflow-hidden p-4 flex flex-col justify-between gap-3.5 hover:border-[#D98E2B] transition-colors"
                >
                  <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[radial-gradient(circle_at_38%_28%,#FFFFFF_0%,#F7F3EC_65%,#EAE1D3_100%)] flex items-center justify-center">
                    <Image
                      asset={PORTFOLIO_ASSETS.avatarPoses.front}
                      sizes="(max-width: 767px) 220px, 280px"
                      alt={t({ en: 'Sofian Amr 3D Turnaround Hub', ar: 'مركز القنوات التفاعلي ثلاثي الأبعاد' })}
                      className="w-40 h-40 object-contain transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-105"
                    />
                    <span className="absolute top-3 end-3 w-8 h-8 rounded-full bg-[#1A1A1A] text-[#D98E2B] flex items-center justify-center">
                      <Compass className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-[#FFFFFF] group-hover:text-[#D98E2B] transition-colors">
                      {t({ en: '5-Angle 3D Channel Hub', ar: 'البورتريه ثلاثي الأبعاد للقنوات' })}
                    </div>
                    <p className="text-xs text-[#8A8378] leading-relaxed">
                      {t({
                        en: 'Explore the directional 3D portrait hub that rotates toward each active channel.',
                        ar: 'جرّب تفاعل الصورة ثلاثية الأبعاد مع كل قناة في مركز القنوات.',
                      })}
                    </p>
                  </div>
                </Link>
              </SpotlightCard>
            </div>
          </section>
        </RevealBlock>
      </div>

      {/* Portrait Lightbox */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t(lightboxItem.label)}
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2, ease: MOTION_EASE }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-[75] bg-[#1A1A1A]/85 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.24, ease: MOTION_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-2xl bg-[#F7F3EC] text-[#1A1A1A] border border-[#1A1A1A]/15 overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#1A1A1A]/10">
                <span className="text-sm font-bold">{t(lightboxItem.label)}</span>
                <button
                  type="button"
                  onClick={() => setLightboxItem(null)}
                  aria-label={t({ en: 'Close portrait preview', ar: 'إغلاق معاينة الصورة' })}
                  className="w-9 h-9 rounded-lg border border-[#1A1A1A]/15 flex items-center justify-center hover:bg-[#1A1A1A] hover:text-[#F7F3EC] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-[#FFFFFF] p-4">
                <Image
                  asset={lightboxItem.asset}
                  priority
                  alt={t(lightboxItem.label)}
                  className={`w-full max-h-[65vh] rounded-xl ${lightboxItem.surfaceClass}`}
                />
              </div>
              <p className="px-5 py-4 text-xs sm:text-sm text-[#1A1A1A]/75 border-t border-[#1A1A1A]/10">
                {t(lightboxItem.caption)}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
