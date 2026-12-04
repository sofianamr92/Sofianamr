import React, { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Inbox,
  Loader2,
  LogOut,
  MessageCircle,
  Phone,
  Send,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  auth,
  db,
  googleAuthProvider,
  handleFirestoreError,
  OperationType,
  PORTFOLIO_OWNER_EMAIL,
} from '../../lib/firebase';
import { BRAND_IDENTITY } from '../../data/navigation';
import { CHANNELS } from '../../data/channels';
import { EXPERTISE_GROUPS } from '../../data/expertise';
import { sanitizeInquiryId, validateContactForm } from '../../utils/portfolioLogic';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useFinePointer } from '../../hooks/useFinePointer';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { ContactFormPayload, ContactInquiryRecord } from '../../types/portfolio';
import { TextReveal, WriteText } from '../../components/animations/TextReveal';
import { MOTION_EASE, RevealBlock } from '../../components/animations/MotionPrimitives';

export const ContactPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { showToast } = useToast();
  const finePointer = useFinePointer();
  const reducedMotion = useReducedMotion();
  const activeChannels = CHANNELS.filter((c) => c.status === 'active' && c.url);

  const [selectedScopes, setSelectedScopes] = useState<string[]>([]);
  const [form, setForm] = useState<ContactFormPayload>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ContactFormPayload, string>>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const toggleScope = (groupId: string) => {
    setSelectedScopes((prev) => {
      const next = prev.includes(groupId)
        ? prev.filter((item) => item !== groupId)
        : [...prev, groupId];
      const labels = EXPERTISE_GROUPS.filter((g) => next.includes(g.id)).map((g) => t(g.title));
      setForm((curr) => ({
        ...curr,
        subject:
          labels.length > 0
            ? `${lang === 'ar' ? 'نطاق: ' : 'Scope: '}${labels.join(' · ')}`.slice(0, 160)
            : curr.subject.startsWith('Scope:') || curr.subject.startsWith('نطاق:')
              ? ''
              : curr.subject,
      }));
      return next;
    });
  };

  // Portfolio Owner Inbox (Google Sign-In verified against sofianamr92@gmail.com)
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [inquiries, setInquiries] = useState<ContactInquiryRecord[]>([]);
  const [inboxError, setInboxError] = useState<string | null>(null);

  const isOwner =
    Boolean(currentUser?.email) &&
    currentUser?.email?.toLowerCase() === PORTFOLIO_OWNER_EMAIL.toLowerCase() &&
    Boolean(currentUser?.emailVerified);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !isOwner) {
      setInquiries([]);
      return;
    }

    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list: ContactInquiryRecord[] = snapshot.docs.map((d) => {
          const data = d.data() as Omit<ContactInquiryRecord, 'id'>;
          return {
            id: d.id,
            name: data.name,
            email: data.email,
            subject: data.subject,
            message: data.message,
            language: data.language,
            status: data.status,
            createdAt: data.createdAt ?? null,
          };
        });
        setInquiries(list);
        setInboxError(null);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'inquiries');
        } catch (wrapped) {
          setInboxError(
            wrapped instanceof Error ? wrapped.message : 'Unable to load inquiries.'
          );
        }
      }
    );

    return () => unsub();
  }, [authReady, isOwner]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);

    const validation = validateContactForm(form);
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
      `inq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    );

    try {
      await setDoc(doc(db, 'inquiries', inquiryId), {
        id: inquiryId,
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        language: lang,
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setSubmitSuccess(true);
      showToast(
        t({
          en: 'Your inquiry has been sent successfully.',
          ar: 'تم إرسال رسالتك بنجاح.',
        }),
        'success'
      );
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `inquiries/${inquiryId}`);
      } catch {
        setSubmitError(
          t({
            en: 'Could not deliver your inquiry right now. Please reach out directly via WhatsApp or phone below.',
            ar: 'تعذر إرسال الرسالة حالياً. يمكنك التواصل مباشرة عبر واتساب أو الهاتف أدناه.',
          })
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (
    inquiryId: string,
    nextStatus: ContactInquiryRecord['status']
  ) => {
    try {
      await updateDoc(doc(db, 'inquiries', inquiryId), { status: nextStatus });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `inquiries/${inquiryId}`);
    }
  };

  const handleDeleteInquiry = async (inquiryId: string) => {
    try {
      await deleteDoc(doc(db, 'inquiries', inquiryId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `inquiries/${inquiryId}`);
    }
  };

  const handleOwnerSignIn = async () => {
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err) {
      setInboxError(err instanceof Error ? err.message : 'Sign-in cancelled.');
    }
  };

  return (
    <div className="bg-[#F7F3EC] text-[#1A1A1A] pt-28 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-6 overflow-x-clip">
      <div className="max-w-[1360px] mx-auto space-y-10 sm:space-y-16">
        <header className="max-w-3xl space-y-3 sm:space-y-4">
          <div className="text-xs font-semibold text-[#D98E2B]">
            {t({ en: 'Contact Sofian Amr', ar: 'تواصل مع سفيان عمرو' })}
          </div>
          <TextReveal immediate>
            <h1 className="text-[2rem] sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.24] sm:leading-[1.14] editorial-balance">
              {t({
                en: 'Direct communication, zero unnecessary friction.',
                ar: 'تواصل مباشر وواضح بدون تعقيد.',
              })}
            </h1>
          </TextReveal>
          <WriteText
            as="p"
            immediate
            delay={0.18}
            text={t({
              en: 'Reach out by phone, WhatsApp, or submit an inquiry below. Only verified channels and direct contact coordinates are listed here.',
              ar: 'تواصل عبر الهاتف أو واتساب أو أرسل رسالتك من خلال النموذج التالي. جميع البيانات والروابط المدرجة هنا رسمية ومباشرة.',
            })}
            className="text-[15px] sm:text-lg text-[#1A1A1A]/75 leading-relaxed"
          />
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-start">
          {/* Direct Channels & Contact Info */}
          <RevealBlock className="lg:col-span-5 space-y-5 sm:space-y-6">
            <div className="rounded-2xl bg-[#1A1A1A] text-[#F7F3EC] p-6 sm:p-8 space-y-5 sm:space-y-6">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-[#D98E2B]">
                  {t({ en: 'Direct Phone & WhatsApp', ar: 'الهاتف والواتساب المباشر' })}
                </div>
                <p className="text-xs sm:text-sm text-[#8A8378]">
                  {t({
                    en: 'Fastest way to start a business or project conversation.',
                    ar: 'أسرع وسيلة لبدء حديث عملي حول مشروعك أو تعاونك القادم.',
                  })}
                </p>
              </div>

              <div className="space-y-3">
                <a
                  href={BRAND_IDENTITY.contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl bg-[#D98E2B] text-[#1A1A1A] font-semibold text-sm hover:bg-[#FFFFFF] active:scale-[0.98] transition-all"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <MessageCircle className="w-4 h-4" />
                    <span>{t({ en: 'Chat on WhatsApp', ar: 'مراسلة عبر واتساب' })}</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <a
                  href={BRAND_IDENTITY.contact.phoneHref}
                  className="w-full min-h-[48px] flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border border-[#F7F3EC]/20 text-[#F7F3EC] font-semibold text-sm hover:border-[#D98E2B] hover:text-[#D98E2B] active:scale-[0.98] transition-all tabular-nums"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-[#D98E2B]" />
                    <span dir="ltr">{BRAND_IDENTITY.contact.phoneDisplay}</span>
                  </span>
                  <span className="text-xs text-[#8A8378]">
                    {t({ en: 'Call', ar: 'اتصال' })}
                  </span>
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-[#1A1A1A]/12 bg-[#FFFFFF] p-6 sm:p-8 space-y-4">
              <h2 className="text-xs font-semibold text-[#8A8378]">
                {t({ en: 'Verified Active Social Channels', ar: 'القنوات الاجتماعية الموثقة' })}
              </h2>
              <div className="divide-y divide-[#1A1A1A]/10">
                {activeChannels.map((ch) => (
                  <a
                    key={ch.id}
                    href={ch.url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group py-3.5 flex items-center justify-between text-sm font-semibold text-[#1A1A1A] [@media(hover:hover)]:hover:text-[#D98E2B] transition-colors"
                  >
                    <div>
                      <div className="editorial-underline inline-block">{t(ch.name)}</div>
                      <div className="text-xs font-normal text-[#8A8378]">{t(ch.tagline)}</div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5" />
                  </a>
                ))}
              </div>
            </div>
          </RevealBlock>

          {/* Inquiry Form */}
          <RevealBlock delay={0.08} className="lg:col-span-7 rounded-2xl border border-[#1A1A1A]/12 bg-[#FFFFFF] p-5 sm:p-10 space-y-5 sm:space-y-6">
            <div className="space-y-1">
              <WriteText
                as="h2"
                text={t({ en: 'Send an Inquiry', ar: 'أرسل رسالة مباشرة' })}
                className="text-xl sm:text-2xl font-bold tracking-tight"
              />
              <WriteText
                as="p"
                delay={0.08}
                text={t({
                  en: 'Every submission is stored securely and reviewed directly by Sofian Amr.',
                  ar: 'تُحفظ الرسائل بأمان ليتم مراجعتها مباشرة من سفيان عمرو.',
                })}
                className="text-xs sm:text-sm text-[#8A8378]"
              />
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4 sm:space-y-5">
              {/* Interactive Multi-Select Capability Scope Selector */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#1A1A1A]">
                  {t({
                    en: 'Focus Areas (Optional)',
                    ar: 'مجالات العمل المطلوبة (اختياري)',
                  })}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {EXPERTISE_GROUPS.map((group) => {
                    const active = selectedScopes.includes(group.id);
                    return (
                      <button
                        key={group.id}
                        type="button"
                        role="checkbox"
                        aria-checked={active}
                        onClick={() => toggleScope(group.id)}
                        className={`min-h-[42px] px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center justify-between gap-2 text-start transition-colors ${
                          active
                            ? 'border-[#D98E2B] bg-[#1A1A1A] text-[#F7F3EC]'
                            : 'border-[#1A1A1A]/15 bg-[#F7F3EC]/55 text-[#1A1A1A] hover:border-[#D98E2B]'
                        }`}
                      >
                        <span className="leading-snug">{t(group.title)}</span>
                        <span
                          aria-hidden="true"
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                            active
                              ? 'bg-[#D98E2B] border-[#D98E2B] text-[#1A1A1A]'
                              : 'border-[#1A1A1A]/25'
                          }`}
                        >
                          {active && <Check className="w-3 h-3 stroke-[2.5]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-[#1A1A1A]">
                    {t({ en: 'Name', ar: 'الاسم' })}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder={t({ en: 'Your full name', ar: 'الاسم الكامل' })}
                    className={`w-full min-h-[46px] px-4 py-3 rounded-lg border bg-[#F7F3EC]/50 text-base sm:text-sm text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#D98E2B]/20 focus:border-[#D98E2B] focus:bg-[#FFFFFF] transition-all duration-200 ${
                      fieldErrors.name ? 'border-red-500/70' : 'border-[#1A1A1A]/20'
                    }`}
                  />
                  <AnimatePresence>
                    {fieldErrors.name && (
                      <motion.p
                        initial={reducedMotion ? false : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.16, ease: MOTION_EASE }}
                        className="text-xs text-red-700"
                        role="alert"
                      >
                        {fieldErrors.name}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-[#1A1A1A]">
                    {t({ en: 'Email', ar: 'البريد الإلكتروني' })}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    dir="ltr"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="name@company.com"
                    className={`w-full min-h-[46px] px-4 py-3 rounded-lg border bg-[#F7F3EC]/50 text-base sm:text-sm text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#D98E2B]/20 focus:border-[#D98E2B] focus:bg-[#FFFFFF] transition-all duration-200 ${
                      fieldErrors.email ? 'border-red-500/70' : 'border-[#1A1A1A]/20'
                    }`}
                  />
                  <AnimatePresence>
                    {fieldErrors.email && (
                      <motion.p
                        initial={reducedMotion ? false : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.16, ease: MOTION_EASE }}
                        className="text-xs text-red-700"
                        role="alert"
                      >
                        {fieldErrors.email}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#1A1A1A]">
                  {t({ en: 'Subject', ar: 'الموضوع' })}
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder={t({
                    en: 'Project, venture, or collaboration topic',
                    ar: 'عنوان المشروع أو موضوع التعاون',
                  })}
                  className={`w-full min-h-[46px] px-4 py-3 rounded-lg border bg-[#F7F3EC]/50 text-base sm:text-sm text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#D98E2B]/20 focus:border-[#D98E2B] focus:bg-[#FFFFFF] transition-all duration-200 ${
                    fieldErrors.subject ? 'border-red-500/70' : 'border-[#1A1A1A]/20'
                  }`}
                />
                <AnimatePresence>
                  {fieldErrors.subject && (
                    <motion.p
                      initial={reducedMotion ? false : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.16, ease: MOTION_EASE }}
                      className="text-xs text-red-700"
                      role="alert"
                    >
                      {fieldErrors.subject}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-xs font-semibold text-[#1A1A1A]">
                  {t({ en: 'Message', ar: 'الرسالة' })}
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder={t({
                    en: 'Share your goals, timeline, and context clearly.',
                    ar: 'اكتب تفاصيل المشروع أو الهدف والجدول الزمني بوضوح.',
                  })}
                  className={`w-full px-4 py-3 rounded-lg border bg-[#F7F3EC]/50 text-base sm:text-sm text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#D98E2B]/20 focus:border-[#D98E2B] focus:bg-[#FFFFFF] transition-all duration-200 resize-y ${
                    fieldErrors.message ? 'border-red-500/70' : 'border-[#1A1A1A]/20'
                  }`}
                />
                <AnimatePresence>
                  {fieldErrors.message && (
                    <motion.p
                      initial={reducedMotion ? false : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.16, ease: MOTION_EASE }}
                      className="text-xs text-red-700"
                      role="alert"
                    >
                      {fieldErrors.message}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <AnimatePresence>
                {submitError && (
                  <motion.div
                    initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: MOTION_EASE }}
                    role="alert"
                    className="p-4 rounded-lg border border-red-300 bg-red-50 text-xs text-red-800"
                  >
                    {submitError}
                  </motion.div>
                )}

                {submitSuccess && (
                  <motion.div
                    initial={reducedMotion ? false : { opacity: 0, y: 6, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.24, ease: MOTION_EASE }}
                    role="status"
                    className="p-4 rounded-lg border border-[#D98E2B] bg-[#F7F3EC] text-sm text-[#1A1A1A] flex items-center gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#D98E2B] shrink-0" />
                    <span>
                      {t({
                        en: 'Your inquiry has been saved and recorded. Thank you for reaching out.',
                        ar: 'تم حفظ رسالتك بنجاح. شكراً لتواصلك.',
                      })}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                type="submit"
                disabled={submitting}
                whileHover={reducedMotion || submitting || !finePointer ? undefined : { y: -1 }}
                whileTap={reducedMotion || submitting ? undefined : { scale: 0.975 }}
                transition={{ duration: 0.14, ease: MOTION_EASE }}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#1A1A1A] text-[#F7F3EC] text-sm font-semibold [@media(hover:hover)]:hover:bg-[#D98E2B] [@media(hover:hover)]:hover:text-[#1A1A1A] transition-colors duration-200 disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>
                  {submitting
                    ? t({ en: 'Sending...', ar: 'جاري الإرسال...' })
                    : t({ en: 'Submit Inquiry', ar: 'إرسال الرسالة' })}
                </span>
              </motion.button>
            </form>
          </RevealBlock>
        </div>

        {/* Discreet Portfolio Owner Inbox Access */}
        <section className="rounded-2xl border border-[#1A1A1A]/12 bg-[#FFFFFF] p-5 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-sm font-semibold">
              <Inbox className="w-4 h-4 text-[#D98E2B]" />
              <span>{t({ en: 'Owner Inquiry Inbox', ar: 'صندوق رسائل المالك' })}</span>
            </div>

            {currentUser ? (
              <div className="flex items-center gap-3 text-xs">
                <span className="text-[#8A8378]">{currentUser.email}</span>
                <button
                  type="button"
                  onClick={() => void signOut(auth)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1A1A1A]/20 hover:border-[#1A1A1A]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t({ en: 'Sign Out', ar: 'تسجيل الخروج' })}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleOwnerSignIn}
                className="min-h-[40px] px-4 py-2 rounded-lg border border-[#1A1A1A]/20 text-xs font-semibold hover:border-[#D98E2B] hover:text-[#D98E2B] transition-colors"
              >
                {t({ en: 'Owner Sign-In (Google)', ar: 'تسجيل دخول المالك' })}
              </button>
            )}
          </div>

          {inboxError && <p className="text-xs text-red-700">{inboxError}</p>}

          {currentUser && !isOwner && (
            <p className="text-xs text-[#8A8378]">
              {t({
                en: 'Signed in account does not have portfolio owner inbox permissions.',
                ar: 'الحساب المسجل لا يملك صلاحية الاطلاع على رسائل المالك.',
              })}
            </p>
          )}

          {isOwner && (
            <div className="space-y-3">
              {inquiries.length === 0 ? (
                <p className="text-xs text-[#8A8378]">
                  {t({ en: 'No inquiries received yet.', ar: 'لا توجد رسائل واردة حتى الآن.' })}
                </p>
              ) : (
                <div className="divide-y divide-[#1A1A1A]/10">
                  <AnimatePresence initial={false}>
                    {inquiries.map((item) => (
                      <motion.div
                        key={item.id}
                        layout={!reducedMotion}
                        initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: MOTION_EASE }}
                        className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="text-sm font-bold">
                            {item.subject} · <span className="font-normal text-[#8A8378]">{item.name} ({item.email})</span>
                          </div>
                          <p className="text-xs text-[#1A1A1A]/75">{item.message}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            aria-label={`Status for ${item.subject}`}
                            value={item.status}
                            onChange={(e) =>
                              void handleStatusUpdate(
                                item.id,
                                e.target.value as ContactInquiryRecord['status']
                              )
                            }
                            className="px-2.5 py-1.5 text-xs rounded-md border border-[#1A1A1A]/20 bg-[#F7F3EC] transition-colors focus:outline-none focus:border-[#D98E2B]"
                          >
                            <option value="new">New</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="archived">Archived</option>
                          </select>
                          <button
                            type="button"
                            aria-label={`Delete inquiry ${item.subject}`}
                            onClick={() => void handleDeleteInquiry(item.id)}
                            className="p-2 rounded-md border border-[#1A1A1A]/15 text-[#8A8378] hover:text-red-700 hover:border-red-300 active:scale-95 transition-all duration-150"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
