import { useCallback, useEffect, useRef, useState } from "react";
import { IDENTITY } from "../data/profile";
import { scrollToTarget } from "../lib/motion";
import { BrandMark } from "./Header";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone
} from "./Icons";
import SectionHead from "./SectionHead";

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy copy */
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

const QUICK_SUBJECTS = [
  { label: "Role or opportunity", subject: "Role opportunity — via portfolio" },
  { label: "Project collaboration", subject: "Project idea — via portfolio" },
  { label: "Just say hello", subject: "Hello Ganesh" }
];

const FOOTER_LINKS = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "work", label: "Work" },
  { id: "github", label: "GitHub" },
  { id: "education", label: "Education" }
];

export default function Contact() {
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    []
  );

  const onCopy = useCallback(async () => {
    const ok = await copyText(IDENTITY.email);
    setCopied(ok ? "ok" : "fail");
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied("idle"), 2200);
  }, []);

  const backToTop = () => scrollToTarget("top");

  return (
    <footer id="contact" className="contact section--night" aria-labelledby="contact-title">
      <div className="container">
        <SectionHead
          id="contact-title"
          index="09"
          label="Contact Me"
          title={
            <>
              Have a messy problem worth making <em className="serif">intelligent?</em>
            </>
          }
          lede="I'm open to conversations about AI/ML engineering, AI agent development and automation roles or projects. Tell me what you're building — I usually reply by email."
        />

        <div className="contact__grid">
          <div className="contact__pitch" data-reveal>
            <p className="mono contact__kicker">Email — direct line</p>
            <div className="contact__email-row">
              <a className="contact__email" href={`mailto:${IDENTITY.email}`} data-cursor="Write">
                {IDENTITY.email}
              </a>
              <button
                type="button"
                className={`copy-btn${copied === "ok" ? " is-copied" : ""}`}
                onClick={onCopy}
                aria-label="Copy email address to clipboard"
              >
                {copied === "ok" ? <Check size={17} /> : <Copy size={17} />}
                <span className="mono">{copied === "ok" ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <p className="contact__copy-status mono" role="status" aria-live="polite">
              {copied === "ok" ? "Email address copied to clipboard." : copied === "fail" ? "Copy failed — please select the address manually." : ""}
            </p>

            <div className="contact__quick">
              <p className="mono contact__quick-label">Or start an email about…</p>
              <ul className="contact__quick-list">
                {QUICK_SUBJECTS.map((item) => (
                  <li key={item.subject}>
                    <a
                      href={`mailto:${IDENTITY.email}?subject=${encodeURIComponent(item.subject)}`}
                      className="contact__quick-link"
                    >
                      {item.label}
                      <ArrowUpRight size={15} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="contact__pitch-foot">
              <a className="btn btn--paper" href={IDENTITY.resume} target="_blank" rel="noopener noreferrer">
                <Download size={17} />
                Download résumé
              </a>
              <p className="mono contact__pitch-note">
                <MapPin size={14} />
                {IDENTITY.location} · {IDENTITY.timezone}
              </p>
            </div>
          </div>

          <div className="contact__card" data-reveal>
            <div className="contact__card-head mono">
              <span>Direct lines</span>
              <span className="contact__card-badge">
                <span aria-hidden="true" />
                Open to talk
              </span>
            </div>

            <ul className="contact__lines">
              <li>
                <span className="contact__line-icon" aria-hidden="true">
                  <Mail size={18} />
                </span>
                <div>
                  <span className="mono contact__line-label">Email</span>
                  <a href={`mailto:${IDENTITY.email}`}>{IDENTITY.email}</a>
                </div>
                <button type="button" className="contact__line-action" onClick={onCopy} aria-label="Copy email address">
                  {copied === "ok" ? <Check size={16} /> : <Copy size={16} />}
                </button>
              </li>
              <li>
                <span className="contact__line-icon" aria-hidden="true">
                  <Phone size={18} />
                </span>
                <div>
                  <span className="mono contact__line-label">Phone</span>
                  <a href={IDENTITY.phoneHref}>{IDENTITY.phone}</a>
                </div>
                <span className="contact__line-action contact__line-action--ghost mono">IST</span>
              </li>
              <li>
                <span className="contact__line-icon" aria-hidden="true">
                  <Linkedin size={18} />
                </span>
                <div>
                  <span className="mono contact__line-label">LinkedIn</span>
                  <a href={IDENTITY.linkedin} target="_blank" rel="noopener noreferrer">
                    {IDENTITY.linkedinLabel}
                  </a>
                </div>
                <a className="contact__line-action" href={IDENTITY.linkedin} target="_blank" rel="noopener noreferrer" aria-label="Open LinkedIn profile">
                  <ArrowUpRight size={16} />
                </a>
              </li>
              <li>
                <span className="contact__line-icon" aria-hidden="true">
                  <Github size={18} />
                </span>
                <div>
                  <span className="mono contact__line-label">GitHub</span>
                  <a href={IDENTITY.github} target="_blank" rel="noopener noreferrer">
                    {IDENTITY.githubLabel}
                  </a>
                </div>
                <a className="contact__line-action" href={IDENTITY.github} target="_blank" rel="noopener noreferrer" aria-label="Open GitHub profile">
                  <ArrowUpRight size={16} />
                </a>
              </li>
              <li>
                <span className="contact__line-icon" aria-hidden="true">
                  <MapPin size={18} />
                </span>
                <div>
                  <span className="mono contact__line-label">Based in</span>
                  <span className="contact__line-text">Karnataka, India</span>
                </div>
                <span className="contact__line-action contact__line-action--ghost mono">UTC+5:30</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer">
          <div className="footer__top">
            <a href="#top" className="footer__brand" aria-label="Ganesh BM — back to top">
              <BrandMark size={42} />
              <span>
                <span className="footer__name">Ganesh BM</span>
                <span className="footer__role mono">Creative AI/ML Engineer · AI Agent Developer</span>
              </span>
            </a>

            <nav className="footer__nav" aria-label="Footer">
              {FOOTER_LINKS.map((link) => (
                <a key={link.id} href={`#${link.id}`}>
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="footer__socials">
              <a href={IDENTITY.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">
                <Github size={18} />
              </a>
              <a href={IDENTITY.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile">
                <Linkedin size={17} />
              </a>
              <a href={`mailto:${IDENTITY.email}`} aria-label="Send an email">
                <Mail size={18} />
              </a>
            </div>
          </div>

          <div className="footer__bottom mono">
            <span>© 2026 Ganesh BM · All rights reserved</span>
            <span className="footer__built">Designed &amp; built from scratch — React · Three.js · GSAP · Netlify</span>
            <button type="button" className="footer__top-btn" onClick={backToTop}>
              Back to top
              <ArrowUp size={15} />
            </button>
          </div>

          <p className="footer__ghost" aria-hidden="true">
            GANESH BM
          </p>
        </div>
      </div>
    </footer>
  );
}
