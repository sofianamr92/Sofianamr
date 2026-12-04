import React, { useEffect, useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  CalendarClock,
  Check,
  CheckCircle2,
  Code2,
  Film,
  Layers,
  Loader2,
  Megaphone,
  MessageCircle,
  Send,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { EXPERTISE_GROUPS } from '../../data/expertise';
import { BRAND_IDENTITY } from '../../data/navigation';
import {
  buildPlannerInquiryPayload,
  buildPlannerWhatsAppHref,
  sanitizeInquiryId,
} from '../../utils/portfolioLogic';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useFinePointer } from '../../hooks/useFinePointer';
import { MOTION_EASE } from '../animations/MotionPrimitives';
import type { BilingualText, ContactFormPayload, ExpertiseGroup } from '../../types/portfolio';

const PILLAR_ICONS: Record<
  ExpertiseGroup['visualTheme'],
  React.ComponentType<{ className?: string }>
> = {
  tech: Code2,
  design: Layers,
  media: Film,
  marketing: Megaphone,
};

const TIMELINE_OPTIONS: { id: string; label: BilingualText }[] = [
  { id: 'fast', label: { en: '2–4 Weeks · Fast Launch', ar: '٢–٤ أسابيع · إطلاق سريع' } },
  { id: 'standard', label: { en: '1–2 Months · Full Build', ar: '١–٢ شهر · بناء متكامل' } },
  { id: 'retainer', label: { en: 'Ongoing Growth Partner', ar: 'شراكة تشغيل ونمو مستمر' } },
];

interface ProjectPlannerProps {
  preselectedIds?: string[];
  preselectVersion?: number;
}

