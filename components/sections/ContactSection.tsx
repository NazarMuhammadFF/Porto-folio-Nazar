"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Copy, Mail, MessageCircle, Send } from "lucide-react";
import { trackEvent } from "../../lib/analytics-client";
import { buildMailtoHref, buildWhatsAppHref } from "../../lib/contact-links";
import type { ContactErrorCode } from "../../lib/contact-shared";
import type { SiteProfileData } from "../../lib/portfolio-repository";
import { formatSectionEyebrow } from "../../lib/section-numbering";
import { Reveal } from "../ui/Reveal";
import { usePreferences } from "../providers/PreferencesProvider";

type ContactSectionProps = {
  profile?: SiteProfileData;
  sectionNumber?: string;
};

async function copyTextToClipboard(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall back to legacy execCommand copy below.
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function ContactSection({ profile, sectionNumber }: ContactSectionProps) {
  const { locale, t } = usePreferences();
  const email = profile?.email || "nmuhammadfikrifadillah@gmail.com";
  const phone = profile?.phone || "+62 858-7710-1785";
  const whatsappUrl = profile?.whatsappUrl || "https://wa.me/6285877101785";
  const mailtoHref = buildMailtoHref(email, { locale, recipientName: profile?.displayName });
  const whatsappHref = buildWhatsAppHref(whatsappUrl, { locale, recipientName: profile?.displayName });

  const [name, setName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [website, setWebsite] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  async function handleCopyEmail() {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }

    const ok = await copyTextToClipboard(email);
    setCopyState(ok ? "copied" : "failed");
    if (ok) {
      copyTimerRef.current = window.setTimeout(() => {
        setCopyState("idle");
        copyTimerRef.current = null;
      }, 2500);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          email: senderEmail,
          body: messageBody,
          website,
          locale,
        }),
      });
      const contentType = response.headers.get("content-type") ?? "";
      let data: { ok?: boolean; error?: string; code?: ContactErrorCode } | null = null;
      if (contentType.includes("application/json")) {
        try {
          data = (await response.json()) as {
            ok?: boolean;
            error?: string;
            code?: ContactErrorCode;
          };
        } catch {
          data = null;
        }
      }
      if (!response.ok || !data?.ok) {
        const localizedError =
          data?.code && data.code in t.contact.errors
            ? t.contact.errors[data.code]
            : data?.error ?? t.contact.sentErr;
        setFeedback({ type: "error", text: localizedError });
        return;
      }
      setName("");
      setSenderEmail("");
      setMessageBody("");
      setFeedback({ type: "ok", text: t.contact.sentOk });
      trackEvent({ eventType: "contact_click", target: "form" });
    } catch {
      setFeedback({ type: "error", text: t.contact.connErr });
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="section contact" id="contact">
      <div className="container">
        <Reveal className="contact__panel">
          <p className="eyebrow">
            {formatSectionEyebrow(sectionNumber, t.contact.eyebrow)}
          </p>
          <h2>{t.contact.title}</h2>
          <p>{t.contact.description}</p>
          <div className="contact__actions">
            <a
              className="button button--primary"
              href={mailtoHref}
              onClick={() => trackEvent({ eventType: "contact_click", target: "email" })}
            >
              {t.contact.contactMe} <ArrowUpRight size={18} />
            </a>
            <a
              className="button button--secondary"
              href={mailtoHref}
              onClick={() => trackEvent({ eventType: "contact_click", target: "email" })}
            >
              <Mail size={18} /> {t.contact.sendEmail}
            </a>
            <a
              className="button button--secondary"
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent({ eventType: "contact_click", target: "whatsapp" })}
            >
              <MessageCircle size={18} /> {t.contact.whatsapp}
            </a>
            <button
              type="button"
              className={`button button--secondary contact__copy-btn${copyState === "copied" ? " is-copied" : ""}`}
              onClick={() => void handleCopyEmail()}
              aria-live="polite"
            >
              {copyState === "copied" ? (
                <>
                  <Check size={17} aria-hidden="true" /> {t.contact.copiedEmail}
                </>
              ) : (
                <>
                  <Copy size={17} aria-hidden="true" /> {t.contact.copyEmail}
                </>
              )}
            </button>
          </div>
          <p className="contact__email-hint" role="status" aria-live="polite">
            {copyState === "failed" ? (
              <>
                {t.contact.copyEmailFailed} <code>{email}</code>
              </>
            ) : (
              <>
                {t.contact.emailHintPrefix} <code>{email}</code> {t.contact.emailHintSuffix}
              </>
            )}
          </p>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="contact-form__grid">
              <label className="admin-field">
                <span>{t.contact.formName}</span>
                <input
                  className="admin-input"
                  name="name"
                  placeholder={t.contact.formNamePlaceholder}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  minLength={2}
                  maxLength={100}
                  required
                  disabled={sending}
                />
              </label>
              <label className="admin-field">
                <span>{t.contact.formEmail}</span>
                <input
                  type="email"
                  className="admin-input"
                  name="email"
                  placeholder={t.contact.formEmailPlaceholder}
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  maxLength={160}
                  required
                  disabled={sending}
                />
              </label>
              <label className="contact-form__honeypot" aria-hidden="true">
                <span>Website</span>
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </label>
              <label className="admin-field contact-form__full">
                <span>{t.contact.formMessage}</span>
                <textarea
                  className="admin-input"
                  name="body"
                  rows={4}
                  placeholder={t.contact.formMessagePlaceholder}
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                  minLength={10}
                  maxLength={2000}
                  required
                  disabled={sending}
                />
              </label>
            </div>

            {feedback && (
              <p
                className={`admin-alert ${feedback.type === "error" ? "admin-alert--error" : "admin-alert--ok"}`}
                role="status"
              >
                {feedback.text}
              </p>
            )}

            <div className="contact-form__actions">
              <button type="submit" className="button button--primary" disabled={sending}>
                <Send size={16} aria-hidden="true" />
                {sending ? t.contact.sending : t.contact.send}
              </button>
            </div>
          </form>

          <div className="contact__details">
            <span>{email}</span>
            <span>{phone}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
