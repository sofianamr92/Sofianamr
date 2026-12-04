import type { ChannelItem } from '../types/portfolio';

export const CHANNELS: ChannelItem[] = [
  {
    id: 'sofian-amr',
    name: { en: 'Sofian Amr', ar: 'سفيان عمرو' },
    handle: 'sofianamr.offical',
    position: 'top',
    direction: 'top',
    status: 'active',
    url: 'https://www.facebook.com/sofianamr.offical/?locale=ar_AR',
    platform: 'Facebook',
    accentHex: '#D98E2B',
    tagline: {
      en: 'Personal & Entrepreneurial Perspective',
      ar: 'المنظور الشخصي وريادة الأعمال',
    },
    description: {
      en: 'Direct thoughts on entrepreneurship, building businesses from scratch, and real-world lessons without unnecessary theory.',
      ar: 'أفكار مباشرة عن ريادة الأعمال وبناء المشاريع من الواقع وتجارب العمل الحقيقية من غير تنظير.',
    },
  },
  {
    id: 'sofian-creator',
    name: { en: 'Sofian Creator', ar: 'سفيان كريتور' },
    handle: 'sofiancreator',
    position: 'right',
    direction: 'right',
    status: 'active',
    url: 'https://www.facebook.com/sofiancreator/',
    platform: 'Facebook',
    accentHex: '#B8721E',
    tagline: {
      en: 'Media Production, Visuals & Storytelling',
      ar: 'صناعة المحتوى والإنتاج المرئي',
    },
    description: {
      en: 'Creative direction, video editing craft, visual production, and behind-the-scenes perspectives on modern media.',
      ar: 'التوجيه الإبداعي، المونتاج، الإنتاج الإعلامي، وكواليس صناعة المحتوى المرئي المعاصر.',
    },
  },
  {
    id: 'sofian-marketing',
    name: { en: 'Sofian Marketing', ar: 'سفيان ماركتنج' },
    handle: 'Sofian Marketing',
    position: 'left',
    direction: 'left',
    status: 'active',
    url: 'https://www.facebook.com/profile.php?id=61565320021523',
    platform: 'Facebook',
    accentHex: '#1A1A1A',
    tagline: {
      en: 'Digital Marketing & Business Growth',
      ar: 'التسويق الرقمي وتطوير الأعمال',
    },
    description: {
      en: 'Practical digital marketing frameworks, brand positioning, content strategy, and commercial communication.',
      ar: 'استراتيجيات التسويق الرقمي، تموضع العلامات التجارية، وتطوير المحتوى والتواصل التجاري.',
    },
  },
  {
    id: 'sofian-fitness',
    name: { en: 'Sofian Fitness', ar: 'سفيان فيتنس' },
    handle: 'coming-soon',
    position: 'bottom',
    direction: 'bottom',
    status: 'coming_soon',
    url: null,
    platform: 'Upcoming Channel',
    accentHex: '#8A8378',
    tagline: {
      en: 'Discipline, Health & Daily Momentum',
      ar: 'الالتزام البدني والروتين اليومي',
    },
    description: {
      en: 'Currently in preparation. No active social link yet—stay tuned for launch.',
      ar: 'قناة قيد التحضير حالياً. لا يوجد رابط حساب نشط بعد — قريباً عند الإطلاق.',
    },
  },
  {
    id: 'sofian-program',
    name: { en: 'Sofian Program', ar: 'سفيان بروجرام' },
    handle: 'coming-soon',
    position: 'future',
    direction: 'top-right',
    status: 'coming_soon',
    url: null,
    platform: 'Upcoming Initiative',
    accentHex: '#8A8378',
    tagline: {
      en: 'Software, Systems & Technical Craft',
      ar: 'البرمجة والأنظمة والحلول التقنية',
    },
    description: {
      en: 'A dedicated upcoming channel focused on software engineering, web platforms, and practical technical systems.',
      ar: 'قناة مستقبلية قيد الإعداد تركز على تطوير البرمجيات والمواقع والأنظمة التقنية العملية.',
    },
  },
];
