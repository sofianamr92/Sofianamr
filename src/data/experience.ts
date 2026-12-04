import type { BilingualText, ExperienceMilestone } from '../types/portfolio';

export const EXPERIENCE_TIMELINE: ExperienceMilestone[] = [
  {
    id: 'start-2020',
    phase: { en: 'Phase 01', ar: 'المرحلة الأولى' },
    period: { en: '2020', ar: '٢٠٢٠' },
    title: {
      en: 'Starting the Professional Journey',
      ar: 'بداية المسيرة المهنية',
    },
    summary: {
      en: 'Entered the creative and digital landscape with hands-on execution, laying the groundwork across visual communication and digital tools.',
      ar: 'انطلاقة عملية في المجال الرقمي والإبداعي، وبناء الأساس الأول عبر التنفيذ المباشر في التصميم والحلول الرقمية.',
    },
    highlights: [
      { en: 'Hands-on creative & digital foundations', ar: 'تأسيس عملي في التصميم والعمل الرقمي' },
      { en: 'Direct client problem solving', ar: 'العمل المباشر على احتياجات العملاء الواقعية' },
    ],
  },
  {
    id: 'capabilities-expansion',
    phase: { en: 'Phase 02', ar: 'المرحلة الثانية' },
    period: { en: '2021 — 2022', ar: '٢٠٢١ — ٢٠٢٢' },
    title: {
      en: 'Developing Creative & Technical Capabilities',
      ar: 'تطوير القدرات الإبداعية والتقنية',
    },
    summary: {
      en: 'Bridged software, websites, and systems engineering with graphic design, brand identity, photography, and video editing.',
      ar: 'دمج هندسة المواقع والأنظمة والتطبيقات مع التصميم الجرافيكي والهوية البصرية والتصوير والمونتاج.',
    },
    highlights: [
      { en: 'Software, web & mobile system thinking', ar: 'البرمجة وتطوير المواقع والأنظمة والتطبيقات' },
      { en: 'Media production & visual storytelling', ar: 'الإنتاج الإعلامي وصناعة المحتوى المرئي' },
    ],
  },
  {
    id: 'industry-expansion',
    phase: { en: 'Phase 03', ar: 'المرحلة الثالثة' },
    period: { en: '2022 — 2024', ar: '٢٠٢٢ — ٢٠٢٤' },
    title: {
      en: 'Expanding Across Diverse Industries',
      ar: 'التوسع في قطاعات أعمال متنوعة',
    },
    summary: {
      en: 'Worked across automotive businesses, restaurants, coffee brands, cosmetics brands, companies, content creators, and personal brands.',
      ar: 'العمل مع شركات السيارات، المطاعم، المقاهي وعلامات القهوة، مستحضرات التجميل، الشركات، وصناع المحتوى والعلامات الشخصية.',
    },
    highlights: [
      { en: 'Multi-sector operational adaptability', ar: 'مرونة تشغيلية عبر ٧ قطاعات مختلفة' },
      { en: 'Digital marketing & business development', ar: 'التسويق الرقمي وتطوير المحتوى والأعمال' },
    ],
  },
  {
    id: 'ventures-balance',
    phase: { en: 'Phase 04', ar: 'المرحلة الرابعة' },
    period: { en: 'Entrepreneurial Venture', ar: 'المسار الريادي' },
    title: {
      en: 'Building & Developing Balance',
      ar: 'بناء وتطوير مسيرة بالانس',
    },
    summary: {
      en: 'Built Balance as a core chapter of Sofian’s entrepreneurial journey—aligning creative direction, technical execution, and commercial clarity.',
      ar: 'تأسيس وتطوير بالانس كجزء أساسي من المسيرة الريادية لسفيان عمرو، لربط التوجيه الإبداعي بالتنفيذ التقني وبناء الأعمال.',
    },
    highlights: [
      { en: 'Founder-led execution model', ar: 'نموذج عمل يقوده المؤسس من الفكرة للتنفيذ' },
      { en: 'Integration of media, design & tech', ar: 'تكامل بين الإعلام والتصميم والتكنولوجيا' },
    ],
  },
  {
    id: 'regional-markets',
    phase: { en: 'Phase 05', ar: 'المرحلة الخامسة' },
    period: { en: 'Present · 6+ Years', ar: 'الحاضر · +٦ سنوات' },
    title: {
      en: 'Regional Markets & Institutional Work',
      ar: 'الانتشار الإقليمي والعمل المؤسسي',
    },
    summary: {
      en: 'Active across Egypt, Jordan, and the UAE, including a confirmed client relationship with the Egyptian Ministry of Health and Population.',
      ar: 'توسيع نطاق العمل بين مصر والأردن والإمارات، مع علاقة عمل مؤكدة مع وزارة الصحة والسكان المصرية.',
    },
    highlights: [
      { en: 'Markets: Egypt, Jordan & UAE', ar: 'الأسواق: مصر، الأردن، والإمارات' },
      { en: 'Confirmed Client: Egyptian Ministry of Health and Population', ar: 'عميل مؤكد: وزارة الصحة والسكان المصرية' },
    ],
  },
];

export const INDUSTRIES_SERVED: BilingualText[] = [
  { en: 'Automotive Businesses', ar: 'قطاع وشركات السيارات' },
  { en: 'Restaurants', ar: 'المطاعم' },
  { en: 'Coffee Shops & Coffee Brands', ar: 'المقاهي وعلامات القهوة' },
  { en: 'Cosmetics Brands', ar: 'علامات مستحضرات التجميل' },
  { en: 'Companies & Enterprises', ar: 'الشركات والمؤسسات' },
  { en: 'Content Creators', ar: 'صناع المحتوى' },
  { en: 'Individuals & Personal Brands', ar: 'الأفراد والعلامات الشخصية' },
];
