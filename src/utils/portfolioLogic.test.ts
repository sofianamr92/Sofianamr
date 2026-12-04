import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPlannerInquiryPayload,
  buildPlannerWhatsAppHref,
  buildQuickFooterInquiryPayload,
  filterProjectsByCategory,
  getProjectTrackTabs,
  getRouteTransitionMeta,
  INQUIRY_CONSTRAINTS,
  mapProjectCategoriesToPlannerIds,
  resolveAvatarPoseKey,
  resolvePointerDirection,
  sanitizeInquiryId,
  validateContactForm,
} from './portfolioLogic';
import type { ProjectRecord } from '../types/portfolio';

const sampleProjects: ProjectRecord[] = [
  {
    id: 'p1',
    slug: 'balance-studios',
    title: { en: 'Balance Studios', ar: 'بالانس ستوديوز' },
    industry: { en: 'Creative & Media', ar: 'الإنتاج والإبداع' },
    categories: ['Media Production', 'Branding'],
    shortDescription: { en: 'Studio placeholder', ar: 'وصف مؤقت' },
    details: { en: 'Details', ar: 'تفاصيل' },
    status: 'draft_pending_assets',
    assetNote: { en: 'Pending assets', ar: 'بانتظار الصور' },
    yearLabel: '2020–Present',
    featured: true,
    mediaPlaceholderCode: 'BS-01',
  },
  {
    id: 'p2',
    slug: 'car-one',
    title: { en: 'Car One Motors Trading', ar: 'كار وان لتجارة السيارات' },
    industry: { en: 'Automotive', ar: 'قطاع السيارات' },
    categories: ['Marketing', 'Video Editing'],
    shortDescription: { en: 'Automotive placeholder', ar: 'وصف مؤقت' },
    details: { en: 'Details', ar: 'تفاصيل' },
    status: 'draft_pending_assets',
    assetNote: { en: 'Pending assets', ar: 'بانتظار الصور' },
    yearLabel: 'Selected Work',
    featured: true,
    mediaPlaceholderCode: 'C1-02',
  },
];

test('filterProjectsByCategory returns all projects for All and filters specific categories', () => {
  assert.equal(filterProjectsByCategory(sampleProjects, 'All').length, 2);
  const branding = filterProjectsByCategory(sampleProjects, 'Branding');
  assert.equal(branding.length, 1);
  assert.equal(branding[0].id, 'p1');
  assert.equal(filterProjectsByCategory(sampleProjects, 'Technology').length, 0);
});

