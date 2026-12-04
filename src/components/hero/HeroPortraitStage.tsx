import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Layers, MessageCircle } from 'lucide-react';
import { motion, useSpring, useTransform, type MotionValue } from 'motion/react';
import { PORTFOLIO_ASSETS } from '../../data/assets';
import { BRAND_IDENTITY } from '../../data/navigation';
import { useLanguage } from '../../context/LanguageContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useFinePointer } from '../../hooks/useFinePointer';
import { MOTION_EASE } from '../animations/MotionPrimitives';
import { Image } from '../media/Image';

interface HeroPortraitStageProps {
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
}

export const HeroPortraitStage: React.FC<HeroPortraitStageProps> = ({
  pointerX,
  pointerY,
}) => {
  const { lang, isRtl, t } = useLanguage();
  const reducedMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const disableParallax = reducedMotion || !finePointer;

  // Smooth spring physics driving both portrait and floating widgets in sync
  const smoothX = useSpring(pointerX, { stiffness: 130, damping: 20, mass: 0.7 });
  const smoothY = useSpring(pointerY, { stiffness: 130, damping: 20, mass: 0.7 });

  // Portrait card gentle 3D parallax
  const cardRotateY = useTransform(smoothX, [-0.5, 0.5], [-5.5, 5.5]);
  const cardRotateX = useTransform(smoothY, [-0.5, 0.5], [5, -5]);
  const cardMoveX = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const cardMoveY = useTransform(smoothY, [-0.5, 0.5], [-6, 6]);

  // Portrait inner cutout counter-parallax for 2.5D depth
  const imgMoveX = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);
  const imgMoveY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);

  // Floating widget layers at deeper parallax planes so they glide WITH the portrait
  const topWidgetX = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const topWidgetY = useTransform(smoothY, [-0.5, 0.5], [-12, 12]);

  const bottomWidgetX = useTransform(smoothX, [-0.5, 0.5], [18, -18]);
  const bottomWidgetY = useTransform(smoothY, [-0.5, 0.5], [-14, 14]);

  const badgeX = useTransform(smoothX, [-0.5, 0.5], [-20, 20]);
  const badgeY = useTransform(smoothY, [-0.5, 0.5], [14, -14]);

  return (
    <div
      data-testid="hero-portrait-stage"
      className="relative w-full max-w-[330px] sm:max-w-[400px] lg:max-w-[430px] xl:max-w-[450px] mx-auto px-5 sm:px-10 lg:px-9 py-2"
      style={{ perspective: 1100 }}
    >
      {/* Synchronized Portrait + Layered Widgets Wrapper */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.42, delay: 0.02, ease: MOTION_EASE }}
        style={
          disableParallax
            ? undefined
            : {
                rotateX: cardRotateX,
                rotateY: cardRotateY,
                x: cardMoveX,
                y: cardMoveY,
                transformStyle: 'preserve-3d',
              }
        }
        className="relative"
      >
        {/* Ambient breathing levitation loop so portrait card stays subtly alive */}
        <motion.div
          animate={
            reducedMotion
              ? undefined
              : {
                  y: [0, -8, 0],
                }
          }
          transition={{
            duration: 4.8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="relative aspect-[6/7] rounded-[22px] sm:rounded-[26px] overflow-hidden border border-[#F7F3EC]/20 bg-[#F7F3EC] shadow-[0_28px_70px_rgba(0,0,0,0.45)] flex flex-col justify-between"
        >
          {/* Warm Editorial Studio Backdrop */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#EDE6DA] via-[#F7F3EC] to-[#E6DCCB]"
          />

          {/* Top Editorial Year Stamp */}
          <div className="relative z-20 flex items-center justify-between px-4 sm:px-5 pt-3.5 sm:pt-4">
            <span dir="ltr" className="text-[11px] font-semibold text-[#8A8378] tabular-nums">
              2026
            </span>
            <span className="text-[10px] sm:text-[11px] font-medium text-[#8A8378]">
              {lang === 'ar' ? 'القاهرة · عمّان · دبي' : 'EGY · JOR · UAE'}
            </span>
          </div>

          {/* Foreground Portrait Cutout — Rises smoothly from bottom to top on reveal */}
          <div className="absolute inset-x-0 bottom-9 sm:bottom-11 top-4 sm:top-6 pointer-events-none select-none overflow-hidden">
            <Image
              data-testid="hero-portrait-img"
              asset={PORTFOLIO_ASSETS.responsive.heroCutout}
              priority
              alt={t({
                en: 'Sofian Amr — Entrepreneur and Founder studio portrait',
                ar: 'سفيان عمرو — صورة شخصية في الاستوديو',
              })}
              motionProps={{
                style: disableParallax
                  ? undefined
                  : {
                      x: imgMoveX,
                      y: imgMoveY,
                    },
                initial: reducedMotion ? false : { y: 95, opacity: 0, scale: 0.97 },
                animate: { y: 0, opacity: 1, scale: 1 },
                transition: { duration: 0.56, delay: 0.04, ease: MOTION_EASE },
              }}
              className="w-full h-full object-contain object-bottom scale-[1.42] origin-bottom will-change-transform mix-blend-multiply"
            />
          </div>

          {/* Crisp Architectural Caption Bar */}
          <div className="relative z-20 bg-[#1A1A1A]/95 border-t border-[#D98E2B]/35 px-4 sm:px-5 py-2.5 sm:py-3.5 flex items-center justify-between text-[11px] sm:text-xs text-[#F7F3EC]">
            <span className="font-semibold">{lang === 'ar' ? 'سفيان عمرو' : 'Sofian Amr'}</span>
            <span dir="ltr" className="text-[#D98E2B] font-semibold tabular-nums">
              2020 — 2026
            </span>
          </div>
        </motion.div>

        {/* WIDGET 1 (Top Outer Corner): Integrated Capabilities — Continuous subtle 2D float & tilt */}
        <motion.div
          data-testid="hero-widget-expertise"
          initial={reducedMotion ? false : { opacity: 0, x: isRtl ? 14 : -14, y: 8 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.34, delay: 0.1, ease: MOTION_EASE }}
          style={
            disableParallax
              ? undefined
              : {
                  x: topWidgetX,
                  y: topWidgetY,
                }
          }
          className="absolute top-11 sm:top-14 -start-4 sm:-start-9 z-30 max-w-[222px] sm:max-w-[248px]"
        >
          <motion.div
            animate={
              reducedMotion
                ? undefined
                : {
                    y: [0, -9, 2, -6, 0],
                    x: [0, 3, -2, 2, 0],
                    rotate: [0, 1.2, -0.8, 0.6, 0],
                  }
            }
            transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Link
              to="/expertise"
              className="group flex items-center gap-2 sm:gap-2.5 rounded-2xl bg-[#FFFFFF] border border-[#1A1A1A]/12 px-2.5 py-1.5 sm:px-3 sm:py-2 shadow-[0_14px_34px_rgba(0,0,0,0.28)] hover:border-[#D98E2B] transition-colors duration-200 active:scale-[0.98]"
            >
              <motion.span
                animate={reducedMotion ? undefined : { scale: [1, 1.06, 1] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#1A1A1A] text-[#D98E2B] flex items-center justify-center shrink-0 group-hover:bg-[#D98E2B] group-hover:text-[#1A1A1A] transition-colors"
              >
                <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </motion.span>
              <span className="min-w-0 text-start">
                <span className="block text-[10px] sm:text-xs font-bold text-[#1A1A1A] truncate">
                  {t({
                    en: '4-in-1 Execution',
                    ar: 'منظومة تنفيذ متكاملة',
                  })}
                </span>
                <span className="block text-[9px] sm:text-[10px] text-[#8A8378] truncate">
                  {t({
                    en: 'Code · Brand · Media · Growth',
                    ar: 'برمجة · هوية · إنتاج · تسويق',
                  })}
                </span>
              </span>
            </Link>
          </motion.div>
        </motion.div>

        {/* SCULPTURAL FLOATING EMBLEM (Lower Outer Side): Authentic 6+ Years Experience Tile */}
        <motion.div
          data-testid="hero-widget-years"
          initial={reducedMotion ? false : { opacity: 0, scale: 0.8, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.14, ease: MOTION_EASE }}
          style={
            disableParallax
              ? undefined
              : {
                  x: badgeX,
                  y: badgeY,
                }
          }
          className="absolute bottom-24 sm:bottom-28 -start-4 sm:-start-7 z-30 pointer-events-none select-none"
          aria-hidden="true"
        >
          <motion.div
            animate={
              reducedMotion
                ? undefined
                : {
                    y: [0, 8, -4, 6, 0],
                    x: [0, -2, 3, -1, 0],
                    rotate: [0, -4, 3, -2, 0],
                    scale: [1, 1.04, 0.98, 1.03, 1],
                  }
            }
            transition={{ duration: 3.8, delay: 0.25, repeat: Infinity, ease: 'easeInOut' }}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-[#D98E2B] border border-[#1A1A1A]/15 shadow-[0_12px_28px_rgba(217,142,43,0.35)] flex flex-col items-center justify-center text-[#1A1A1A]"
          >
            <span dir="ltr" className="text-xs sm:text-base font-bold leading-none tabular-nums">
              6+
            </span>
            <span dir="ltr" className="text-[8px] sm:text-[9px] font-semibold tracking-tight opacity-85 mt-0.5">
              2020
            </span>
          </motion.div>
        </motion.div>

        {/* WIDGET 2 (Bottom Inner Corner): Direct Client Consultation / WhatsApp Action */}
        <motion.div
          data-testid="hero-widget-contact"
          initial={reducedMotion ? false : { opacity: 0, x: isRtl ? -14 : 14, y: 12 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.34, delay: 0.12, ease: MOTION_EASE }}
          style={
            disableParallax
              ? undefined
              : {
                  x: bottomWidgetX,
                  y: bottomWidgetY,
                }
          }
          className="absolute bottom-14 sm:bottom-16 -end-4 sm:-end-8 z-30 max-w-[248px] sm:max-w-[268px]"
        >
          <motion.div
            animate={
              reducedMotion
                ? undefined
                : {
                    y: [0, 9, -2, 7, 0],
                    x: [0, -3, 2, -2, 0],
                    rotate: [0, -1, 0.9, -0.5, 0],
                  }
            }
            transition={{ duration: 4.8, delay: 0.45, repeat: Infinity, ease: 'easeInOut' }}
          >
            <a
              href={BRAND_IDENTITY.contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2 sm:gap-2.5 rounded-2xl bg-[#1A1A1A] border border-[#D98E2B]/55 px-2.5 py-1.5 sm:px-3 sm:py-2 shadow-[0_18px_38px_rgba(0,0,0,0.45)] hover:border-[#FFFFFF] transition-colors duration-200 active:scale-[0.98]"
            >
              <motion.span
                animate={reducedMotion ? undefined : { scale: [1, 1.07, 1] }}
                transition={{ duration: 2.6, delay: 0.4, repeat: Infinity, ease: 'easeInOut' }}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#D98E2B] text-[#1A1A1A] flex items-center justify-center shrink-0 group-hover:bg-[#FFFFFF] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </motion.span>
              <span className="min-w-0 text-start">
                <span className="block text-[10px] sm:text-xs font-bold text-[#FFFFFF] truncate">
                  {t({
                    en: 'Start Your Project',
                    ar: 'ابدأ مشروعك مباشرة',
                  })}
                </span>
                <span className="block text-[9px] sm:text-[10px] text-[#F7F3EC]/70 truncate">
                  {t({
                    en: 'Egypt · Jordan · UAE · WhatsApp',
                    ar: 'مصر · الأردن · الإمارات · واتساب',
                  })}
                </span>
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#D98E2B] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};
