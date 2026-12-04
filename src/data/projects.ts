import type { ProjectRecord, WorkCategory } from '../types/portfolio';

export const WORK_CATEGORIES: { id: WorkCategory; label: { en: string; ar: string } }[] = [
  { id: 'All', label: { en: 'All', ar: 'الكل' } },
  { id: 'Media Production', label: { en: 'Media Production', ar: 'الإنتاج الإعلامي' } },
  { id: 'Video Editing', label: { en: 'Video Editing', ar: 'مونتاج الفيديو' } },
  { id: 'Graphic Design', label: { en: 'Graphic Design', ar: 'التصميم الجرافيكي' } },
  { id: 'Branding', label: { en: 'Branding', ar: 'الهوية البصرية' } },
  { id: 'Technology', label: { en: 'Technology', ar: 'التكنولوجيا' } },
  { id: 'Marketing', label: { en: 'Marketing', ar: 'التسويق' } },
];

export const PROJECTS: ProjectRecord[] = [
  {
    id: 'balance-studios',
    slug: 'balance-studios',
    title: {
      en: 'Balance Studios',
      ar: 'بالانس ستوديوز',
    },
    industry: {
      en: 'Creative Venture & Studio Production',
      ar: 'مشروع ريادي وإنتاج إبداعي',
    },
    categories: ['Media Production', 'Branding', 'Marketing', 'Video Editing'],
    shortDescription: {
      en: 'Unpublished draft entry reserved for verified Balance Studios production reels, visual identity frames, and studio photography.',
      ar: 'مسودة غير منشورة مخصصة لعرض أعمال بالانس ستوديوز فور تزويد المواد البصرية والفيديوهات الموثقة.',
    },
    details: {
      en: 'Balance represents an integral pillar of Sofian Amr’s entrepreneurial journey. Visual case study assets, studio stills, and production reels will be published here once supplied and verified.',
      ar: 'يمثل مشروع بالانس جزءاً محورياً في المسيرة الريادية لسفيان عمرو. سيتم نشر الصور والمقاطع التوثيقية المعتمدة فور توفرها وتجهيزها للنشر.',
    },
    status: 'draft_pending_assets',
    assetNote: {
      en: 'Unpublished Draft · Awaiting Verified Studio Media',
      ar: 'مسودة قيد التجهيز · بانتظار الأصول البصرية المعتمدة',
    },
    yearLabel: '2020–Present',
    featured: true,
    mediaPlaceholderCode: 'ARCHIVE / BS-01',
  },
  {
    id: 'car-one-motors',
    slug: 'car-one-motors-trading',
    title: {
      en: 'Car One Motors Trading',
      ar: 'كار وان لتجارة السيارات',
    },
    industry: {
      en: 'Automotive Businesses',
      ar: 'قطاع السيارات',
    },
    categories: ['Media Production', 'Video Editing', 'Marketing'],
    shortDescription: {
      en: 'Unpublished draft entry reserved for verified automotive creative direction, reels, and commercial media assets.',
      ar: 'مسودة قيد التجهيز مخصصة لتوثيق أعمال التصوير والمونتاج والتسويق لقطاع السيارات فور تزويد الملفات.',
    },
    details: {
      en: 'Reserved portfolio slot for Car One Motors Trading (كار وان). Only verified photography, video edits, and approved scope details will be displayed upon asset delivery.',
      ar: 'مساحة مخصصة لمشروع كار وان لتجارة السيارات. لن يتم نشر تفاصيل أو نتائج قبل إرفاق المواد الرسمية المعتمدة.',
    },
    status: 'draft_pending_assets',
    assetNote: {
      en: 'Unpublished Draft · Awaiting Verified Automotive Media',
      ar: 'مسودة قيد التجهيز · بانتظار صور وفيديوهات المشروع',
    },
    yearLabel: 'Draft',
    featured: true,
    mediaPlaceholderCode: 'ARCHIVE / C1-02',
  },
  {
    id: 'bonjour-roastery',
    slug: 'bonjour-roastery',
    title: {
      en: 'Bonjour Roastery',
      ar: 'محمصة بنجور',
    },
    industry: {
      en: 'Coffee Shops & Coffee Brands',
      ar: 'المقاهي وعلامات القهوة',
    },
    categories: ['Branding', 'Graphic Design', 'Media Production'],
    shortDescription: {
      en: 'Unpublished draft entry reserved for verified Bonjour Roastery visual identity, packaging graphics, and photography.',
      ar: 'مسودة قيد التجهيز مخصصة لعرض الهوية البصرية والتصوير لمحمصة بنجور فور إرفاق الملفات المعتمدة.',
    },
    details: {
      en: 'Reserved portfolio slot for Bonjour Roastery (محمصة بنجور). Packaging visuals, brand guidelines, and roastery photography will populate this showcase once supplied.',
      ar: 'مساحة مخصصة لمشروع محمصة بنجور لعرض أعمال الهوية والتصميم الجرافيكي والتصوير بمجرد توفر الأصول الفعلية.',
    },
    status: 'draft_pending_assets',
    assetNote: {
      en: 'Unpublished Draft · Awaiting Verified Brand Assets',
      ar: 'مسودة قيد التجهيز · بانتظار أصول الهوية البصرية',
    },
    yearLabel: 'Draft',
    featured: true,
    mediaPlaceholderCode: 'ARCHIVE / BR-03',
  },
  {
    id: 'b2b-medical-kafr-el-sheikh',
    slug: 'b2b-medical-branding',
    title: {
      en: 'B2B Medical Branding — Kafr El-Sheikh Clinics',
      ar: 'الهوية الطبية B2B — عيادات كفر الشيخ',
    },
    industry: {
      en: 'Companies & Medical Organizations',
      ar: 'الشركات والمؤسسات الطبية',
    },
    categories: ['Branding', 'Graphic Design', 'Technology'],
    shortDescription: {
      en: 'Unpublished draft entry reserved for verified B2B medical visual identity and digital communication assets.',
      ar: 'مسودة قيد التجهيز مخصصة لتوثيق الهوية البصرية والحلول الرقمية لعيادات كفر الشيخ فور توفر المواد.',
    },
    details: {
      en: 'Reserved portfolio slot for B2B Medical Branding — عيادات كفر الشيخ. Project descriptions and visual previews remain in draft until official media files are supplied.',
      ar: 'مساحة مخصصة لمشروع عيادات كفر الشيخ. تبقى الحالة مسودة قيد التطوير حتى إرفاق التصميمات والمستندات المعتمدة.',
    },
    status: 'draft_pending_assets',
    assetNote: {
      en: 'Unpublished Draft · Awaiting Verified Medical Branding Assets',
      ar: 'مسودة قيد التجهيز · بانتظار ملفات الهوية الطبية',
    },
    yearLabel: 'Draft',
    featured: true,
    mediaPlaceholderCode: 'ARCHIVE / MK-04',
  },
];
