"use client";

import { Check, Copy } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import styles from "./article.module.css";

function GitHubLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.3-1.24-1.65-1.24-1.65-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 .1.75 1.99 3.11 1.52.1-.71.39-1.2.7-1.48-2.47-.28-5.07-1.24-5.07-5.5 0-1.22.44-2.21 1.15-2.99-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.11-1.44 3.04-1.14 3.04-1.14.61 1.54.23 2.68.12 2.96.71.78 1.14 1.77 1.14 2.99 0 4.27-2.6 5.21-5.08 5.49.4.34.75 1.02.75 2.06v3.05c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
    </svg>
  );
}

function XLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.85-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.354V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM3.56 9h3.56v11.452H3.56z" />
    </svg>
  );
}

const chapters = [
  ["top", "Overview"],
  ["request", "From prompt to token"],
  ["memory", "What fits in memory"],
  ["cost", "Serving costs"],
  ["roadmap", "Learning flowchart"],
] as const;

export function ArticleChrome() {
  const [active, setActive] = useState<(typeof chapters)[number][0]>("top");
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(
        Math.min(
          100,
          Math.round((window.scrollY / Math.max(1, scrollable)) * 100),
        ),
      );
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const sections = chapters
      .map(([id]) => document.getElementById(id))
      .filter((section): section is HTMLElement => Boolean(section));

    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (first, second) =>
              first.boundingClientRect.top - second.boundingClientRect.top,
          )[0];

        if (current?.target.id) {
          setActive(current.target.id as (typeof chapters)[number][0]);
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const toggleReadingSize = () => {
    const next = !largeText;
    setLargeText(next);
    document.documentElement.style.fontSize = next ? "17px" : "";
  };

  const activeLabel =
    chapters.find(([id]) => id === active)?.[1] ?? "Overview";
  const circumference = 2 * Math.PI * 11;
  const iconClass = styles.dockButton;
  return (
    <>
      <aside className={styles.sidebar}>
        <Link className={styles.back} href="/#blog">
          <span className={styles.backArrow} aria-hidden="true">
            ←
          </span>
          Back to portfolio
        </Link>
        <h2 id="inference-contents-heading">On this page</h2>
        <button
          className={styles.tocToggle}
          type="button"
          aria-expanded={tocOpen}
          aria-controls="inference-chapters"
          onClick={() => setTocOpen((open) => !open)}
        >
          On this page <span className={styles.tocChevron} aria-hidden="true" />
        </button>
        <nav
          id="inference-chapters"
          className={styles.chapters}
          data-open={tocOpen}
          aria-label="Article table of contents"
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !tocOpen) return;
            setTocOpen(false);
            document
              .querySelector<HTMLButtonElement>(`.${styles.tocToggle}`)
              ?.focus();
          }}
        >
          {chapters.map(([id, title], index) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
              onClick={() => setTocOpen(false)}
            >
              {active === id && (
                <motion.span
                  className={styles.chapterDot}
                  layoutId="active-toc-dot"
                  initial={{ scale: 0.7 }}
                  animate={{ scale: [0.7, 1.55, 0.9, 1] }}
                  transition={{
                    layout: { type: "spring", stiffness: 420, damping: 16 },
                    scale: {
                      type: "spring",
                      stiffness: 460,
                      damping: 12,
                      mass: 0.55,
                    },
                  }}
                />
              )}
              <span className={styles.chapterNumber} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              {title}
            </a>
          ))}
        </nav>
      </aside>

      <div className={styles.floatingDock} aria-label="Article controls">
        <svg
          className={styles.dockProgress}
          viewBox="0 0 28 28"
          role="img"
          aria-label={`${progress}% read`}
        >
          <circle
            cx="14"
            cy="14"
            r="11"
            fill="none"
            stroke="#E5E7EB"
            strokeWidth="2"
          />
          <circle
            cx="14"
            cy="14"
            r="11"
            fill="none"
            stroke="#5E6AD2"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - (progress / 100) * circumference}
            transform="rotate(-90 14 14)"
          />
        </svg>
        <span className={styles.dockLabel}>{activeLabel}</span>
        <span className={styles.dockDivider} aria-hidden="true" />
        <a
          className={iconClass}
          href="https://github.com/sudoKrishna"
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub profile"
          title="GitHub"
        >
          <GitHubLogo />
        </a>
        <a
          className={iconClass}
          href="https://x.com/cha73066"
          target="_blank"
          rel="noreferrer"
          aria-label="X profile"
          title="X"
        >
          <XLogo />
        </a>
        <a
          className={iconClass}
          href="https://www.linkedin.com/in/krishna-chaudhary-1b287526b/"
          target="_blank"
          rel="noreferrer"
          aria-label="LinkedIn profile"
          title="LinkedIn"
        >
          <LinkedInLogo />
        </a>
        <button
          className={iconClass}
          onClick={copyLink}
          aria-label={copied ? "Link copied" : "Copy link"}
          title={copied ? "Copied" : "Copy link"}
        >
          {copied ? (
            <Check className="text-emerald-600" aria-hidden="true" />
          ) : (
            <Copy aria-hidden="true" />
          )}
        </button>
        <button
          className={iconClass}
          onClick={toggleReadingSize}
          aria-label="Toggle reading size"
          aria-pressed={largeText}
          title="Toggle reading size"
        >
          <span className="text-[11px] font-semibold">Aa</span>
        </button>
        <span className={styles.dockStatus} aria-live="polite">
          {copied ? "Link copied" : ""}
        </span>
      </div>
    </>
  );
}
