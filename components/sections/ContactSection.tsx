"use client";

import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { Reveal } from "../ui/Reveal";

export function ContactSection() {
  return (
    <section className="section contact" id="contact">
      <div className="container">
        <Reveal className="contact__panel">
          <p className="eyebrow">07 / Start a conversation</p>
          <h2>Have an idea or opportunity in mind?</h2>
          <p>Let&apos;s discuss games, interfaces, applications, or creative digital projects.</p>
          <div className="contact__actions">
            <a className="button button--primary" href="mailto:nmuhammadfikrifadillah@gmail.com">
              Contact Me <ArrowUpRight size={18} />
            </a>
            <a className="button button--secondary" href="mailto:nmuhammadfikrifadillah@gmail.com">
              <Mail size={18} /> Send an Email
            </a>
            <a
              className="button button--secondary"
              href="https://wa.me/6285877101785"
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={18} /> WhatsApp
            </a>
          </div>
          <div className="contact__details">
            <span>nmuhammadfikrifadillah@gmail.com</span>
            <span>+62 858-7710-1785</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
