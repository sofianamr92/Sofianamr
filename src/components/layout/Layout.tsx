import React, { useEffect, useLayoutEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Navbar } from '../navigation/Navbar';
import { Footer } from './Footer';
import { CustomCursor } from '../animations/CustomCursor';
import { ScrollProgressBar } from '../animations/ScrollProgressBar';
import { MOTION_EASE } from '../animations/MotionPrimitives';
import { BRAND_IDENTITY } from '../../data/navigation';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useFinePointer } from '../../hooks/useFinePointer';
import { useSmoothScroll } from '../../hooks/useSmoothScroll';
import { useLanguage } from '../../context/LanguageContext';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const { scrollToTop } = useSmoothScroll(reducedMotion);
  const { lang } = useLanguage();
  const [showBackToTop, setShowBackToTop] = useState(false);

  useLayoutEffect(() => {
    scrollToTop(true);
  }, [location.pathname, scrollToTop]);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 480;
      setShowBackToTop((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F3EC] text-[#1A1A1A] relative overflow-x-clip">
      <div
        aria-hidden="true"
        className="film-grain-overlay fixed inset-0 pointer-events-none z-[1]"
      />
      <div
        aria-hidden="true"
        data-testid="ambient-orb-top"
        className="pointer-events-none fixed top-[-10%] start-[-5%] w-[360px] sm:w-[460px] h-[360px] sm:h-[460px] rounded-full bg-[#D98E2B] opacity-[0.06] blur-[150px] z-[0]"
      />
      <div
        aria-hidden="true"
        data-testid="ambient-orb-bottom"
        className="pointer-events-none fixed bottom-[8%] end-[-5%] w-[320px] sm:w-[420px] h-[320px] sm:h-[420px] rounded-full bg-[#D98E2B] opacity-[0.05] blur-[150px] z-[0]"
      />
      <ScrollProgressBar />
      <CustomCursor />
      <Navbar />
      <main className="flex-1 relative z-[2]">{children}</main>
      <Footer />

      <div
        data-testid="floating-action-dock"
        className="fixed bottom-4 end-4 z-40 flex flex-col items-center gap-2.5"
      >
        <AnimatePresence>
          {showBackToTop && (
            <motion.button
              type="button"
              aria-label={lang === 'ar' ? 'العودة للأعلى' : 'Back to top'}
              onClick={() => scrollToTop(false)}
              initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: 10, scale: 0.9 }}
              whileHover={reducedMotion || !finePointer ? undefined : { y: -2.5, scale: 1.04 }}
              whileTap={reducedMotion ? undefined : { scale: 0.93 }}
              transition={{ duration: 0.16, ease: MOTION_EASE }}
              className="w-10 h-10 rounded-full bg-[#1A1A1A] text-[#F7F3EC] border border-[#D98E2B]/40 shadow-lg flex items-center justify-center hover:bg-[#D98E2B] hover:text-[#1A1A1A] transition-colors"
            >
              <ArrowUp className="w-4 h-4" />
            </motion.button>
          )}
        </AnimatePresence>

        <motion.a
          href={BRAND_IDENTITY.contact.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={lang === 'ar' ? 'تواصل سريع عبر واتساب' : 'Quick WhatsApp Chat'}
          whileHover={reducedMotion || !finePointer ? undefined : { y: -2.5, scale: 1.06 }}
          whileTap={reducedMotion ? undefined : { scale: 0.94 }}
          transition={{ duration: 0.16, ease: MOTION_EASE }}
          className="btn-sheen w-10 h-10 rounded-full bg-[#D98E2B] text-[#1A1A1A] border border-[#1A1A1A]/15 shadow-lg flex items-center justify-center hover:bg-[#FFFFFF] transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
        </motion.a>
      </div>
    </div>
  );
};
