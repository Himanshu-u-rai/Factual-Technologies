'use client';

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import Button from "@/components/ui/Button";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { FaqBand } from "@/components/ui/FaqList";
import { FormAlert, Input, Textarea } from "@/components/ui/FormControls";
import { siteConfig as defaultSiteConfig } from "@/lib/data";
import { addInquiry } from "@/lib/admin-store";
import { useSiteContent } from "@/lib/site-store";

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

type SubmissionState =
  | { status: "editing" }
  | { status: "submitting" }
  | { status: "submitted"; submittedName: string }
  | { status: "error"; message: string };

interface FormErrors {
  name?: string;
  email?: string;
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
  const { content } = useSiteContent();
  const legal = content.legal;
  const requireConsent = legal?.requireFormConsent !== false;
  const contact = content.contactPage || {
    heroBadge: "",
    heroTitle: "Tell us what you are building",
    heroSubtitle:
      "Share your goals, timeline, and stack. An engineering lead replies within 4 business hours.",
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

  const emailAddress = contact.email || defaultSiteConfig.email;
  const responseTime = contact.responseTime || "Within 4 business hours";
  const officeAddress = contact.officeAddress || defaultSiteConfig.address;
  const businessHours = contact.businessHours || "Monday - Friday, 10:00 AM - 7:00 PM IST";
  const timelineSteps = contact.timeline ?? [];
  const contactFaqs = contact.faqs && contact.faqs.length > 0 ? contact.faqs : [];

  const heroTitle = productName
    ? `Discuss ${productName} for your business.`
    : contact.heroTitle?.trim() || "Tell us what you are building.";
  const heroSubtitle =
    contact.heroSubtitle?.trim() ||
    "Share your goals, timeline, and stack. An engineering lead replies within 4 business hours.";

  const validateField = (name: string, value: string): string | undefined => {
    switch (name) {
      case "name":
        if (!value.trim()) return "Please enter your full name (minimum 2 characters).";
        if (value.trim().length < 2) return "Name must be at least 2 characters.";
        return undefined;
      case "email":
        if (!value.trim()) return "Please enter your work email so we can reply.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
          return "Please enter a valid email address.";
        }
        return undefined;
      case "message":
        if (!value.trim()) return "Please summarize your project goals or technical requirements.";
        if (value.trim().length < 10) return "Please provide at least 10 characters.";
        return undefined;
      default:
        return undefined;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (touched[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      if (!mountedRef.current) return;
      setCopiedEmail(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        if (mountedRef.current) setCopiedEmail(false);
      }, 2000);
    } catch {
      // Clipboard unavailable — mailto link remains clickable.
    }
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
      setErrors({ name: nameError, email: emailError, message: messageError, consent: consentError });
      setTouched({ name: true, email: true, message: true, consent: true });
      return;
    }

    const prefix = [
      selectedTopic ? `Focus: ${selectedTopic}` : "",
      selectedTimeline ? `Timeline: ${selectedTimeline}` : "",
    ].filter(Boolean);
    const enrichedMessage =
      prefix.length > 0 ? `[${prefix.join(" | ")}]\n\n${formData.message.trim()}` : formData.message;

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
      if (!mountedRef.current) return;
      setSubmission({
        status: "error",
        message:
          err instanceof Error && err.message
            ? err.message
            : "Unable to send your message right now. Please email us directly.",
      });
    }
  };

  const resetForm = () => {
    setFormData({ name: "", email: "", company: "", message: "" });
    setSelectedTopic(productName ? "Product Demo" : ENGAGEMENT_TOPICS[0]);
    setSelectedTimeline("");
    setConsentAccepted(false);
    setErrors({});
    setTouched({});
    setSubmission({ status: "editing" });
  };

  return (
    <div className="min-h-screen w-full bg-white text-slate-950 overflow-x-clip">
      {/* 1. Bold Light Hero */}
      <section className="pt-28 pb-12 sm:pt-36 sm:pb-16 border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-8">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Contact" },
            ]}
          />

          <div className="space-y-5 max-w-5xl">
            <h1 className="font-display text-4xl sm:text-6xl lg:text-[78px] font-semibold tracking-tight text-slate-950 leading-[0.99] [text-wrap:balance]">
              {heroTitle}
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl [text-wrap:pretty]">
              {heroSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <a
              href={`mailto:${emailAddress}`}
              className="font-display text-xl sm:text-3xl font-medium text-slate-950 border-b border-slate-300 pb-1 hover:text-blue-700 hover:border-blue-700 transition-colors"
            >
              {emailAddress}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-3.5 py-1.5 text-xs font-mono text-slate-700 hover:text-slate-950 hover:border-slate-950 transition-colors cursor-pointer"
            >
              {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedEmail ? "Copied" : "Copy"}</span>
            </button>
          </div>

          <dl className="pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-10">
            <div className="space-y-1">
              <dt className="text-xs font-mono text-slate-500">Response time</dt>
              <dd className="text-base text-slate-900">{responseTime}</dd>
            </div>
            <div className="space-y-1">
              <dt className="text-xs font-mono text-slate-500">Location</dt>
              <dd className="text-base text-slate-900">{officeAddress}</dd>
            </div>
            <div className="space-y-1">
              <dt className="text-xs font-mono text-slate-500">Hours</dt>
              <dd className="text-base text-slate-900">{businessHours}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 2. Split Contrast Band: Dark Process Rail + Crisp White Form Canvas */}
      <section className="w-full grid grid-cols-1 lg:grid-cols-12">
        <aside className="lg:col-span-5 bg-slate-900 text-white px-6 sm:px-10 lg:px-14 py-12 sm:py-16 lg:py-20 flex flex-col justify-between gap-12 border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="space-y-8 max-w-md lg:ml-auto lg:mr-0 w-full">
            <div className="space-y-3">
              <p className="text-xs font-mono text-blue-400">How we respond</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-[1.08]">
                Direct replies from engineers, not sales scripts.
              </h2>
            </div>

            {timelineSteps.length > 0 && (
              <ol className="divide-y divide-white/12 border-y border-white/12">
                {timelineSteps.map((step, idx) => (
                  <li key={step.phase || idx} className="py-5 space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-xs font-mono">
                      <span className="text-blue-400 tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="text-slate-400">{step.timeframe}</span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-white">
                      {step.phase}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {step.description}
                    </p>
                  </li>
                ))}
              </ol>
            )}

            <p className="text-xs font-mono text-slate-400 leading-relaxed">
              Mutual NDA before any repository or architecture access. Zero obligation scoping call.
            </p>
          </div>
        </aside>

        {/* Crisp Open White Form Surface */}
        <div
          id="inquiry-form"
          className="lg:col-span-7 bg-white text-slate-950 px-6 sm:px-10 lg:px-16 py-12 sm:py-16 lg:py-20 scroll-mt-24"
        >
          <div className="max-w-2xl">
            {submission.status === "submitted" ? (
              <div className="py-10 space-y-5">
                <h2 className="font-display text-3xl font-semibold text-slate-950">
                  Message received, {submission.submittedName}.
                </h2>
                <p className="text-base sm:text-lg text-slate-600 max-w-xl">
                  An engineering lead will review your note and reply within {responseTime.toLowerCase()}.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Button type="button" variant="primary" size="md" onClick={resetForm}>
                    Send another message
                  </Button>
                  <Button href="/work" variant="outline" size="md">
                    See our work
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-8">
                <div className="space-y-1.5">
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
                    Project brief
                  </h2>
                  <p className="text-sm text-slate-600">
                    Tell us the essentials. Keep it short.
                  </p>
                </div>

                {submission.status === "error" && (
                  <FormAlert variant="error" title="Could not send message">
                    {submission.message}
                  </FormAlert>
                )}

                <div className="space-y-3">
                  <span className="block text-xs font-mono text-slate-500">Topic</span>
                  <div role="radiogroup" aria-label="Engagement topic" className="flex flex-wrap gap-2">
                    {ENGAGEMENT_TOPICS.map((topic) => {
                      const active = selectedTopic === topic;
                      return (
                        <button
                          key={topic}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setSelectedTopic(topic)}
                          className={`px-4 py-2 text-sm font-medium rounded-full border transition-colors cursor-pointer ${
                            active
                              ? "bg-slate-950 border-slate-950 text-white"
                              : "bg-white border-slate-300 text-slate-700 hover:border-slate-950"
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="contact-name" className="block text-sm font-medium text-slate-900">
                      Full Name <span className="text-slate-400">*</span>
                    </label>
                    <Input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="e.g. Priya Shah"
                      hasError={Boolean(errors.name)}
                    />
                    {errors.name && <p className="text-xs text-rose-600">{errors.name}</p>}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="contact-email" className="block text-sm font-medium text-slate-900">
                      Work Email <span className="text-slate-400">*</span>
                    </label>
                    <Input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="name@company.com"
                      hasError={Boolean(errors.email)}
                    />
                    {errors.email && <p className="text-xs text-rose-600">{errors.email}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-company" className="block text-sm font-medium text-slate-900">
                    Company <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <Input
                    id="contact-company"
                    name="company"
                    type="text"
                    value={formData.company}
                    onChange={handleChange}
                    placeholder="e.g. Your company name"
                  />
                </div>

                <div className="space-y-3">
                  <span className="block text-xs font-mono text-slate-500">
                    Timeline (optional)
                  </span>
                  <div role="radiogroup" aria-label="Target timeline" className="flex flex-wrap gap-2">
                    {TARGET_TIMELINES.map((item) => {
                      const active = selectedTimeline === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setSelectedTimeline(active ? "" : item)}
                          className={`px-4 py-2 text-sm font-medium rounded-full border transition-colors cursor-pointer ${
                            active
                              ? "bg-slate-950 border-slate-950 text-white"
                              : "bg-white border-slate-300 text-slate-700 hover:border-slate-950"
                          }`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-message" className="block text-sm font-medium text-slate-900">
                    What are you building? <span className="text-slate-400">*</span>
                  </label>
                  <Textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    required
                    value={formData.message}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Goals, current stack, rough deadline."
                    hasError={Boolean(errors.message)}
                  />
                  {errors.message && <p className="text-xs text-rose-600">{errors.message}</p>}
                </div>

                {requireConsent && (
                  <div className="space-y-2 pt-2 border-t border-slate-200">
                    <label className="flex items-start gap-3 text-sm text-slate-600 leading-relaxed cursor-pointer">
                      <input
                        type="checkbox"
                        checked={consentAccepted}
                        onChange={(e) => {
                          setConsentAccepted(e.target.checked);
                          if (touched.consent) {
                            setErrors((prev) => ({
                              ...prev,
                              consent: e.target.checked
                                ? undefined
                                : "Please accept the Privacy Notice and Terms of Service to submit.",
                            }));
                          }
                        }}
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-slate-950 focus:ring-blue-600 shrink-0"
                      />
                      <span>
                        <strong className="font-medium text-slate-900">Data Notice (DPDP Act):</strong>{" "}
                        We collect your name, work email, company, and message strictly to evaluate your inquiry and respond. Read our{" "}
                        <Link href="/privacy" className="underline text-slate-900 hover:text-blue-700">
                          Privacy Notice
                        </Link>{" "}
                        and{" "}
                        <Link href="/terms" className="underline text-slate-900 hover:text-blue-700">
                          Terms of Service
                        </Link>
                        .
                      </span>
                    </label>
                    {errors.consent && <p className="text-xs text-rose-600">{errors.consent}</p>}
                  </div>
                )}

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={submission.status === "submitting"}
                  >
                    {submission.status === "submitting" ? "Sending..." : "Send message"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 3. CRED-Style Full-Width Collapsible FAQ Band */}
      {contactFaqs.length > 0 && (
        <FaqBand
          ariaLabel="Engagement questions"
          label="FAQs"
          title="Engagement Questions"
          subtitle="Answers on onboarding timing, NDAs, and team location."
          faqs={contactFaqs}
          tone="dark"
          ctaLabel="Explore services"
          ctaMeta="Want to see how engagements are structured?"
          ctaHref="/services"
        />
      )}
    </div>
  );
}
