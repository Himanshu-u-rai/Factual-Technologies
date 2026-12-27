'use client';

import { useState, useRef, useEffect, useId } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Button from "@/components/ui/Button";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import DecryptedText from "@/components/ui/DecryptedText";
import FaqList from "@/components/ui/FaqList";
import { FormAlert, Input, Textarea } from "@/components/ui/FormControls";
import SpotlightCard from "@/components/ui/SpotlightCard";
import {
  ClipReveal,
  EASE_ARCHITECTURAL,
  StaggerItem,
  StaggerGroup,
} from "@/components/motion-primitives";
import { siteConfig as defaultSiteConfig } from "@/lib/data";
import { addInquiry } from "@/lib/admin-store";
import { useSiteContent } from "@/lib/site-store";
import {
  PiArrowUpRightBold as ArrowUpRight,
  PiCalendarBlankDuotone as Calendar,
  PiCheckCircleDuotone as CheckCircle,
  PiClockDuotone as Clock,
  PiCopyDuotone as Copy,
  PiEnvelopeDuotone as Mail,
  PiMapPinDuotone as MapPin,
  PiShieldCheckDuotone as Shield,
  PiWarningCircleDuotone as AlertCircle,
} from "react-icons/pi";

const ENGAGEMENT_TOPICS = [
  "Custom Software",
  "System Audit",
  "SaaS & AI",
  "Product Demo",
] as const;

const TARGET_TIMELINES = [
  "Immediate",
  "Within 30 days",
  "Next quarter",
  "Exploratory",
] as const;

function splitHeadlineAccent(title: string): { lead: string; accent: string } {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length < 4) {
    return { lead: title.trim(), accent: "" };
  }
  return {
    lead: words.slice(0, -2).join(" "),
    accent: words.slice(-2).join(" "),
  };
}

type SubmissionState =
  | { status: "editing" }
  | { status: "submitting" }
  | { status: "submitted"; submittedName: string }
  | { status: "error"; message: string };

interface FormErrors {
  name?: string;
  email?: string;
  company?: string;
  message?: string;
  consent?: string;
}

