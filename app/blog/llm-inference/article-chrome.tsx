"use client";

import {
  BriefcaseBusiness,
  Check,
  Copy,
  GitFork,
  Share2,
} from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import styles from "./article.module.css";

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
  const articleUrl =
    typeof window === "undefined" ? "" : window.location.href;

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
          href="https://github.com/sudoKrishna/krishna"
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
        >
          <GitFork aria-hidden="true" />
        </a>
        <a
          className={iconClass}
          href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(articleUrl)}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Share on X"
        >
          <Share2 aria-hidden="true" />
        </a>
        <a
          className={iconClass}
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(articleUrl)}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Share on LinkedIn"
        >
          <BriefcaseBusiness aria-hidden="true" />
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
