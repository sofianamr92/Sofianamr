import type { BilingualText, ExpertiseGroup } from '../types/portfolio';

export const EXPERTISE_GROUPS: ExpertiseGroup[] = [
  {
    id: 'technology',
    indexLabel: '01',
    title: {
      en: 'Technology & Development',
      ar: 'التكنولوجيا والبرمجة',
    },
    valueProposition: {
      en: 'Building reliable digital infrastructure—from responsive web platforms and internal business systems to mobile applications tailored around real operational workflows.',
      ar: 'بناء بنية رقمية موثوقة، من المواقع الإلكترونية والأنظمة الإدارية إلى تطبيقات الهواتف المصممة لخدمة التشغيل الفعلي للأعمال.',
    },
    capabilities: [
      { en: 'Website Development', ar: 'تطوير المواقع الإلكترونية' },
      { en: 'Systems Development', ar: 'تطوير الأنظمة والمنصات' },
      { en: 'Application Development', ar: 'تطوير تطبيقات الهواتف' },
      { en: 'Digital Solutions', ar: 'الحلول الرقمية المتكاملة' },
    ],
    relatedProjectIds: ['b2b-medical-kafr-el-sheikh'],
    visualTheme: 'tech',
  },
  {
    id: 'design',
    indexLabel: '02',
    title: {
      en: 'Design & Visual Identity',
      ar: 'التصميم والهوية البصرية',
    },
    valueProposition: {
      en: 'Shaping clear, distinctive visual systems that make brands immediately recognizable and commercially credible across physical and digital touchpoints.',
      ar: 'صياغة أنظمة بصرية واضحة ومميزة تمنح العلامات التجارية حضوراً قوياً وموثوقاً عبر كافة نقاط التواصل الرقمية والمطبوعة.',
    },
    capabilities: [
      { en: 'Graphic Design', ar: 'التصميم الجرافيكي' },
      { en: 'Brand Identity', ar: 'تصميم الهوية البصرية' },
      { en: 'Creative Direction', ar: 'التوجيه الإبداعي' },
      { en: 'Visual Communication', ar: 'التواصل البصري' },
    ],
    relatedProjectIds: ['bonjour-roastery', 'b2b-medical-kafr-el-sheikh', 'balance-studios'],
    visualTheme: 'design',
  },
  {
    id: 'media',
    indexLabel: '03',
    title: {
      en: 'Media Production & Editing',
      ar: 'الإنتاج الإعلامي والمونتاج',
    },
    valueProposition: {
      en: 'Translating brand stories into sharp photography, dynamic video production, and retention-focused short-form editing built for modern attention spans.',
      ar: 'تحويل قصة العلامة التجارية إلى تصوير احترافي وإنتاج مرئي ومونتاج سريع الإيقاع يناسب منصات المشاهدة الحديثة.',
    },
    capabilities: [
      { en: 'Photography', ar: 'التصوير الفوتوغرافي' },
      { en: 'Video Production', ar: 'إنتاج الفيديو' },
      { en: 'Video Editing', ar: 'المونتاج الاحترافي' },
      { en: 'Reels & Short-Form Content', ar: 'الريلز والمحتوى القصير' },
    ],
    relatedProjectIds: ['balance-studios', 'car-one-motors', 'bonjour-roastery'],
    visualTheme: 'media',
  },
  {
    id: 'marketing',
    indexLabel: '04',
    title: {
      en: 'Digital Marketing & Business Development',
      ar: 'التسويق الرقمي وتطوير الأعمال',
    },
    valueProposition: {
      en: 'Connecting creative execution directly to market positioning, audience trust, and sustainable commercial communication across Egypt, Jordan, and the UAE.',
      ar: 'ربط التنفيذ الإبداعي بتموضع السوق وثقة الجمهور والتواصل التجاري المستدام عبر أسواق مصر والأردن والإمارات.',
    },
    capabilities: [
      { en: 'Digital Content', ar: 'المحتوى الرقمي' },
      { en: 'Marketing Strategy', ar: 'استراتيجيات التسويق' },
      { en: 'Business Communication', ar: 'تطوير الأعمال والتواصل التجاري' },
      { en: 'Content Development', ar: 'تطوير وصناعة المحتوى' },
    ],
    relatedProjectIds: ['car-one-motors', 'balance-studios'],
    visualTheme: 'marketing',
  },
];

export const ALL_TEN_FIELDS: BilingualText[] = [
  { en: 'Software Development', ar: 'تطوير البرمجيات' },
  { en: 'Website & System Development', ar: 'تطوير المواقع والأنظمة' },
  { en: 'Mobile App Development', ar: 'تطوير تطبيقات الموبايل' },
  { en: 'Graphic Design', ar: 'التصميم الجرافيكي' },
  { en: 'Visual Identity Design', ar: 'تصميم الهوية البصرية' },
  { en: 'Video Editing', ar: 'مونتاج الفيديو' },
  { en: 'Photography', ar: 'التصوير الفوتوغرافي' },
  { en: 'Media Production', ar: 'الإنتاج الإعلامي' },
  { en: 'Digital Marketing', ar: 'التسويق الرقمي' },
  { en: 'Content & Business Development', ar: 'تطوير المحتوى والأعمال' },
];