test('validateContactForm rejects empty or malformed fields and accepts valid payload', () => {
  const invalid = validateContactForm({
    name: 'A',
    email: 'bad-email',
    subject: 'Hi',
    message: 'Short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm({
    name: 'Sofian Visitor',
    email: 'visitor@example.com',
    subject: 'Project Inquiry',
    message: 'Looking to collaborate on brand identity and digital systems.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('resolvePointerDirection maps coordinates to 8 directions + center deadzone', () => {
  assert.equal(resolvePointerDirection(0.05, 0.05), 'center');
  assert.equal(resolvePointerDirection(0, -1), 'top');
  assert.equal(resolvePointerDirection(1, 0), 'right');
  assert.equal(resolvePointerDirection(0, 1), 'bottom');
  assert.equal(resolvePointerDirection(-1, 0), 'left');
  assert.equal(resolvePointerDirection(1, -1), 'top-right');
  assert.equal(resolvePointerDirection(-1, 1), 'bottom-left');
});

test('sanitizeInquiryId strips invalid path characters', () => {
  const sanitized = sanitizeInquiryId('../bad/id!@#123');
  assert.match(sanitized, /^[a-zA-Z0-9_-]+$/);
  assert.ok(sanitized.length >= 4 && sanitized.length <= 128);
});

test('buildPlannerInquiryPayload respects Firestore length bounds and keeps empty details invalid', () => {
  const invalid = buildPlannerInquiryPayload({
    selectedServiceTitles: ['Technology & Development', 'Design & Visual Identity'],
    name: 'Omar Ali',
    email: 'omar@company.com',
    details: 'short',
    lang: 'en',
  });
  assert.equal(invalid.validation.valid, false);
  assert.ok(invalid.validation.errors.message);

  const longServices = Array.from({ length: 6 }, (_, i) => `Very Long Discipline Title Pillar ${i + 1}`);
  const valid = buildPlannerInquiryPayload({
    selectedServiceTitles: longServices,
    timelineLabel: '1–2 Months',
    name: 'Omar Ali',
    email: 'omar@company.com',
    details: 'We need a complete web platform and brand identity system launched in Q2.',
    lang: 'en',
  });
  assert.equal(valid.validation.valid, true);
  assert.ok(valid.payload.subject.length <= INQUIRY_CONSTRAINTS.subjectMax);
  assert.ok(valid.payload.message.length <= INQUIRY_CONSTRAINTS.messageMax);
  assert.match(valid.payload.message, /Selected Services:/);
  assert.match(valid.payload.message, /Target Timeline: 1–2 Months/);
});

test('buildPlannerWhatsAppHref builds encoded scope message when selections exist and returns baseHref otherwise', () => {
  const base = 'https://wa.me/201025550107';
  assert.equal(buildPlannerWhatsAppHref(base, [], '   ', 'en'), base);

  const encoded = buildPlannerWhatsAppHref(
    base,
    ['التكنولوجيا والبرمجة', 'التسويق الرقمي وتطوير الأعمال'],
    'إطلاق متجر جديد',
    'ar',
    '٢–٤ أسابيع'
  );
  assert.ok(encoded.startsWith(`${base}?text=`));
  const decoded = decodeURIComponent(encoded.split('?text=')[1]);
  assert.match(decoded, /التكنولوجيا والبرمجة/);
  assert.match(decoded, /٢–٤ أسابيع/);
  assert.match(decoded, /إطلاق متجر جديد/);
});

test('buildQuickFooterInquiryPayload validates message strictly and embeds optional phone cleanly', () => {
  const invalidWithPhone = buildQuickFooterInquiryPayload({
    name: 'Sara',
    email: 'sara@brand.eg',
    phone: '+201001234567',
    message: 'Hi',
    lang: 'en',
  });
  assert.equal(invalidWithPhone.validation.valid, false);
  assert.ok(invalidWithPhone.validation.errors.message);

  const valid = buildQuickFooterInquiryPayload({
    name: 'Sara',
    email: 'sara@brand.eg',
    phone: '+201001234567',
    message: 'Interested in brand identity production across Egypt and UAE.',
    lang: 'en',
  });
  assert.equal(valid.validation.valid, true);
  assert.equal(valid.payload.subject, 'Quick Footer Inquiry');
  assert.match(valid.payload.message, /Phone: \+201001234567/);
});

test('resolveAvatarPoseKey maps discrete directions and continuous pointer X across 5 turnaround poses', () => {
  assert.equal(resolveAvatarPoseKey('left'), 'left');
  assert.equal(resolveAvatarPoseKey('top-left'), 'q3-left');
  assert.equal(resolveAvatarPoseKey('bottom-left'), 'q3-left');
  assert.equal(resolveAvatarPoseKey('top'), 'front');
  assert.equal(resolveAvatarPoseKey('bottom'), 'front');
  assert.equal(resolveAvatarPoseKey('center'), 'front');
  assert.equal(resolveAvatarPoseKey('top-right'), 'q3-right');
  assert.equal(resolveAvatarPoseKey('right'), 'right');

  assert.equal(resolveAvatarPoseKey('center', -0.8), 'left');
  assert.equal(resolveAvatarPoseKey('center', -0.35), 'q3-left');
  assert.equal(resolveAvatarPoseKey('center', 0.05), 'front');
  assert.equal(resolveAvatarPoseKey('center', 0.35), 'q3-right');
  assert.equal(resolveAvatarPoseKey('center', 0.8), 'right');
});

test('mapProjectCategoriesToPlannerIds deduplicates discipline categories into planner pillar IDs', () => {
  assert.deepEqual(
    mapProjectCategoriesToPlannerIds(['Media Production', 'Video Editing', 'Branding', 'Graphic Design', 'Marketing', 'Technology']),
    ['media', 'design', 'marketing', 'technology']
  );
  assert.deepEqual(mapProjectCategoriesToPlannerIds(['All']), []);
});

test('getProjectTrackTabs extracts numbered deliverable tabs cleanly', () => {
  const tabs = getProjectTrackTabs(sampleProjects[0]);
  assert.deepEqual(tabs, [
    { category: 'Media Production', indexLabel: '01' },
    { category: 'Branding', indexLabel: '02' },
  ]);
});

test('getRouteTransitionMeta returns localized curtain labels for known routes and fallback', () => {
  assert.equal(getRouteTransitionMeta('/channels').title.en, '3D CHANNEL HUB');
  assert.equal(getRouteTransitionMeta('/work').title.ar, 'معرض الأعمال');
  assert.equal(getRouteTransitionMeta('/unknown').title.en, 'SOFIAN AMR');
});
