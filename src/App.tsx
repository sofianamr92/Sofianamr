import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig, motion } from 'motion/react';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/layout/Layout';
import { MOTION_EASE } from './components/animations/MotionPrimitives';
import { ExperiencePreloader } from './components/animations/ExperiencePreloader';
import { RouteTransitionCurtain } from './components/animations/RouteTransitionCurtain';
import { useReducedMotion } from './hooks/useReducedMotion';
import { HomePage } from './pages/Home/HomePage';
import {
  loadAboutPage,
  loadChannelsPage,
  loadContactPage,
  loadExperiencePage,
  loadExpertisePage,
  loadWorkPage,
  prefetchAllRoutesIdle,
} from './utils/routePrefetch';

const AboutPage = lazy(loadAboutPage);
const ExperiencePage = lazy(loadExperiencePage);
const WorkPage = lazy(loadWorkPage);
const ExpertisePage = lazy(loadExpertisePage);
const ChannelsPage = lazy(loadChannelsPage);
const ContactPage = lazy(loadContactPage);

function RouteFallback() {
  return <div className="min-h-[85vh] bg-[#F7F3EC]" aria-hidden="true" />;
}

function AnimatedRoutes() {
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    return prefetchAllRoutesIdle();
  }, []);

  return (
    <Suspense fallback={<RouteFallback />}>
      <motion.div
        key={location.pathname}
        initial={reducedMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: MOTION_EASE }}
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/experience" element={<ExperiencePage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/expertise" element={<ExpertisePage />} />
          <Route path="/channels" element={<ChannelsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </Suspense>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <LanguageProvider>
          <ToastProvider>
            <ExperiencePreloader />
            <BrowserRouter>
              <RouteTransitionCurtain />
              <Layout>
                <AnimatedRoutes />
              </Layout>
            </BrowserRouter>
          </ToastProvider>
        </LanguageProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
