export const loadAboutPage = () =>
  import('../pages/About/AboutPage').then((m) => ({ default: m.AboutPage }));

export const loadExperiencePage = () =>
  import('../pages/Experience/ExperiencePage').then((m) => ({ default: m.ExperiencePage }));

export const loadWorkPage = () =>
  import('../pages/Work/WorkPage').then((m) => ({ default: m.WorkPage }));

export const loadExpertisePage = () =>
  import('../pages/Expertise/ExpertisePage').then((m) => ({ default: m.ExpertisePage }));

export const loadChannelsPage = () =>
  import('../pages/Channels/ChannelsPage').then((m) => ({ default: m.ChannelsPage }));

export const loadContactPage = () =>
  import('../pages/Contact/ContactPage').then((m) => ({ default: m.ContactPage }));

const prefetchedPaths = new Set<string>();

export function prefetchRoute(path: string): void {
  if (prefetchedPaths.has(path)) return;
  prefetchedPaths.add(path);

  switch (path) {
    case '/about':
      void loadAboutPage();
      break;
    case '/experience':
      void loadExperiencePage();
      break;
    case '/work':
      void loadWorkPage();
      break;
    case '/expertise':
      void loadExpertisePage();
      break;
    case '/channels':
      void loadChannelsPage();
      break;
    case '/contact':
      void loadContactPage();
      break;
    default:
      break;
  }
}

export function prefetchAllRoutesIdle(): () => void {
  if (typeof window === 'undefined') return () => {};

  const warm = () => {
    prefetchRoute('/about');
    prefetchRoute('/work');
    prefetchRoute('/experience');
    prefetchRoute('/channels');
  };

  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(warm, { timeout: 2000 });
    return () => window.cancelIdleCallback(id);
  }

  const timer = globalThis.setTimeout(warm, 900);
  return () => globalThis.clearTimeout(timer);
}
