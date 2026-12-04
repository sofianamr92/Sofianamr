import type {
  ChannelDirection,
  ContactFormPayload,
  ContactValidationResult,
  Language,
  ProjectRecord,
  WorkCategory,
} from '../types/portfolio';

export const INQUIRY_CONSTRAINTS = {
  idMaxLength: 128,
  nameMin: 2,
  nameMax: 100,
  emailMin: 5,
  emailMax: 160,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  subjectMin: 3,
  subjectMax: 160,
  messageMin: 10,
  messageMax: 2000,
} as const;

export function filterProjectsByCategory(
  projects: ProjectRecord[],
  category: WorkCategory
): ProjectRecord[] {
  if (category === 'All') {
    return projects;
  }
  return projects.filter((project) => project.categories.includes(category));
}

export function validateContactForm(payload: ContactFormPayload): ContactValidationResult {
  const errors: ContactValidationResult['errors'] = {};
  const name = payload.name.trim();
  const email = payload.email.trim();
  const subject = payload.subject.trim();
  const message = payload.message.trim();

  if (name.length < INQUIRY_CONSTRAINTS.nameMin || name.length > INQUIRY_CONSTRAINTS.nameMax) {
    errors.name = {
      en: 'Please enter your name (2–100 characters).',
      ar: 'يرجى إدخال الاسم (من ٢ إلى ١٠٠ حرف).',
    };
  }

  if (
    email.length < INQUIRY_CONSTRAINTS.emailMin ||
    email.length > INQUIRY_CONSTRAINTS.emailMax ||
    !INQUIRY_CONSTRAINTS.emailPattern.test(email)
  ) {
    errors.email = {
      en: 'Please enter a valid email address.',
      ar: 'يرجى إدخال بريد إلكتروني صحيح.',
    };
  }

  if (
    subject.length < INQUIRY_CONSTRAINTS.subjectMin ||
    subject.length > INQUIRY_CONSTRAINTS.subjectMax
  ) {
    errors.subject = {
      en: 'Please enter a subject (3–160 characters).',
      ar: 'يرجى إدخال موضوع الرسالة (من ٣ إلى ١٦٠ حرفاً).',
    };
  }

  if (
    message.length < INQUIRY_CONSTRAINTS.messageMin ||
    message.length > INQUIRY_CONSTRAINTS.messageMax
  ) {
    errors.message = {
      en: 'Please write a clear message (10–2000 characters).',
      ar: 'يرجى كتابة رسالة واضحة (من ١٠ إلى ٢٠٠٠ حرف).',
    };
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface PlannerInquiryInput {
  selectedServiceTitles: string[];
  timelineLabel?: string;
  name: string;
  email: string;
  details: string;
  lang: Language;
}

export function buildPlannerInquiryPayload({
  selectedServiceTitles,
  timelineLabel = '',
  name,
  email,
  details,
  lang,
}: PlannerInquiryInput): {
  payload: ContactFormPayload;
  validation: ContactValidationResult;
} {
  const cleanServices = selectedServiceTitles
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const cleanTimeline = timelineLabel.trim();

  const prefix = lang === 'ar' ? 'نطاق المشروع: ' : 'Project Scope: ';
  const fallbackSubject =
    lang === 'ar' ? 'استفسار عن تخطيط مشروع جديد' : 'New Project Scope Inquiry';

  const rawSubject =
    cleanServices.length > 0 ? `${prefix}${cleanServices.join(' · ')}` : fallbackSubject;
  const subject = rawSubject.slice(0, INQUIRY_CONSTRAINTS.subjectMax).trim();

  const rawDetails = details.trim();
  const validation = validateContactForm({
    name,
    email,
    subject,
    message: rawDetails,
  });

  const metaLines: string[] = [];
  if (cleanServices.length > 0) {
    metaLines.push(`${lang === 'ar' ? 'الخدمات المختارة' : 'Selected Services'}: ${cleanServices.join(', ')}`);
  }
  if (cleanTimeline.length > 0) {
    metaLines.push(`${lang === 'ar' ? 'الجدول الزمني المستهدف' : 'Target Timeline'}: ${cleanTimeline}`);
  }
  const scopeHeader = metaLines.length > 0 ? `${metaLines.join('\n')}\n\n` : '';

  const message = `${scopeHeader}${rawDetails}`.slice(0, INQUIRY_CONSTRAINTS.messageMax).trim();

  return {
    payload: {
      name: name.trim().slice(0, INQUIRY_CONSTRAINTS.nameMax),
      email: email.trim().slice(0, INQUIRY_CONSTRAINTS.emailMax),
      subject,
      message,
    },
    validation,
  };
}

export function buildPlannerWhatsAppHref(
  baseHref: string,
  selectedServiceTitles: string[],
  details: string,
  lang: Language,
  timelineLabel = ''
): string {
  const cleanServices = selectedServiceTitles
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const cleanDetails = details.trim();
  const cleanTimeline = timelineLabel.trim();

  if (cleanServices.length === 0 && cleanDetails.length === 0 && cleanTimeline.length === 0) {
    return baseHref;
  }

  const lines: string[] = [];
  if (lang === 'ar') {
    lines.push('مرحباً أ. سفيان، أرغب في بدء مشروع جديد.');
    if (cleanServices.length > 0) {
      lines.push(`الخدمات المطلوبة: ${cleanServices.join('، ')}`);
    }
    if (cleanTimeline.length > 0) {
      lines.push(`الجدول الزمني: ${cleanTimeline}`);
    }
    if (cleanDetails.length > 0) {
      lines.push(`التفاصيل: ${cleanDetails.slice(0, 400)}`);
    }
  } else {
    lines.push('Hello Sofian, I would like to discuss a new project.');
    if (cleanServices.length > 0) {
      lines.push(`Requested Scope: ${cleanServices.join(', ')}`);
    }
    if (cleanTimeline.length > 0) {
      lines.push(`Target Timeline: ${cleanTimeline}`);
    }
    if (cleanDetails.length > 0) {
      lines.push(`Details: ${cleanDetails.slice(0, 400)}`);
    }
  }

  const separator = baseHref.includes('?') ? '&' : '?';
  return `${baseHref}${separator}text=${encodeURIComponent(lines.join('\n'))}`;
}

export function mapProjectCategoriesToPlannerIds(categories: WorkCategory[]): string[] {
  const mapped = new Set<string>();
  for (const cat of categories) {
    switch (cat) {
      case 'Technology':
        mapped.add('technology');
        break;
      case 'Branding':
      case 'Graphic Design':
        mapped.add('design');
        break;
      case 'Media Production':
      case 'Video Editing':
        mapped.add('media');
        break;
      case 'Marketing':
        mapped.add('marketing');
        break;
      default:
        break;
    }
  }
  return Array.from(mapped);
}

export function getProjectTrackTabs(
  project: ProjectRecord
): { category: WorkCategory; indexLabel: string }[] {
  const unique = Array.from(new Set(project.categories));
  return unique.map((category, idx) => ({
    category,
    indexLabel: String(idx + 1).padStart(2, '0'),
  }));
}

export interface QuickFooterInquiryInput {
  name: string;
  email: string;
  phone?: string;
  message: string;
  lang: Language;
}

export function buildQuickFooterInquiryPayload({
  name,
  email,
  phone = '',
  message,
  lang,
}: QuickFooterInquiryInput): {
  payload: ContactFormPayload;
  validation: ContactValidationResult;
} {
  const subject = lang === 'ar' ? 'رسالة سريعة من التذييل' : 'Quick Footer Inquiry';
  const cleanMessage = message.trim();
  const cleanPhone = phone.trim();

  const validation = validateContactForm({
    name,
    email,
    subject,
    message: cleanMessage,
  });

  const phonePrefix =
    cleanPhone.length > 0
      ? `${lang === 'ar' ? 'الهاتف' : 'Phone'}: ${cleanPhone.slice(0, 40)}\n\n`
      : '';

  return {
    payload: {
      name: name.trim().slice(0, INQUIRY_CONSTRAINTS.nameMax),
      email: email.trim().slice(0, INQUIRY_CONSTRAINTS.emailMax),
      subject,
      message: `${phonePrefix}${cleanMessage}`.slice(0, INQUIRY_CONSTRAINTS.messageMax).trim(),
    },
    validation,
  };
}

export function sanitizeInquiryId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, INQUIRY_CONSTRAINTS.idMaxLength);
  return cleaned.length >= 4 ? cleaned : `inq_${Date.now()}`;
}