export const ProjectPlanner: React.FC<ProjectPlannerProps> = ({
  preselectedIds = [],
  preselectVersion = 0,
}) => {
  const { lang, t } = useLanguage();
  const { showToast } = useToast();
  const reducedMotion = useReducedMotion();
  const finePointer = useFinePointer();

  const [selectedIds, setSelectedIds] = useState<string[]>(preselectedIds);
  const [timelineId, setTimelineId] = useState<string>('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [details, setDetails] = useState('');
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ContactFormPayload, string>>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (preselectVersion > 0 && preselectedIds.length > 0) {
      setSelectedIds(preselectedIds);
    }
  }, [preselectVersion, preselectedIds]);

  const selectedServiceTitles = useMemo(
    () =>
      EXPERTISE_GROUPS.filter((g) => selectedIds.includes(g.id)).map((g) => t(g.title)),
    [selectedIds, t]
  );

  const selectedTimelineLabel = useMemo(() => {
    const match = TIMELINE_OPTIONS.find((opt) => opt.id === timelineId);
    return match ? t(match.label) : '';
  }, [timelineId, t]);

  const whatsappHref = useMemo(
    () =>
      buildPlannerWhatsAppHref(
        BRAND_IDENTITY.contact.whatsappHref,
        selectedServiceTitles,
        details,
        lang,
        selectedTimelineLabel
      ),
    [selectedServiceTitles, details, lang, selectedTimelineLabel]
  );

  const toggleService = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);

    const { payload, validation } = buildPlannerInquiryPayload({
      selectedServiceTitles,
      timelineLabel: selectedTimelineLabel,
      name,
      email,
      details,
      lang,
    });

    if (!validation.valid) {
      const nextErrors: Partial<Record<keyof ContactFormPayload, string>> = {};
      (Object.keys(validation.errors) as (keyof ContactFormPayload)[]).forEach((key) => {
        const msg = validation.errors[key];
        if (msg) nextErrors[key] = t(msg);
      });
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    const inquiryId = sanitizeInquiryId(
      `pln_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    );

    try {
      await setDoc(doc(db, 'inquiries', inquiryId), {
        id: inquiryId,
        name: payload.name,
        email: payload.email,
        subject: payload.subject,
        message: payload.message,
        language: lang,
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setSubmitSuccess(true);
      showToast(
        t({
          en: 'Project scope submitted successfully.',
          ar: 'تم إرسال خطة المشروع بنجاح.',
        }),
        'success'
      );
      setSelectedIds([]);
      setTimelineId('');
      setName('');
      setEmail('');
      setDetails('');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `inquiries/${inquiryId}`);
      } catch {
        setSubmitError(
          t({
            en: 'Could not save your project plan right now. Use the WhatsApp scope button below to send it directly.',
            ar: 'تعذر حفظ خطة المشروع حالياً. يمكنك إرسال نطاقك المختار مباشرة عبر زر واتساب أدناه.',
          })
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      data-testid="project-planner"
      className="relative rounded-3xl bg-[#1A1A1A] text-[#F7F3EC] border border-[#1A1A1A] overflow-hidden p-5 sm:p-8 lg:p-10 shadow-xl"
    >
      {/* Subtle architectural amber ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 end-0 w-72 h-72 rounded-full bg-[#D98E2B] opacity-[0.09] blur-[110px]"
      />

      <form onSubmit={handleSubmit} noValidate className="relative z-10 space-y-6 sm:space-y-8">
        {/* Step 1: Multi-select discipline scope cards */}
        <div className="space-y-3 sm:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#D98E2B]">
              {t({
                en: '01 · Select Needed Capabilities (Optional Multi-Select)',
                ar: '٠١ · اختر المجالات المطلوبة لمشروعك (متعدد الاختيار)',
              })}
            </span>
            <span
              data-testid="planner-selected-count"
              className="text-xs text-[#F7F3EC]/70 tabular-nums"
            >
              {lang === 'ar'
                ? `${selectedIds.length} مجالات مختارة`
                : `${selectedIds.length} selected`}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {EXPERTISE_GROUPS.map((group) => {
              const selected = selectedIds.includes(group.id);
              const Icon = PILLAR_ICONS[group.visualTheme];
              return (
                <button
                  key={group.id}
                  type="button"
                  role="checkbox"
                  aria-checked={selected}
                  data-testid={`planner-pillar-${group.id}`}
                  onClick={() => toggleService(group.id)}
                  className={`text-start rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D98E2B] ${
                    selected
                      ? 'border-[#D98E2B] bg-[#26231E] text-[#FFFFFF] shadow-md'
                      : 'border-[#F7F3EC]/14 bg-[#22201D] text-[#F7F3EC]/85 hover:border-[#D98E2B]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                        selected
                          ? 'bg-[#D98E2B] text-[#1A1A1A]'
                          : 'bg-[#1A1A1A] text-[#D98E2B] border border-[#F7F3EC]/12'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span
                      aria-hidden="true"
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                        selected
                          ? 'bg-[#D98E2B] border-[#D98E2B] text-[#1A1A1A]'
                          : 'border-[#F7F3EC]/25 bg-transparent'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold text-[#D98E2B] tabular-nums">
                      {group.indexLabel}
                    </div>
                    <div className="text-sm font-bold leading-snug">{t(group.title)}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Optional Timeline Selector */}
        <div className="space-y-3 pt-2 border-t border-[#F7F3EC]/12">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#D98E2B]">
            <CalendarClock className="w-3.5 h-3.5" />
            <span>
              {t({
                en: '02 · Target Timeline (Optional)',
                ar: '٠٢ · الجدول الزمني المتوقع (اختياري)',
              })}
            </span>
          </div>
          <div
            role="group"
            aria-label={t({ en: 'Target Timeline', ar: 'الجدول الزمني' })}
            className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
          >
            {TIMELINE_OPTIONS.map((opt) => {
              const active = timelineId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`planner-timeline-${opt.id}`}
                  aria-pressed={active}
                  onClick={() => setTimelineId((curr) => (curr === opt.id ? '' : opt.id))}
                  className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-semibold text-start transition-colors ${
                    active
                      ? 'border-[#D98E2B] bg-[#D98E2B] text-[#1A1A1A]'
                      : 'border-[#F7F3EC]/14 bg-[#22201D] text-[#F7F3EC]/80 hover:border-[#D98E2B]/60'
                  }`}
                >
                  {t(opt.label)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Coordinates & Project Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 pt-2 border-t border-[#F7F3EC]/12">
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="planner-name" className="block text-xs font-semibold text-[#F7F3EC]/90">
                {t({ en: 'Your Name', ar: 'الاسم الكامل' })}
              </label>
              <input
                id="planner-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t({ en: 'Name or Company', ar: 'الاسم أو اسم الشركة' })}
                className={`w-full min-h-[46px] px-4 py-3 rounded-xl border bg-[#26231E] text-base sm:text-sm text-[#FFFFFF] placeholder:text-[#8A8378] focus:outline-none focus:ring-2 focus:ring-[#D98E2B]/30 focus:border-[#D98E2B] transition-colors ${
                  fieldErrors.name ? 'border-red-400' : 'border-[#F7F3EC]/15'
                }`}
              />
              {fieldErrors.name && (
                <p role="alert" className="text-xs text-red-300">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="planner-email" className="block text-xs font-semibold text-[#F7F3EC]/90">
                {t({ en: 'Email Address', ar: 'البريد الإلكتروني' })}
              </label>
              <input
                id="planner-email"
                type="email"
                dir="ltr"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className={`w-full min-h-[46px] px-4 py-3 rounded-xl border bg-[#26231E] text-base sm:text-sm text-[#FFFFFF] placeholder:text-[#8A8378] focus:outline-none focus:ring-2 focus:ring-[#D98E2B]/30 focus:border-[#D98E2B] transition-colors ${
                  fieldErrors.email ? 'border-red-400' : 'border-[#F7F3EC]/15'
                }`}
              />
              {fieldErrors.email && (
                <p role="alert" className="text-xs text-red-300">
                  {fieldErrors.email}
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
            <div className="space-y-1.5 flex-1 flex flex-col">
              <label htmlFor="planner-details" className="block text-xs font-semibold text-[#F7F3EC]/90">
                {t({ en: 'Project Brief & Goals', ar: 'تفاصيل المشروع والهدف' })}
              </label>
              <textarea
                id="planner-details"
                rows={4}
                required
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={t({
                  en: 'Briefly describe what you want to build, your market, and target timeline.',
                  ar: 'اكتب نبذة واضحة عن المشروع، السوق المستهدف، والمدة الزمنية المطلوبة.',
                })}
                className={`w-full flex-1 px-4 py-3 rounded-xl border bg-[#26231E] text-base sm:text-sm text-[#FFFFFF] placeholder:text-[#8A8378] focus:outline-none focus:ring-2 focus:ring-[#D98E2B]/30 focus:border-[#D98E2B] transition-colors resize-y ${
                  fieldErrors.message ? 'border-red-400' : 'border-[#F7F3EC]/15'
                }`}
              />
              {fieldErrors.message && (
                <p role="alert" className="text-xs text-red-300">
                  {fieldErrors.message}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Dynamic Scope Readout Line */}
        {(selectedServiceTitles.length > 0 || selectedTimelineLabel) && (
          <div
            data-testid="planner-scope-summary"
            className="rounded-xl border border-[#D98E2B]/30 bg-[#22201D] px-4 py-3 text-xs text-[#F7F3EC]/85 flex flex-wrap items-center gap-x-3 gap-y-1"
          >
            <span className="font-semibold text-[#D98E2B]">
              {t({ en: 'Selected Summary:', ar: 'ملخص النطاق المختار:' })}
            </span>
            {selectedServiceTitles.length > 0 && (
              <span>{selectedServiceTitles.join(' · ')}</span>
            )}
            {selectedServiceTitles.length > 0 && selectedTimelineLabel && (
              <span aria-hidden="true" className="text-[#8A8378]">
                /
              </span>
            )}
            {selectedTimelineLabel && <span>{selectedTimelineLabel}</span>}
          </div>
        )}

        {/* Status Feedback */}
        <AnimatePresence>
          {submitError && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: MOTION_EASE }}
              role="alert"
              className="p-3.5 rounded-xl border border-red-400/50 bg-red-950/50 text-xs text-red-200"
            >
              {submitError}
            </motion.div>
          )}

          {submitSuccess && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: MOTION_EASE }}
              role="status"
              className="p-4 rounded-xl border border-[#D98E2B] bg-[#26231E] text-xs sm:text-sm text-[#F7F3EC] flex items-center gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-[#D98E2B] shrink-0" />
              <span>
                {t({
                  en: 'Your project scope has been recorded cleanly. Sofian will review it directly.',
                  ar: 'تم استلام خطة مشروعك بنجاح. سيقوم سفيان بمراجعتها والرد عليك مباشرة.',
                })}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Actions Row */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-between gap-3 pt-1">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <motion.button
              type="submit"
              disabled={submitting}
              whileHover={reducedMotion || submitting || !finePointer ? undefined : { y: -1.5 }}
              whileTap={reducedMotion || submitting ? undefined : { scale: 0.98 }}
              transition={{ duration: 0.15, ease: MOTION_EASE }}
              className="btn-sheen min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#D98E2B] text-[#1A1A1A] text-sm font-bold hover:bg-[#FFFFFF] transition-colors disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>
                {submitting
                  ? t({ en: 'Sending Scope...', ar: 'جاري إرسال الخطة...' })
                  : t({ en: 'Send Project Plan', ar: 'إرسال خطة المشروع' })}
              </span>
            </motion.button>

            <a
              data-testid="planner-whatsapp-link"
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#F7F3EC]/20 text-[#F7F3EC] text-xs sm:text-sm font-semibold hover:border-[#D98E2B] hover:text-[#D98E2B] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#D98E2B]" />
              <span>
                {selectedIds.length > 0 || selectedTimelineLabel
                  ? t({ en: 'Continue on WhatsApp (With Scope)', ar: 'أرسل الاختيارات عبر واتساب' })
                  : t({ en: 'Discuss via WhatsApp', ar: 'مناقشة فورية عبر واتساب' })}
              </span>
            </a>
          </div>

          <a
            href={BRAND_IDENTITY.contact.phoneHref}
            dir="ltr"
            className="text-xs text-[#8A8378] hover:text-[#D98E2B] transition-colors tabular-nums text-center sm:text-end"
          >
            {BRAND_IDENTITY.contact.phoneDisplay}
          </a>
        </div>
      </form>
    </div>
  );
};
