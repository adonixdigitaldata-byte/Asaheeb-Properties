"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import PhoneInputWithCountry from "@/components/ui/PhoneInputWithCountry";
import { validatePhoneNumber } from "@/data/countriesData";

const BUDGET_TIERS = [
  { value: "< SAR 500K", en: "Under SAR 500K", ar: "أقل من 500 ألف ر.س" },
  { value: "SAR 500K – 1M", en: "SAR 500K – 1M", ar: "500 ألف – 1 مليون ر.س" },
  { value: "SAR 1M – 2M", en: "SAR 1M – 2M", ar: "1 – 2 مليون ر.س" },
  { value: "SAR 2M – 5M", en: "SAR 2M – 5M", ar: "2 – 5 مليون ر.س" },
  { value: "SAR 5M+", en: "SAR 5M+", ar: "+5 مليون ر.س" },
];

const INVESTMENT_PURPOSES = [
  { value: "End Use", en: "End Use (Residential)", ar: "سكن شخصي" },
  { value: "Investment", en: "Investment (ROI / Capital)", ar: "استثمار عقاري" },
];

const PLANNING_TIMELINES = [
  { value: "Immediately", en: "Immediately", ar: "فوراً" },
  { value: "Within a Month", en: "Within a Month", ar: "خلال شهر" },
  { value: "1 to 3 Months", en: "1 to 3 Months", ar: "من 1 إلى 3 أشهر" },
  { value: "> 3 Months", en: "> 3 Months", ar: "أكثر من 3 أشهر" },
];