export type AvatarPoseKey = 'left' | 'q3-left' | 'front' | 'q3-right' | 'right';

export function resolveAvatarPoseKey(direction: ChannelDirection, continuousNx?: number): AvatarPoseKey {
  if (typeof continuousNx === 'number' && !Number.isNaN(continuousNx)) {
    if (continuousNx <= -0.52) return 'left';
    if (continuousNx <= -0.18) return 'q3-left';
    if (continuousNx >= 0.52) return 'right';
    if (continuousNx >= 0.18) return 'q3-right';
    return 'front';
  }

  switch (direction) {
    case 'left':
      return 'left';
    case 'top-left':
    case 'bottom-left':
      return 'q3-left';
    case 'right':
      return 'right';
    case 'top-right':
    case 'bottom-right':
      return 'q3-right';
    case 'top':
    case 'bottom':
    case 'center':
    default:
      return 'front';
  }
}

export function resolvePointerDirection(dx: number, dy: number, deadzone = 0.18): ChannelDirection {
  const magnitude = Math.hypot(dx, dy);
  if (magnitude < deadzone) {
    return 'center';
  }
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  // Angle in screen space: 0 = right, 90 = bottom, -90 = top, ±180 = left
  if (angleDeg >= -22.5 && angleDeg < 22.5) return 'right';
  if (angleDeg >= 22.5 && angleDeg < 67.5) return 'bottom-right';
  if (angleDeg >= 67.5 && angleDeg < 112.5) return 'bottom';
  if (angleDeg >= 112.5 && angleDeg < 157.5) return 'bottom-left';
  if (angleDeg >= -67.5 && angleDeg < -22.5) return 'top-right';
  if (angleDeg >= -112.5 && angleDeg < -67.5) return 'top';
  if (angleDeg >= -157.5 && angleDeg < -112.5) return 'top-left';
  return 'left';
}

