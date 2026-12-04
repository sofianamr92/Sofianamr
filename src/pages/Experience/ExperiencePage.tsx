import React from 'react';
import { ArrowLeft, ArrowRight, Globe2, Landmark } from 'lucide-react';
import { BRAND_IDENTITY } from '../../data/navigation';
import { EXPERIENCE_TIMELINE, INDUSTRIES_SERVED } from '../../data/experience';
import { useLanguage } from '../../context/LanguageContext';
import { TextReveal, WriteText } from '../../components/animations/TextReveal';
import { HairlineRule, RevealBlock, StaggerGrid, StaggerItem } from '../../components/animations/MotionPrimitives';
import { ScrollTimeline } from '../../components/timeline/ScrollTimeline';
import { MagneticButton } from '../../components/buttons/MagneticButton';

export const ExperiencePage: React.FC = () => {
  const { lang, isRtl, t } = useLanguage();
  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="bg-[#F7F3EC] text-[#1A1A1A] pt-28 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-6 overflow-x-clip">
      <div className="max-w-[1360px] mx-auto space-y-12 sm:space-y-20">
        {/* Header */}
        <header className="max-w-3xl space-y-3 sm:space-y-4">
          <div className="text-xs font-semibold text-[#D98E2B]">
            {t({ en: 'Experience & Ventures', ar: 'الخبرة والمسيرة الريادية' })} · {t(BRAND_IDENTITY.experienceBadge)}
          </div>
          <TextReveal immediate>
            <h1 className="text-[2rem] sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.24] sm:leading-[1.14] editorial-balance">
              {t({
                en: 'A progression built from execution since 2020.',
                ar: 'مسار مهني وريادي مبني على التنفيذ منذ عام ٢٠٢٠.',
              })}
            </h1>
          </TextReveal>
          <WriteText
            as="p"
            immediate
            delay={0.18}
            text={t({
              en: 'Scroll down to trace six+ years of building technical systems, shaping visual identities, producing media, and expanding across Egypt, Jordan, and the UAE.',
              ar: 'مرر للأسفل لاستعراض أكثر من ست سنوات في تطوير الأنظمة، تصميم الهويات البصرية، الإنتاج الإعلامي، والتوسع بين مصر والأردن والإمارات.',
            })}
            className="text-[15px] sm:text-lg text-[#1A1A1A]/75 leading-relaxed"
          />
        </header>

        {/* Scroll-Driven Progressive Vertical Timeline */}
        <section className="space-y-6 sm:space-y-8">
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between">
              <WriteText
                as="h2"
                text={t({ en: 'Professional Timeline (2020 — Present)', ar: 'الخط الزمني المهني (٢٠٢٠ — الحاضر)' })}
                className="text-lg sm:text-xl font-bold"
              />
              <span className="text-xs text-[#8A8378] tabular-nums">
                {EXPERIENCE_TIMELINE.length} {lang === 'ar' ? 'مراحل' : 'Milestones'}
              </span>
            </div>
            <HairlineRule />
          </div>

          <ScrollTimeline milestones={EXPERIENCE_TIMELINE} theme="light" />
        </section>

        {/* Entrepreneurial Ventures — Balance */}
        <RevealBlock>
          <section className="rounded-2xl bg-[#1A1A1A] text-[#F7F3EC] p-6 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-center">
            <div className="lg:col-span-5 space-y-2.5 sm:space-y-3">
              <div className="text-xs font-semibold text-[#D98E2B]">
                {t({ en: 'Entrepreneurial Venture', ar: 'المسار الريادي' })}
              </div>
              <WriteText
                as="h2"
                text={lang === 'ar' ? 'بالانس — Balance' : 'Balance'}
                className="text-2xl sm:text-5xl font-bold tracking-tight"
              />
            </div>
            <div className="lg:col-span-7 space-y-4 sm:space-y-5">
              <WriteText
                as="p"
                delay={0.08}
                text={t({
                  en: 'Balance stands as a central pillar of Sofian Amr’s entrepreneurial journey—reflecting years of combining creative direction, media production, technology, and brand development into practical real-world execution.',
                  ar: 'يمثل مشروع بالانس جزءاً أساسياً ومؤثراً في المسيرة الريادية لسفيان عمرو، حيث يجسد سنوات من الجمع بين التوجيه الإبداعي والإنتاج الإعلامي والتقنية وتطوير العلامات التجارية على أرض الواقع.',
                })}
                className="text-[15px] sm:text-lg text-[#F7F3EC]/85 leading-relaxed"
              />
              <WriteText
                as="p"
                delay={0.16}
                text={t({
                  en: 'Presented here strictly as part of Sofian’s personal founder story, without fabricated growth claims, revenue numbers, or team size exaggerations.',
                  ar: 'يُعرض هنا كمحطة جوهرية في رحلة المؤسس الشخصية، دون أي ادعاءات رقمية أو إحصائيات غير موثقة.',
                })}
                className="text-xs sm:text-sm text-[#8A8378] leading-relaxed"
              />
              <div className="pt-1 sm:pt-2">
                <MagneticButton to="/work" variant="gold">
                  <span>{t({ en: 'See Related Archive', ar: 'عرض الأرشيف المرتبط' })}</span>
                  <DirArrow className="w-4 h-4" />
                </MagneticButton>
              </div>
            </div>
          </section>
        </RevealBlock>

        {/* Industries Served + Regional Markets + Confirmed Client */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          <RevealBlock className="lg:col-span-7 rounded-2xl border border-[#1A1A1A]/12 bg-[#FFFFFF] p-6 sm:p-8 space-y-5 sm:space-y-6">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              {t({ en: 'Industries & Audiences Served', ar: 'القطاعات والفئات المخدومة' })}
            </h2>
            <StaggerGrid className="divide-y divide-[#1A1A1A]/10" stagger={0.04}>
              {INDUSTRIES_SERVED.map((ind, idx) => (
                <StaggerItem key={ind.en}>
                  <div className="py-3 sm:py-3.5 px-2 -mx-2 rounded-md flex items-center justify-between text-sm transition-colors [@media(hover:hover)]:hover:bg-[#F7F3EC]/65">
                    <span className="font-medium text-[#1A1A1A]">{t(ind)}</span>
                    <span className="text-xs text-[#8A8378] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </RevealBlock>

          <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
            <RevealBlock delay={0.05} className="rounded-2xl border border-[#1A1A1A]/12 bg-[#FFFFFF] p-6 sm:p-8 space-y-3 sm:space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D98E2B]">
                <Globe2 className="w-4 h-4" />
                <span>{t({ en: 'Regional Markets', ar: 'الأسواق الإقليمية' })}</span>
              </div>
              <WriteText
                as="h3"
                text={t({ en: 'Egypt · Jordan · UAE', ar: 'مصر · الأردن · الإمارات' })}
                className="text-xl sm:text-2xl font-bold"
              />
              <WriteText
                as="p"
                delay={0.08}
                text={t({
                  en: 'Cross-border creative, technical, and marketing collaborations tailored to regional market expectations.',
                  ar: 'تعاونات إبداعية وتقنية وتسويقية عابرة للحدود مصممة لمتطلبات الأسواق العربية.',
                })}
                className="text-sm text-[#1A1A1A]/75 leading-relaxed"
              />
            </RevealBlock>

            <RevealBlock delay={0.1} className="rounded-2xl border border-[#1A1A1A]/15 bg-[#1A1A1A] text-[#F7F3EC] p-6 sm:p-8 space-y-3 sm:space-y-4 flex-1">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D98E2B]">
                <Landmark className="w-4 h-4" />
                <span>{t({ en: 'Confirmed Institutional Client', ar: 'أبرز عميل مؤكد' })}</span>
              </div>
              <WriteText
                as="h3"
                text={t(BRAND_IDENTITY.confirmedClient)}
                className="text-xl sm:text-2xl font-bold"
              />
              <WriteText
                as="p"
                delay={0.08}
                text={t({
                  en: 'Verified client relationship. Presented cleanly without inventing project details, campaign claims, or metrics.',
                  ar: 'علاقة عمل رسمية ومؤكدة. تُذكر بدقة وموضوعية دون اختلاق تفاصيل إضافية.',
                })}
                className="text-xs sm:text-sm text-[#8A8378] leading-relaxed"
              />
            </RevealBlock>
          </div>
        </section>
      </div>
    </div>
  );
};