export default function EoiLandingClient() {
  const { lang, setLang } = useLanguage();
  const isAr = lang === "ar";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [budgetTier, setBudgetTier] = useState("SAR 500K – 1M");
  const [investmentPurpose, setInvestmentPurpose] = useState<"End Use" | "Investment">("Investment");
  const [planningTimeline, setPlanningTimeline] = useState("Immediately");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!name.trim()) {
      setErrorMsg(isAr ? "يرجى إدخال الاسم الكامل" : "Please enter your full name");
      return;
    }

    const phoneValidation = validatePhoneNumber(phone);
    if (!phoneValidation.isValid) {
      setErrorMsg(
        isAr
          ? phoneValidation.errorMessageAr || "يرجى إدخال رقم هاتف صحيح للدولة المحددة"
          : phoneValidation.errorMessageEn || "Please enter a valid phone number for the selected country"
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const formattedPhone = phoneValidation.formattedInternational || phone.trim();
      const response = await fetch("/api/leads/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: formattedPhone,
          email: email.trim() || undefined,
          budget: budgetTier,
          budget_tier: budgetTier,
          investment_purpose: investmentPurpose,
          planning_timeline: planningTimeline,
          interest: `EOI Form — ${investmentPurpose} (${planningTimeline})`,
          source: "EOI_FORM",
          form_type: "Standalone EOI Landing Page",
          notes: `Purpose: ${investmentPurpose} | Timeline: ${planningTimeline} | Budget: ${budgetTier}`,
          skipEmail: true,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data?.success) {
        throw new Error(data?.error || "Submission failed");
      }

      setIsSubmitted(true);
    } catch (err: any) {
      console.error("EOI form submission error:", err);
      setErrorMsg(
        isAr
          ? "حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى."
          : "Unable to submit your registration right now. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main
      dir={isAr ? "rtl" : "ltr"}
      className="min-h-screen bg-[#12130F] text-[#E8DFCE] flex flex-col justify-between selection:bg-[#B8873B]/30 selection:text-[#E8DFCE]"
    >
      {/* Subtle Ambient Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute -top-40 left-1/2 -translate-x-1/2 w-[720px] h-[420px] rounded-full opacity-20 blur-[120px]"
          style={{ background: "radial-gradient(circle, #B8873B 0%, transparent 70%)" }}
        />
      </div>

      {/* Minimal Standalone Top Bar (No Website Navigation) */}
      <header className="relative z-10 w-full border-b border-[rgba(184,135,59,0.16)] bg-[#12130F]/80 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 h-16 sm:h-20 flex items-center justify-between">
          <div className="relative h-10 sm:h-12 w-36 sm:w-48 overflow-hidden select-none">
            <Image
              src="/images/asaheeb-horizontal-logo.webp"
              alt={isAr ? "شركة صهيب العقارية" : "Asaheeb Real Estate"}
              fill
              unoptimized
              priority
              className="object-contain object-left rtl:object-right"
            />
          </div>

          <button
            type="button"
            onClick={() => setLang(isAr ? "en" : "ar")}
            className="px-3.5 py-1.5 text-xs font-mono tracking-wider uppercase border border-[rgba(184,135,59,0.35)] text-[#B8873B] hover:bg-[#B8873B]/10 transition-colors cursor-pointer"
          >
            {isAr ? "English" : "العربية"}
          </button>
        </div>
      </header>

      {/* Main Centered EOI Form Card */}
      <section className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-10 sm:py-14">
        <div className="w-full max-w-2xl bg-[#171813]/95 border border-[rgba(184,135,59,0.28)] shadow-[0_24px_80px_rgba(0,0,0,0.65)] p-6 sm:p-10">
          {!isSubmitted ? (
            <>
              <div className="mb-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 border border-[rgba(184,135,59,0.35)] bg-[#B8873B]/10 text-[#B8873B] text-[11px] font-mono uppercase tracking-[0.2em]">
                  {isAr ? "تسجيل إبداء الاهتمام" : "Expression of Interest"}
                </div>
                <h1 className="font-display text-2xl sm:text-4xl text-[#E8DFCE] leading-tight mb-3">
                  {isAr
                    ? "سجل اهتمامك العقاري مع صهيب"
                    : "Register Your Property Interest"}
                </h1>
                <p className="font-sans text-sm text-[#8C8477] leading-relaxed">
                  {isAr
                    ? "أكمل النموذج أدناه وسيتواصل معك مستشارنا العقاري المختص لتقديم الفرص الأنسب لمتطلباتك."
                    : "Complete the brief form below and a dedicated Asaheeb advisor will reach out with tailored opportunities matching your goals."}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#B8873B] mb-2">
                    {isAr ? "الاسم الكامل *" : "Full Name *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isAr ? "أدخل اسمك الكامل" : "Enter your full name"}
                    className="w-full px-4 py-3 text-sm bg-[#12130F] border border-[rgba(255,255,255,0.12)] focus:border-[#B8873B] text-[#E8DFCE] placeholder-[#8C8477]/60 outline-none transition-colors"
                  />
                </div>

                {/* Phone Number */}
                <div>
                  <PhoneInputWithCountry
                    value={phone}
                    onChange={(val) => setPhone(val)}
                    label={isAr ? "رقم الجوال *" : "Phone Number *"}
                    isAr={isAr}
                    required
                  />
                </div>

                {/* Email (Optional) */}
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#B8873B] mb-2">
                    {isAr ? "البريد الإلكتروني (اختياري)" : "Email Address (Optional)"}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isAr ? "name@example.com" : "name@example.com"}
                    dir="ltr"
                    className="w-full px-4 py-3 text-sm bg-[#12130F] border border-[rgba(255,255,255,0.12)] focus:border-[#B8873B] text-[#E8DFCE] placeholder-[#8C8477]/60 outline-none transition-colors"
                  />
                </div>

                {/* Investment Purpose */}
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#B8873B] mb-2.5">
                    {isAr ? "الغرض من الشراء *" : "Purpose of Purchase *"}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {INVESTMENT_PURPOSES.map((item) => {
                      const active = investmentPurpose === item.value;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() =>
                            setInvestmentPurpose(item.value as "End Use" | "Investment")
                          }
                          className={`px-4 py-3 text-sm font-sans border text-center transition-all cursor-pointer ${
                            active
                              ? "border-[#B8873B] bg-[#B8873B]/15 text-[#E8DFCE] font-medium"
                              : "border-[rgba(255,255,255,0.12)] bg-[#12130F] text-[#8C8477] hover:border-[rgba(184,135,59,0.4)]"
                          }`}
                        >
                          {isAr ? item.ar : item.en}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Budget Tier */}
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#B8873B] mb-2.5">
                    {isAr ? "نطاق الميزانية *" : "Budget Tier *"}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {BUDGET_TIERS.map((tier) => {
                      const active = budgetTier === tier.value;
                      return (
                        <button
                          key={tier.value}
                          type="button"
                          onClick={() => setBudgetTier(tier.value)}
                          className={`px-3 py-2.5 text-xs sm:text-sm font-sans border text-center transition-all cursor-pointer ${
                            active
                              ? "border-[#B8873B] bg-[#B8873B]/15 text-[#E8DFCE] font-medium"
                              : "border-[rgba(255,255,255,0.12)] bg-[#12130F] text-[#8C8477] hover:border-[rgba(184,135,59,0.4)]"
                          }`}
                        >
                          {isAr ? tier.ar : tier.en}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Planning Timeline */}
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#B8873B] mb-2.5">
                    {isAr ? "متى تخطط للشراء؟ *" : "Planning Timeline *"}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {PLANNING_TIMELINES.map((item) => {
                      const active = planningTimeline === item.value;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setPlanningTimeline(item.value)}
                          className={`px-3 py-2.5 text-xs sm:text-sm font-sans border text-center transition-all cursor-pointer ${
                            active
                              ? "border-[#B8873B] bg-[#B8873B]/15 text-[#E8DFCE] font-medium"
                              : "border-[rgba(255,255,255,0.12)] bg-[#12130F] text-[#8C8477] hover:border-[rgba(184,135,59,0.4)]"
                          }`}
                        >
                          {isAr ? item.ar : item.en}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3.5 text-xs sm:text-sm bg-red-950/40 border border-red-500/40 text-red-200">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 bg-[#B8873B] hover:bg-[#c8984a] disabled:opacity-60 text-[#12130F] font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
                >
                  {isSubmitting
                    ? isAr
                      ? "جاري التسجيل..."
                      : "Submitting..."
                    : isAr
                    ? "تأكيد إبداء الاهتمام"
                    : "Submit Expression of Interest"}
                </button>
              </form>
            </>
          ) : (
            /* Post-Submission Confirmation with Direct Redirect to Projects */
            <div className="text-center py-6 sm:py-10 space-y-6">
              <div className="w-14 h-14 mx-auto flex items-center justify-center border border-[#B8873B] bg-[#B8873B]/15 text-[#B8873B] text-2xl">
                ✓
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-2xl sm:text-3xl text-[#E8DFCE]">
                  {isAr ? "تم استلام تسجيلك بنجاح" : "Registration Received"}
                </h2>
                <p className="font-sans text-sm text-[#8C8477] max-w-md mx-auto leading-relaxed">
                  {isAr
                    ? "شكراً لتواصلك مع صهيب العقارية. سيتواصل معك مستشارنا العقاري المختص قريباً."
                    : "Thank you for registering with Asaheeb Real Estate. Your dedicated advisor will reach out to you shortly."}
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/projects"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#B8873B] hover:bg-[#c8984a] text-[#12130F] font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] transition-colors"
                >
                  {isAr ? "استعرض المشاريع المتاحة" : "Explore Our Projects"}
                  <span>{isAr ? "←" : "→"}</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Subtle Bottom Strip with Projects Redirect Button */}
      <footer className="relative z-10 border-t border-[rgba(184,135,59,0.14)] bg-[#12130F]/90 py-5 px-5">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8C8477]">
          <span>
            © {new Date().getFullYear()}{" "}
            {isAr ? "شركة صهيب العقارية" : "Asaheeb Real Estate"}
          </span>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 px-4 py-2 border border-[rgba(184,135,59,0.4)] text-[#B8873B] hover:bg-[#B8873B]/10 font-mono text-[11px] uppercase tracking-wider transition-colors"
          >
            {isAr ? "تصفح المشاريع" : "Explore Projects"}
            <span>{isAr ? "←" : "→"}</span>
          </Link>
        </div>
      </footer>
    </main>
  );
}
