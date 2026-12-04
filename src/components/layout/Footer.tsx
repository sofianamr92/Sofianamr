import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, Loader2, MessageCircle, Phone, Send } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { BRAND_IDENTITY, NAV_ITEMS } from '../../data/navigation';
import { CHANNELS } from '../../data/channels';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { buildQuickFooterInquiryPayload, sanitizeInquiryId } from '../../utils/portfolioLogic';
import { RevealBlock } from '../animations/MotionPrimitives';
import type { ContactFormPayload } from '../../types/portfolio';

export const Footer: React.FC = () => {
  const { lang, t } = useLanguage();
  const { showToast } = useToast();
  const activeChannels = CHANNELS.filter((ch) => ch.status === 'active' && ch.url);

  const [quickName, setQuickName] = useState('');
  const [quickEmail, setQuickEmail] = useState('');
  const [quickPhone, setQuickPhone] = useState('');
  const [quickMessage, setQuickMessage] = useState('');
  const [quickErrors, setQuickErrors] = useState<
    Partial<Record<keyof ContactFormPayload, string>>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);

    const { payload, validation } = buildQuickFooterInquiryPayload({
      name: quickName,
      email: quickEmail,
      phone: quickPhone,
      message: quickMessage,
      lang,
    });

    if (!validation.valid) {
      const nextErrors: Partial<Record<keyof ContactFormPayload, string>> = {};
      (Object.keys(validation.errors) as (keyof ContactFormPayload)[]).forEach((key) => {
        const msg = validation.errors[key];
        if (msg) nextErrors[key] = t(msg);
      });
      setQuickErrors(nextErrors);
      return;
    }

    setQuickErrors({});
    setSubmitting(true);

    const inquiryId = sanitizeInquiryId(
      `ftr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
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
          en: 'Message delivered successfully.',
          ar: 'تم الإرسال بنجاح.',
        }),
        'success'
      );
      setQuickName('');
      setQuickEmail('');
      setQuickPhone('');
      setQuickMessage('');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `inquiries/${inquiryId}`);
      } catch {
        setSubmitError(
          t({
            en: 'Unable to send right now. Please message directly on WhatsApp.',
            ar: 'تعذر الإرسال حالياً. يمكنك التواصل مباشرة عبر واتساب.',
          })
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#1A1A1A] text-[#F7F3EC] border-t border-[#F7F3EC]/10">
      <RevealBlock className="max-w-[1360px] mx-auto px-4 sm:px-6 py-14 sm:py-16 md:py-20" y={12}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-10 pb-10 sm:pb-12 border-b border-[#F7F3EC]/12">
          <div className="md:col-span-4 space-y-3 sm:space-y-4">
            <div className="text-xl sm:text-2xl font-bold tracking-tight">
              {lang === 'ar' ? BRAND_IDENTITY.nameAr : BRAND_IDENTITY.nameEn}
            </div>
            <p className="text-xs sm:text-sm text-[#8A8378] max-w-sm leading-relaxed">
              {t(BRAND_IDENTITY.positioning)}
            </p>
            <p className="text-sm sm:text-base font-medium text-[#D98E2B]">
              &ldquo;{BRAND_IDENTITY.slogan.ar}&rdquo;
            </p>
            <p className="text-xs text-[#8A8378]">
              {lang === 'ar'
                ? 'الأسواق: مصر · الأردن · الإمارات'
                : 'Markets: Egypt · Jordan · UAE'}
            </p>

            <div className="pt-2 flex flex-col gap-2">
              <a
                href={BRAND_IDENTITY.contact.phoneHref}
                className="group inline-flex items-center gap-2 text-xs sm:text-sm text-[#F7F3EC] hover:text-[#D98E2B] transition-colors duration-200 tabular-nums w-fit"
              >
                <Phone className="w-4 h-4 text-[#D98E2B]" />
                <span dir="ltr" className="editorial-underline">{BRAND_IDENTITY.contact.phoneDisplay}</span>
              </a>
              <a
                href={BRAND_IDENTITY.contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 text-xs sm:text-sm text-[#F7F3EC] hover:text-[#D98E2B] transition-colors duration-200 w-fit"
              >
                <MessageCircle className="w-4 h-4 text-[#D98E2B]" />
                <span className="editorial-underline">{lang === 'ar' ? 'مراسلة واتساب مباشرة' : 'Direct WhatsApp'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h2 className="text-xs font-semibold text-[#8A8378]">
              {lang === 'ar' ? 'الصفحات' : 'Navigation'}
            </h2>
            <ul className="grid grid-cols-2 md:grid-cols-1 gap-x-4 gap-y-2">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.path}
                    className="inline-block py-0.5 text-sm text-[#F7F3EC]/85 hover:text-[#D98E2B] [@media(hover:hover)]:hover:translate-x-0.5 [@media(hover:hover)]:rtl:hover:-translate-x-0.5 transition-all duration-200"
                  >
                    <span className="editorial-underline">{t(item.label)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h2 className="text-xs font-semibold text-[#8A8378]">
              {lang === 'ar' ? 'القنوات النشطة' : 'Channels'}
            </h2>
            <div className="flex flex-col gap-2 text-xs">
              {activeChannels.map((ch) => (
                <a
                  key={ch.id}
                  href={ch.url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1.5 text-[#F7F3EC]/80 hover:text-[#D98E2B] transition-colors duration-200 w-fit"
                >
                  <span className="editorial-underline">{t(ch.name)}</span>
                  <ArrowUpRight className="w-3 h-3 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5 [@media(hover:hover)]:rtl:group-hover:-translate-x-0.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Contact Instant Inquiry Box (inspired by Balance Agency Footer UX) */}
          <div className="md:col-span-4 rounded-2xl border border-[#F7F3EC]/12 bg-[#22201D] p-4 sm:p-5 space-y-3">
            <div className="space-y-0.5">
              <h2 className="text-xs font-semibold text-[#D98E2B]">
                {lang === 'ar' ? 'تواصل سريع' : 'Quick Contact'}
              </h2>
              <p className="text-xs text-[#8A8378]">
                {lang === 'ar'
                  ? 'أرسل رسالة فورية وسنعاود التواصل معك.'
                  : 'Drop a quick note directly from any page.'}
              </p>
            </div>

            <form onSubmit={handleQuickSubmit} noValidate className="space-y-2.5" data-testid="footer-quick-contact">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="footer-quick-name" className="sr-only">
                    {t({ en: 'Name', ar: 'الاسم' })}
                  </label>
                  <input
                    id="footer-quick-name"
                    type="text"
                    required
                    value={quickName}
                    onChange={(e) => setQuickName(e.target.value)}
                    placeholder={t({ en: 'Your Name', ar: 'الاسم' })}
                    className={`w-full min-h-[40px] px-3 py-2 rounded-lg border bg-[#1A1A1A] text-xs text-[#F7F3EC] placeholder:text-[#8A8378] focus:outline-none focus:border-[#D98E2B] ${
                      quickErrors.name ? 'border-red-400' : 'border-[#F7F3EC]/15'
                    }`}
                  />
                </div>
                <div>
                  <label htmlFor="footer-quick-email" className="sr-only">
                    {t({ en: 'Email', ar: 'البريد الإلكتروني' })}
                  </label>
                  <input
                    id="footer-quick-email"
                    type="email"
                    dir="ltr"
                    required
                    value={quickEmail}
                    onChange={(e) => setQuickEmail(e.target.value)}
                    placeholder="name@email.com"
                    className={`w-full min-h-[40px] px-3 py-2 rounded-lg border bg-[#1A1A1A] text-xs text-[#F7F3EC] placeholder:text-[#8A8378] focus:outline-none focus:border-[#D98E2B] ${
                      quickErrors.email ? 'border-red-400' : 'border-[#F7F3EC]/15'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="footer-quick-phone" className="sr-only">
                  {t({ en: 'Phone (Optional)', ar: 'رقم الهاتف (اختياري)' })}
                </label>
                <input
                  id="footer-quick-phone"
                  type="tel"
                  dir="ltr"
                  value={quickPhone}
                  onChange={(e) => setQuickPhone(e.target.value)}
                  placeholder={t({ en: 'Phone / WhatsApp (Optional)', ar: 'رقم الهاتف أو واتساب (اختياري)' })}
                  className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#F7F3EC]/15 bg-[#1A1A1A] text-xs text-[#F7F3EC] placeholder:text-[#8A8378] focus:outline-none focus:border-[#D98E2B]"
                />
              </div>

              <div>
                <label htmlFor="footer-quick-message" className="sr-only">
                  {t({ en: 'Message', ar: 'الرسالة' })}
                </label>
                <textarea
                  id="footer-quick-message"
                  rows={2}
                  required
                  value={quickMessage}
                  onChange={(e) => setQuickMessage(e.target.value)}
                  placeholder={t({ en: 'Short project note (min 10 chars)...', ar: 'ملخص سريع للمشروع (١٠ أحرف على الأقل)...' })}
                  className={`w-full px-3 py-2 rounded-lg border bg-[#1A1A1A] text-xs text-[#F7F3EC] placeholder:text-[#8A8378] focus:outline-none focus:border-[#D98E2B] resize-none ${
                    quickErrors.message ? 'border-red-400' : 'border-[#F7F3EC]/15'
                  }`}
                />
              </div>

              {(quickErrors.name || quickErrors.email || quickErrors.message || submitError) && (
                <p role="alert" className="text-[11px] text-red-300 leading-snug">
                  {submitError || quickErrors.name || quickErrors.email || quickErrors.message}
                </p>
              )}

              {submitSuccess && (
                <p role="status" className="text-[11px] text-[#D98E2B] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {t({ en: 'Message delivered. Thank you.', ar: 'تم استلام رسالتك بنجاح.' })}
                  </span>
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-sheen w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#D98E2B] text-[#1A1A1A] text-xs font-bold hover:bg-[#FFFFFF] transition-colors disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>
                  {submitting
                    ? t({ en: 'Sending...', ar: 'جاري الإرسال...' })
                    : t({ en: 'Send Quick Note', ar: 'إرسال سريع' })}
                </span>
              </button>
            </form>
          </div>
        </div>

        <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 text-xs text-[#8A8378]">
          <span>
            © {new Date().getFullYear()} {BRAND_IDENTITY.nameEn} · {BRAND_IDENTITY.nameAr}
          </span>
          <span>
            {t(BRAND_IDENTITY.experienceBadge)} · {lang === 'ar' ? 'منذ ٢٠٢٠' : 'Since 2020'}
          </span>
        </div>
      </RevealBlock>
    </footer>
  );
};
