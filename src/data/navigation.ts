import type { NavItem } from '../types/portfolio';

export const BRAND_IDENTITY = {
  nameEn: 'Sofian Amr',
  nameAr: 'سفيان عمرو',
  positioning: {
    en: 'Entrepreneur · Founder · Business Builder',
    ar: 'رائد أعمال · مؤسس · باني أعمال',
  },
  slogan: {
    ar: 'كلام حقيقي، من غير تنظير.',
    en: 'Real Talk. Without Theory.',
  },
  marqueeTag: {
    ar: 'التسويق الحلال',
    en: 'التسويق الحلال · Ethical Marketing',
  },
  experienceBadge: {
    en: '6+ Years of Experience',
    ar: 'أكثر من ٦ سنوات خبرة',
  },
  startedYear: '2020',
  markets: {
    en: ['Egypt', 'Jordan', 'UAE'],
    ar: ['مصر', 'الأردن', 'الإمارات'],
  },
  confirmedClient: {
    en: 'Egyptian Ministry of Health and Population',
    ar: 'وزارة الصحة والسكان المصرية',
  },
  contact: {
    phoneDisplay: '01063905770',
    phoneHref: 'tel:+201063905770',
    whatsappHref: 'https://wa.me/201063905770',
  },
} as const;

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', path: '/', label: { en: 'Home', ar: 'الرئيسية' } },
  { id: 'about', path: '/about', label: { en: 'About', ar: 'عن سفيان' } },
  { id: 'experience', path: '/experience', label: { en: 'Experience', ar: 'الخبرة' } },
  { id: 'work', path: '/work', label: { en: 'Work', ar: 'الأعمال' } },
  { id: 'expertise', path: '/expertise', label: { en: 'Expertise', ar: 'الخبرات' } },
  { id: 'channels', path: '/channels', label: { en: 'Channels', ar: 'القنوات' } },
  { id: 'contact', path: '/contact', label: { en: 'Contact', ar: 'تواصل' } },
];