export default function ContactPage({
  productName,
  initialMessage = "",
}: {
  productName?: string;
  initialMessage?: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const topicGroupId = useId();
  const timelineGroupId = useId();
  const { content } = useSiteContent();
  const legal = content.legal;
  const requireConsent = legal?.requireFormConsent !== false;
  const contact = content.contactPage || {
    heroBadge: "",
    heroTitle: "Tell us what you are building",
    heroSubtitle:
      "Share your technical goals, timeline, and stack. An engineering partner will reply within four business hours.",
    officeAddress: defaultSiteConfig.address,
    phone: defaultSiteConfig.phone,
    email: defaultSiteConfig.email,
    businessHours: "Monday - Friday, 10:00 AM - 7:00 PM IST",
    responseTime: "Within 4 business hours",
    faqs: [],
  };

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    message: initialMessage,
  });
  const [selectedTopic, setSelectedTopic] = useState<string>(
    productName ? "Product Demo" : ENGAGEMENT_TOPICS[0]
  );
  const [selectedTimeline, setSelectedTimeline] = useState<string>("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);

  const timelineSteps = contact.timeline ?? [];
  const contactFaqs = contact.faqs && contact.faqs.length > 0 ? contact.faqs : [];

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submission, setSubmission] = useState<SubmissionState>({ status: "editing" });
  const mountedRef = useRef(true);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const validateField = (name: string, value: string): string | undefined => {
    switch (name) {
      case "name":
        if (!value.trim()) return "Please enter your full name (minimum 2 characters).";
        if (value.trim().length < 2) return "Name must be at least 2 characters.";
        return undefined;
      case "email":
        if (!value.trim()) return "Please enter your work email so we can reply.";
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value.trim())) {
          return "Please enter a valid email format, e.g. name@company.com.";
        }
        return undefined;
      case "message":
        if (!value.trim()) return "Please summarize your project goals or technical requirements.";
        if (value.trim().length < 10) {
          return "Please provide at least 10 characters describing your project.";
        }
        return undefined;
      default:
        return undefined;
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (touched[name]) {
      const errorMsg = validateField(name, value);
      setErrors((prev) => ({
        ...prev,
        [name]: errorMsg,
      }));
    }
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const errorMsg = validateField(name, value);
    setErrors((prev) => ({
      ...prev,
      [name]: errorMsg,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submission.status === "submitting") return;

    const nameError = validateField("name", formData.name);
    const emailError = validateField("email", formData.email);
    const messageError = validateField("message", formData.message);
    const consentError =
      requireConsent && !consentAccepted
        ? "Please accept the Privacy Notice and Terms of Service to submit."
        : undefined;

    if (nameError || emailError || messageError || consentError) {
      setErrors({
        name: nameError,
        email: emailError,
        message: messageError,
        consent: consentError,
      });
      setTouched({
        name: true,
        email: true,
        message: true,
        consent: true,
      });
      return;
    }

    const formattedPrefixParts = [
      selectedTopic ? `Focus: ${selectedTopic}` : "",
      selectedTimeline ? `Timeline: ${selectedTimeline}` : "",
    ].filter(Boolean);
    const enrichedMessage =
      formattedPrefixParts.length > 0
        ? `[${formattedPrefixParts.join(" | ")}]\n\n${formData.message.trim()}`
        : formData.message;

    setSubmission({ status: "submitting" });
    try {
      await addInquiry({
        name: formData.name,
        email: formData.email,
        company: formData.company ? formData.company.trim() : undefined,
        message: enrichedMessage,
        consentAccepted: requireConsent ? consentAccepted : true,
        consentVersion: legal?.policyVersion || "2026.1",
      });
      if (!mountedRef.current) return;
      setErrors({});
      setSubmission({ status: "submitted", submittedName: formData.name });
    } catch (err) {
      console.error("Failed to record inquiry:", err);
      if (!mountedRef.current) return;
      setSubmission({
        status: "error",
        message:
          err instanceof Error && err.message
            ? err.message
            : "Unable to record your inquiry right now. Please try again or email us directly.",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      company: "",
      message: "",
    });
    setSelectedTopic(productName ? "Product Demo" : ENGAGEMENT_TOPICS[0]);
    setSelectedTimeline("");
    setConsentAccepted(false);
    setErrors({});
    setTouched({});
    setSubmission({ status: "editing" });
  };

  const contactEmail = contact.email || defaultSiteConfig.email;
  const officeAddress = contact.officeAddress || defaultSiteConfig.address;
  const businessHours =
    contact.businessHours || "Monday - Friday, 10:00 AM - 7:00 PM IST";
  const responseTime = contact.responseTime || "Within 4 business hours";

  const handleCopyEmail = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(contactEmail);
      if (!mountedRef.current) return;
      setCopiedEmail(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        if (mountedRef.current) setCopiedEmail(false);
      }, 2200);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  const rawHeroTitle = productName
    ? `Discuss ${productName} for your business`
    : contact.heroTitle || "Tell us what you are building";
  const { lead: heroLead, accent: heroAccent } = splitHeadlineAccent(rawHeroTitle);
  const badgeText = contact.heroBadge?.trim() || "RESPONSE SLA · UNDER 4 BUSINESS HRS";

  return (
    <div className="w-full overflow-x-clip bg-transparent text-slate-900">
      {/* 1. ARCHITECTURAL INTERACTIVE WORKSPACE: SPOTLIGHT CHANNELS + SCOPED FORM */}
      <section className="relative pt-28 pb-16 sm:pt-36 sm:pb-24 bg-[#F8FAFC]/70 border-b border-slate-200/80 overflow-x-clip">
        <div className="relative z-10 max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Contact" },
            ]}
            className="mb-6"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 xl:gap-16 items-start">
            {/* Left Sticky Rail: Kinetic Hero + Spacious Dark SpotlightCard */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-7 min-w-0">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-white/95 backdrop-blur-sm px-4 py-1.5 text-xs font-semibold tracking-wide text-slate-800 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
                  <span
                    className="h-2 w-2 rounded-full bg-blue-600 shrink-0"
                    aria-hidden="true"
                  />
                  <DecryptedText
                    text={badgeText}
                    speed={28}
                    maxIterations={10}
                    className="text-xs font-medium tracking-[0.01em] text-slate-700"
                  />
                </div>

                {prefersReduced ? (
                  <h1 className="font-display text-4xl sm:text-5xl lg:text-[50px] font-semibold tracking-tight text-slate-950 leading-[1.06] [text-wrap:balance]">
                    {productName ? (
                      rawHeroTitle
                    ) : (
                      <>
                        {heroLead}
                        {heroAccent ? (
                          <>
                            {" "}
                            <span className="text-blue-600">{heroAccent}</span>
                          </>
                        ) : null}
                      </>
                    )}
                  </h1>
                ) : (
                  <ClipReveal immediate duration={0.6}>
                    <h1 className="font-display text-4xl sm:text-5xl lg:text-[50px] font-semibold tracking-tight text-slate-950 leading-[1.06] [text-wrap:balance]">
                      {productName ? (
                        rawHeroTitle
                      ) : (
                        <>
                          {heroLead}
                          {heroAccent ? (
                            <>
                              {" "}
                              <span className="text-blue-600">{heroAccent}</span>
                            </>
                          ) : null}
                        </>
                      )}
                    </h1>
                  </ClipReveal>
                )}

                <p className="font-sans text-base sm:text-lg leading-relaxed text-slate-600 max-w-lg [text-wrap:pretty]">
                  {productName
                    ? "Tell us about your locations, current process and the workflows you need. Request a product walkthrough and discuss setup requirements."
                    : contact.heroSubtitle ||
                      "Share your technical goals, timeline, and stack. An engineering partner will reply within four business hours."}
                </p>
              </div>

              {/* Dark Obsidian ReactBits SpotlightCard — Direct Channels & SLA */}
              <SpotlightCard
                tone="dark"
                spotlightColor="rgba(56, 189, 248, 0.16)"
                spotlightSize={320}
                className="bg-[#050814] border-slate-800/90 p-6 sm:p-8 shadow-[0_24px_60px_-24px_rgba(5,8,20,0.45)]"
              >
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="relative w-16 h-12 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-white/15">
                      <Image
                        src="/images/architecture-board.jpg"
                        alt="System scoping table with hand-drawn flow diagrams and laptop"
                        fill
                        loading="eager"
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <h2 className="font-display text-lg font-medium text-white tracking-tight">
                        Direct Channels &amp; SLA
                      </h2>
                      <p className="text-sm text-slate-300 leading-snug">
                        Correspond straight with engineers scoping and shipping the work.
                      </p>
                    </div>
                  </div>

                  {/* Dedicated Full-Width Direct Email Card with One-Click Copy */}
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-300 inline-flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" aria-hidden="true" />
                        <span>Direct Email</span>
                      </div>
                      <a
                        href={`mailto:${contactEmail}`}
                        className="mt-1 block text-[13px] sm:text-base font-medium text-white hover:text-blue-300 underline underline-offset-4 decoration-white/25 hover:decoration-blue-300 transition-colors break-words"
                      >
                        {contactEmail}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label={copiedEmail ? "Email copied to clipboard" : "Copy email address"}
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 hover:bg-white/15 px-3 py-2 text-xs font-medium text-white transition-colors cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-blue-300 shrink-0" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Clean Two-Column Specs + Uncramped Full-Width Working Hours */}
                  <dl className="space-y-4 text-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <dt className="text-xs font-medium text-slate-300 inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-blue-400 shrink-0" aria-hidden="true" />
                          <span>Response SLA</span>
                        </dt>
                        <dd className="font-semibold text-blue-300">
                          {responseTime}
                        </dd>
                      </div>

                      <div className="space-y-1">
                        <dt className="text-xs font-medium text-slate-300 inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0" aria-hidden="true" />
                          <span>Engineering Base</span>
                        </dt>
                        <dd className="text-slate-100">{officeAddress}</dd>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10 space-y-1">
                      <dt className="text-xs font-medium text-slate-300">Working Hours</dt>
                      <dd className="text-slate-100">{businessHours}</dd>
                    </div>
                  </dl>

                  <div className="pt-4 border-t border-white/10 flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-200">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
                      <span>Engineering partner reply</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Shield className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
                      <span>Mutual NDA before repo review</span>
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            </div>

            {/* Right Wide Interactive Inquiry Surface (ReactBits SpotlightCard) */}
            <div className="lg:col-span-7 min-w-0">
              <SpotlightCard
                id="inquiry-form"
                tone="light"
                spotlightColor="rgba(37, 99, 235, 0.08)"
                spotlightSize={420}
                className="scroll-mt-28 p-6 sm:p-9 lg:p-11 border-slate-200/90 shadow-[0_24px_64px_-28px_rgba(15,23,42,0.14)]"
              >
                <div className="mb-7 pb-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
                      {productName ? `Enquire about ${productName}` : "Send a Message"}
                    </h2>
                    <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-[54ch] leading-[1.6] [text-wrap:pretty]">
                      {productName
                        ? "Share your business requirements and the workflows you would like demonstrated."
                        : "Select what you are scoping, then outline your architecture goals and timeline."}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200/80 px-3 py-1 text-xs font-medium text-slate-700 shrink-0 self-start sm:self-auto">
                    <Shield className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
                    <span>DPDP Protected</span>
                  </span>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  {submission.status === "submitted" ? (
                    <motion.div
                      key="contact-submitted"
                      initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
                      transition={{
                        duration: prefersReduced ? 0 : 0.3,
                        ease: EASE_ARCHITECTURAL,
                      }}
                      className="rounded-2xl bg-slate-50 border border-slate-200/80 p-6 sm:p-8 space-y-6"
                    >
                      <div className="space-y-2">
                        <h3 className="font-display text-2xl font-medium text-slate-950 tracking-tight">
                          Inquiry Received
                        </h3>
                        <p className="text-base text-slate-600 max-w-md leading-[1.6]">
                          Thank you, {submission.submittedName || "there"}. Your message has been sent directly to our engineering leads.
                        </p>
                      </div>

                      <div className="p-4 sm:p-5 rounded-xl bg-white border border-slate-200/80 space-y-2 max-w-lg">
                        <p className="text-sm font-semibold text-slate-900">
                          What happens next
                        </p>
                        <ul className="text-sm text-slate-600 space-y-1.5 list-disc list-inside">
                          <li>
                            An engineering lead reviews your message ({responseTime}).
                          </li>
                          <li>We schedule an introductory 30-minute scoping call.</li>
                          <li>You receive a written roadmap and team structure.</li>
                        </ul>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                        <Button
                          variant="outline"
                          size="md"
                          onClick={resetForm}
                          className="w-full sm:w-auto"
                        >
                          Send Another Inquiry
                        </Button>
                        <Button
                          href="/work"
                          variant="secondary"
                          size="md"
                          className="w-full sm:w-auto"
                        >
                          See case studies
                        </Button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="contact-form"
                      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                      transition={{
                        duration: prefersReduced ? 0 : 0.25,
                        ease: EASE_ARCHITECTURAL,
                      }}
                      onSubmit={handleSubmit}
                      className="space-y-6"
                      noValidate
                    >
                      {/* Interactive Engagement Focus Selector */}
                      <div className="space-y-2.5">
                        <span className="block text-sm font-medium text-slate-800">
                          Engagement Focus
                        </span>
                        <div
                          role="radiogroup"
                          aria-label="Engagement Focus"
                          className="flex flex-wrap gap-2"
                        >
                          {ENGAGEMENT_TOPICS.map((topic) => {
                            const active = selectedTopic === topic;
                            return (
                              <button
                                key={topic}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() => setSelectedTopic(topic)}
                                className={`relative px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                                  active
                                    ? "text-white border-slate-950"
                                    : "text-slate-700 bg-slate-50/80 border-slate-200 hover:border-slate-300 hover:bg-slate-100"
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId={topicGroupId}
                                    transition={
                                      prefersReduced
                                        ? { duration: 0 }
                                        : { type: "spring", stiffness: 420, damping: 32 }
                                    }
                                    className="absolute inset-0 rounded-xl bg-slate-950"
                                    aria-hidden="true"
                                  />
                                )}
                                <span className="relative z-10">{topic}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                        {/* Name Field */}
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label
                              htmlFor="name"
                              className="block text-sm font-medium text-slate-800"
                            >
                              Full Name <span className="text-blue-600">*</span>
                            </label>
                            {touched.name && errors.name && (
                              <span className="text-xs text-rose-600 flex items-center gap-1 font-medium">
                                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                Required
                              </span>
                            )}
                          </div>
                          <Input
                            type="text"
                            id="name"
                            name="name"
                            required
                            hasError={Boolean(touched.name && errors.name)}
                            value={formData.name}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="e.g. Elena Rostova"
                          />
                        </div>

                        {/* Email Field */}
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label
                              htmlFor="email"
                              className="block text-sm font-medium text-slate-800"
                            >
                              Work Email <span className="text-blue-600">*</span>
                            </label>
                            {touched.email && errors.email && (
                              <span className="text-xs text-rose-600 flex items-center gap-1 font-medium">
                                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                Invalid
                              </span>
                            )}
                          </div>
                          <Input
                            type="email"
                            id="email"
                            name="email"
                            required
                            hasError={Boolean(touched.email && errors.email)}
                            value={formData.email}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="name@company.com"
                          />
                        </div>
                      </div>

                      {/* Company Field */}
                      <div>
                        <label
                          htmlFor="company"
                          className="block text-sm font-medium text-slate-800 mb-1.5"
                        >
                          Company / Organization
                        </label>
                        <Input
                          type="text"
                          id="company"
                          name="company"
                          value={formData.company}
                          onChange={handleChange}
                          placeholder="e.g. Vanguard Systems"
                        />
                      </div>

                      {/* Interactive Target Start Chips */}
                      <div className="space-y-2.5">
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-800">
                          <Calendar className="w-4 h-4 text-slate-500" aria-hidden="true" />
                          <span>Target Timeline</span>
                          <span className="text-xs font-normal text-slate-500">(Optional)</span>
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {TARGET_TIMELINES.map((item) => {
                            const active = selectedTimeline === item;
                            return (
                              <button
                                key={item}
                                type="button"
                                aria-pressed={active}
                                onClick={() =>
                                  setSelectedTimeline((prev) => (prev === item ? "" : item))
                                }
                                className={`relative px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                                  active
                                    ? "text-blue-700 border-blue-200"
                                    : "text-slate-700 bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId={timelineGroupId}
                                    transition={
                                      prefersReduced
                                        ? { duration: 0 }
                                        : { type: "spring", stiffness: 420, damping: 32 }
                                    }
                                    className="absolute inset-0 rounded-xl bg-blue-50"
                                    aria-hidden="true"
                                  />
                                )}
                                <span className="relative z-10">{item}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Message Field */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor="message"
                            className="block text-sm font-medium text-slate-800"
                          >
                            Project Scope &amp; Details <span className="text-blue-600">*</span>
                          </label>
                          {touched.message && errors.message && (
                            <span className="text-xs text-rose-600 flex items-center gap-1 font-medium">
                              <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              Required
                            </span>
                          )}
                        </div>
                        <Textarea
                          id="message"
                          name="message"
                          rows={5}
                          required
                          hasError={Boolean(touched.message && errors.message)}
                          value={formData.message}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="Briefly describe your current architecture, timeline, and goals..."
                        />
                        <AnimatePresence initial={false}>
                          {touched.message && errors.message && (
                            <motion.p
                              initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={prefersReduced ? undefined : { height: 0, opacity: 0 }}
                              transition={{
                                duration: prefersReduced ? 0 : 0.22,
                                ease: EASE_ARCHITECTURAL,
                              }}
                              className="overflow-hidden mt-1.5 flex items-center gap-1.5 text-xs text-rose-600"
                            >
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{errors.message}</span>
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>

                      {requireConsent && (
                        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 sm:p-5 space-y-3">
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            <span className="font-semibold text-slate-900">
                              Data Notice (DPDP Act):
                            </span>{" "}
                            We collect your name, work email, organization, and message strictly to evaluate your inquiry and respond. Read our{" "}
                            <Link
                              href="/privacy"
                              className="underline underline-offset-2 text-slate-900 hover:text-blue-600"
                            >
                              Privacy Notice
                            </Link>{" "}
                            and{" "}
                            <Link
                              href="/terms"
                              className="underline underline-offset-2 text-slate-900 hover:text-blue-600"
                            >
                              Terms of Service
                            </Link>
                            .
                          </p>
                          <label className="flex items-start gap-2.5 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              id="dpdp-consent"
                              checked={consentAccepted}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setConsentAccepted(checked);
                                setTouched((prev) => ({ ...prev, consent: true }));
                                setErrors((prev) => ({
                                  ...prev,
                                  consent: checked
                                    ? undefined
                                    : "Please accept the Privacy Notice and Terms of Service to submit.",
                                }));
                              }}
                              className="mt-1 h-4 w-4 rounded border-slate-300 text-slate-950 focus:ring-slate-950 shrink-0 cursor-pointer"
                            />
                            <span className="text-xs sm:text-sm font-medium text-slate-800 leading-snug">
                              {legal?.formConsentLabel ||
                                "I have read the Privacy Notice and accept the Terms of Service, and consent to processing my inquiry details to respond to my request."}
                            </span>
                          </label>
                          <AnimatePresence initial={false}>
                            {touched.consent && errors.consent && (
                              <motion.p
                                initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={prefersReduced ? undefined : { height: 0, opacity: 0 }}
                                transition={{
                                  duration: prefersReduced ? 0 : 0.22,
                                  ease: EASE_ARCHITECTURAL,
                                }}
                                className="overflow-hidden flex items-center gap-1.5 text-xs text-rose-600 font-medium"
                              >
                                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span>{errors.consent}</span>
                              </motion.p>
                            )}
                          </AnimatePresence>
                        </div>
                      )}

                      <AnimatePresence initial={false}>
                        {submission.status === "error" && (
                          <motion.div
                            initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={prefersReduced ? undefined : { height: 0, opacity: 0 }}
                            transition={{
                              duration: prefersReduced ? 0 : 0.24,
                              ease: EASE_ARCHITECTURAL,
                            }}
                            className="overflow-hidden"
                          >
                            <FormAlert variant="error">
                              {submission.message}
                            </FormAlert>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="pt-1">
                        <Button
                          type="submit"
                          variant="primary"
                          size="lg"
                          disabled={submission.status === "submitting"}
                          className="w-full justify-center min-h-[50px]"
                        >
                          {submission.status === "submitting" ? "Sending..." : "Send message"}
                        </Button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </SpotlightCard>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HORIZONTAL DELIVERY ROADMAP: WHAT HAPPENS NEXT */}
      {timelineSteps.length > 0 && (
        <section className="py-16 sm:py-24 bg-transparent border-b border-slate-200/80">
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-10 sm:space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-mono font-medium tracking-[0.01em] text-blue-600">
                  Clear Handoff
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950">
                  What Happens Next
                </h2>
              </div>
              <p className="text-sm sm:text-base text-slate-600 max-w-md leading-relaxed">
                Three structured checkpoints from first inquiry to written engineering roadmap.
              </p>
            </div>

            <StaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {timelineSteps.map((step) => (
                <StaggerItem key={step.id} className="h-full">
                  <SpotlightCard
                    tone="light"
                    spotlightColor="rgba(37, 99, 235, 0.1)"
                    spotlightSize={300}
                    className="h-full p-6 sm:p-8 flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-xs font-mono font-semibold text-blue-700">
                          {step.phase}
                        </span>
                        <span className="text-xs font-mono text-slate-600">
                          {step.timeframe}
                        </span>
                      </div>

                      <h3 className="font-display text-xl font-semibold text-slate-950 tracking-tight">
                        {step.title}
                      </h3>

                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </SpotlightCard>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      {/* 3. FULL-WIDTH ENGAGEMENT QUESTIONS */}
      {contactFaqs.length > 0 && (
        <section className="py-16 sm:py-24 bg-[#F8FAFC]/70">
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-4 space-y-4">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950">
                  Engagement Questions
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-sm">
                  Answers on onboarding timing, NDAs, and team location.
                </p>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors pt-1"
                >
                  <span>Explore delivery capabilities</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>

              <div className="lg:col-span-8 min-w-0">
                <FaqList faqs={contactFaqs} surface="card" defaultOpenFirst />
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
