export type Language = 'en' | 'ar';

export interface BilingualText {
  en: string;
  ar: string;
}

export interface NavItem {
  id: string;
  path: string;
  label: BilingualText;
}

export type WorkCategory =
  | 'All'
  | 'Media Production'
  | 'Video Editing'
  | 'Graphic Design'
  | 'Branding'
  | 'Technology'
  | 'Marketing';

export interface ProjectRecord {
  id: string;
  slug: string;
  title: BilingualText;
  industry: BilingualText;
  categories: Exclude<WorkCategory, 'All'>[];
  shortDescription: BilingualText;
  details: BilingualText;
  status: 'published' | 'draft_pending_assets';
  assetNote: BilingualText;
  yearLabel: string;
  featured: boolean;
  mediaPlaceholderCode: string;
}

export interface ExperienceMilestone {
  id: string;
  phase: BilingualText;
  period: BilingualText;
  title: BilingualText;
  summary: BilingualText;
  highlights: BilingualText[];
}

export type ChannelDirection =
  | 'center'
  | 'top'
  | 'top-right'
  | 'right'
  | 'bottom-right'
  | 'bottom'
  | 'bottom-left'
  | 'left'
  | 'top-left';

export interface ChannelItem {
  id: string;
  name: BilingualText;
  handle: string;
  position: 'top' | 'right' | 'left' | 'bottom' | 'future';
  direction: ChannelDirection;
  status: 'active' | 'coming_soon';
  url: string | null;
  platform: string;
  accentHex: string;
  tagline: BilingualText;
  description: BilingualText;
}

export interface ExpertiseGroup {
  id: string;
  indexLabel: string;
  title: BilingualText;
  valueProposition: BilingualText;
  capabilities: BilingualText[];
  relatedProjectIds: string[];
  visualTheme: 'tech' | 'design' | 'media' | 'marketing';
}

export interface ContactFormPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormPayload, BilingualText>>;
}

export interface ContactInquiryRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  language: Language;
  status: 'new' | 'reviewed' | 'archived';
  createdAt?: { seconds: number; nanoseconds: number } | null;
}