export interface RouteTransitionMeta {
  title: { en: string; ar: string };
  subtitle: { en: string; ar: string };
}

export function getRouteTransitionMeta(pathname: string): RouteTransitionMeta {
  switch (pathname) {
    case '/about':
      return {
        title: { en: 'ABOUT SOFIAN AMR', ar: 'عن سفيان عمرو' },
        subtitle: { en: 'Preparing biography & studio portraits...', ar: 'جاري تجهيز السيرة والمعرض...' },
      };
    case '/experience':
      return {
        title: { en: 'EXPERIENCE TIMELINE', ar: 'المسيرة والخبرة' },
        subtitle: { en: 'Loading regional milestones...', ar: 'جاري تحميل محطات الخبرة...' },
      };
    case '/work':
      return {
        title: { en: 'WORK SHOWCASE', ar: 'معرض الأعمال' },
        subtitle: { en: 'Preparing curated project archive...', ar: 'جاري تجهيز أرشيف المشاريع...' },
      };
    case '/expertise':
      return {
        title: { en: 'CAPABILITIES & PILLARS', ar: 'القدرات والتخصصات' },
        subtitle: { en: 'Initializing interactive pillars...', ar: 'جاري تهيئة مجالات الخبرة...' },
      };
    case '/channels':
      return {
        title: { en: '3D CHANNEL HUB', ar: 'مركز القنوات ثلاثي الأبعاد' },
        subtitle: { en: 'Calibrating 5-angle 3D portrait...', ar: 'جاري ضبط البورتريه ثلاثي الأبعاد...' },
      };
    case '/contact':
      return {
        title: { en: 'DIRECT CONTACT', ar: 'التواصل المباشر' },
        subtitle: { en: 'Opening direct channels & form...', ar: 'جاري فتح قنوات التواصل...' },
      };
    case '/':
    default:
      return {
        title: { en: 'SOFIAN AMR', ar: 'سفيان عمرو' },
        subtitle: { en: 'Loading portfolio experience...', ar: 'جاري تحضير التجربة...' },
      };
  }
}
