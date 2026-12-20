"use client";

import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { trackEvent } from "../../lib/analytics-client";
import type { SiteProfileData } from "../../lib/portfolio-repository";
import { Reveal } from "../ui/Reveal";

type ContactSectionProps = {
  profile?: SiteProfileData;
};

export function ContactSection({ profile }: ContactSectionProps) {
  const email = profile?.email || "nmuhammadfikrifadillah@gmail.com";
  const phone = profile?.phone || "+62 858-7710-1785";
  const whatsappUrl = profile?.whatsappUrl || "https://wa.me/6285877101785";

  return (
    <section className="section contact" id="contact">
      <div className="container">
        <Reveal className="contact__panel">
          <p className="eyebrow">07 / Start a conversation</p>
          <h2>Have an idea or opportunity in mind?</h2>
          <p>Let&apos;s discuss games, interfaces, applications, or creative digital projects.</p>
          <div className="contact__actions">
            <a
              className="button button--primary"
              href={`mailto:${email}`}
              onClick={() => trackEvent({ eventType: "contact_click", target: "email" })}
            >
              Contact Me <ArrowUpRight size={18} />
            </a>
            <a
              className="button button--secondary"
              href={`mailto:${email}`}
              onClick={() => trackEvent({ eventType: "contact_click", target: "email" })}
            >
              <Mail size={18} /> Send an Email
            </a>
            <a
              className="button button--secondary"
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent({ eventType: "contact_click", target: "whatsapp" })}
            >
              <MessageCircle size={18} /> WhatsApp
            </a>
          </div>
          <div className="contact__details">
            <span>{email}</span>
            <span>{phone}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
