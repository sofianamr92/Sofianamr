import React, { useEffect, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, MessageCircle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BRAND_IDENTITY, NAV_ITEMS } from '../../data/navigation';
import { useLanguage } from '../../context/LanguageContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useFinePointer } from '../../hooks/useFinePointer';
import { MOTION_EASE, MOTION_SPRING } from '../animations/MotionPrimitives';
import { prefetchRoute } from '../../utils/routePrefetch';

const MotionLink = motion.create(Link);

export const Navbar: React.FC = () => {
  const { lang, toggleLang, t, isRtl } = useLanguage();
  const reducedMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isHomeTop = location.pathname === '/' && !scrolled;

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 40;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const middleLinks = NAV_ITEMS.filter((item) => item.id !== 'contact');

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 pt-2.5 sm:pt-3 pointer-events-none">
      <div
        className={`pointer-events-auto max-w-[1360px] mx-auto flex items-center justify-between gap-3 sm:gap-8 px-3.5 sm:px-6 py-2.5 sm:py-3 rounded-2xl lg:rounded-full border backdrop-blur-md transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isHomeTop
            ? 'bg-[#1A1A1A]/94 border-[#F7F3EC]/15 text-[#F7F3EC]'
            : 'bg-[#F7F3EC]/94 border-[#1A1A1A]/12 text-[#1A1A1A] shadow-sm'
        }`}
      >
        {/* Zone 1: Single-element Brand Wordmark */}
        <MotionLink
          to="/"
          whileHover={reducedMotion || !finePointer ? undefined : { opacity: 0.85 }}
          whileTap={reducedMotion ? undefined : { scale: 0.98 }}
          transition={{ duration: 0.14, ease: MOTION_EASE }}
          className="text-base sm:text-lg font-bold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D98E2B]"
        >
          {lang === 'ar' ? BRAND_IDENTITY.nameAr : 'SOFIAN AMR'}
        </MotionLink>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Main Navigation'}
          className="hidden lg:flex items-center lg:gap-4 xl:gap-6"
        >
          {middleLinks.map((item) => (
            <NavLink
              key={item.id}
              to={item.path}
              end={item.path === '/'}
              onMouseEnter={() => prefetchRoute(item.path)}
              onFocus={() => prefetchRoute(item.path)}
              className={({ isActive }) =>
                `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D98E2B] ${
                  isActive
                    ? 'text-[#D98E2B]'
                    : isHomeTop
                    ? 'text-[#F7F3EC]/85 hover:text-[#FFFFFF]'
                    : 'text-[#1A1A1A]/75 hover:text-[#1A1A1A]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={!isActive ? 'editorial-underline' : undefined}>{t(item.label)}</span>
                  {isActive && (
                    <motion.span
                      layoutId={reducedMotion ? undefined : 'nav-active-underline'}
                      transition={MOTION_SPRING}
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#D98E2B]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Language Switcher + Primary Contact CTA / Mobile Menu */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <motion.button
            type="button"
            onClick={toggleLang}
            whileHover={reducedMotion || !finePointer ? undefined : { y: -0.5 }}
            whileTap={reducedMotion ? undefined : { scale: 0.95 }}
            transition={{ duration: 0.14, ease: MOTION_EASE }}
            aria-label={lang === 'en' ? 'Switch to Arabic' : 'التبديل إلى الإنجليزية'}
            className={`min-h-[38px] sm:min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D98E2B] ${
              isHomeTop
                ? 'border-[#F7F3EC]/25 text-[#F7F3EC] hover:border-[#D98E2B] hover:text-[#D98E2B]'
                : 'border-[#1A1A1A]/20 text-[#1A1A1A] hover:border-[#1A1A1A]'
            }`}
          >
            {lang === 'en' ? 'AR / العربية' : 'EN / English'}
          </motion.button>

          <MotionLink
            to="/contact"
            onMouseEnter={() => prefetchRoute('/contact')}
            onFocus={() => prefetchRoute('/contact')}
            whileHover={reducedMotion || !finePointer ? undefined : { y: -1 }}
            whileTap={reducedMotion ? undefined : { scale: 0.96 }}
            transition={{ duration: 0.14, ease: MOTION_EASE }}
            className={`hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D98E2B] ${
              isHomeTop
                ? 'bg-[#D98E2B] text-[#1A1A1A] hover:bg-[#FFFFFF]'
                : 'bg-[#1A1A1A] text-[#F7F3EC] hover:bg-[#D98E2B] hover:text-[#1A1A1A]'
            }`}
          >
            {t({ en: 'Contact', ar: 'تواصل معي' })}
          </MotionLink>

          <motion.button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            whileTap={reducedMotion ? undefined : { scale: 0.92 }}
            transition={{ duration: 0.12 }}
            aria-expanded={mobileOpen}
            aria-label={
              mobileOpen
                ? lang === 'ar'
                  ? 'إغلاق القائمة'
                  : 'Close navigation menu'
                : lang === 'ar'
                ? 'فتح القائمة'
                : 'Open navigation menu'
            }
            className={`lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors duration-200 shrink-0 ${
              isHomeTop
                ? 'border-[#F7F3EC]/20 text-[#F7F3EC] hover:border-[#D98E2B]'
                : 'border-[#1A1A1A]/15 text-[#1A1A1A] hover:border-[#1A1A1A]'
            }`}
          >
            <motion.span
              key={mobileOpen ? 'close' : 'open'}
              initial={reducedMotion ? false : { rotate: -45, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              transition={{ duration: 0.18, ease: MOTION_EASE }}
              className="flex items-center justify-center"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </motion.span>
          </motion.button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: -10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8, scale: 0.985 }}
            transition={{ duration: 0.22, ease: MOTION_EASE }}
            className="pointer-events-auto lg:hidden mt-2 max-w-[1360px] mx-auto rounded-2xl border border-[#1A1A1A]/15 bg-[#F7F3EC] text-[#1A1A1A] p-4 shadow-xl"
          >
            <nav
              aria-label={lang === 'ar' ? 'قائمة الجوال' : 'Mobile Navigation'}
              className="flex flex-col gap-1"
            >
              {NAV_ITEMS.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={reducedMotion ? false : { opacity: 0, x: isRtl ? 10 : -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.18, delay: index * 0.025, ease: MOTION_EASE }}
                >
                  <NavLink
                    to={item.path}
                    end={item.path === '/'}
                    onMouseEnter={() => prefetchRoute(item.path)}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between min-h-[46px] py-2.5 px-3 rounded-xl text-[15px] font-medium transition-colors active:scale-[0.99] ${
                        isActive
                          ? 'bg-[#1A1A1A] text-[#D98E2B] font-semibold'
                          : 'text-[#1A1A1A] hover:bg-[#1A1A1A]/5'
                      }`
                    }
                  >
                    <span>{t(item.label)}</span>
                    <span className="text-xs opacity-70">{isRtl ? '←' : '→'}</span>
                  </NavLink>
                </motion.div>
              ))}
            </nav>

            <div className="mt-3 pt-3 border-t border-[#1A1A1A]/10 flex items-center gap-2">
              <a
                href={BRAND_IDENTITY.contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#D98E2B] text-[#1A1A1A] text-xs font-semibold active:scale-[0.98] transition-transform"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t({ en: 'WhatsApp', ar: 'واتساب' })}</span>
              </a>
              <a
                href={BRAND_IDENTITY.contact.phoneHref}
                dir="ltr"
                className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-xl border border-[#1A1A1A]/20 text-[#1A1A1A] text-xs font-semibold tabular-nums active:scale-[0.98] transition-transform"
              >
                {BRAND_IDENTITY.contact.phoneDisplay}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
