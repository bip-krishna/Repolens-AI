"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RepositoryReveal } from "@/components/landing/RepositoryReveal";
import { createReelFrames, reelFrameHeight, reelFrameWidth } from "./reelFrames";

const source = "https://github.com/bip-krishna/Repolens-AI";
const exampleReport = "/dashboard/bip-krishna/Repolens-AI";
const media = "/repolens";
const links = [
  ["Explore", "#explore"], ["Workflow", "#workflow"], ["Quote", "#testimonial"],
  ["Tools", "#tools"], ["Analyze", "/dashboard"],
];
const numerals = ["I", "II", "III", "IV", "V"];
const headlines = [
  { word: "Connects", artwork: `${media}/case-study-inspection.webp` },
  { word: "Works", artwork: `${media}/architecture.webp` },
  { word: "Flows", artwork: `${media}/case-study-report.webp` },
];
const heroArtwork = headlines.map(({ artwork }) => artwork);
const reportViews = [
  { label: "Repository overview", view: "overview", artwork: "overview" },
  { label: "File explorer", view: "structure", artwork: "structure" },
  { label: "Architecture maps", view: "architecture", artwork: "architecture" },
  { label: "Git history", view: "git", artwork: "case-study-report" },
  { label: "Quality & security", view: "quality", artwork: "case-study-inspection" },
  { label: "Onboarding roadmap", view: "onboarding", artwork: "case-study-inspection" },
  { label: "Repository insights", view: "insights", artwork: "overview" },
  { label: "Repository chat", view: "chat", artwork: "overview" },
];
const galleryTiles = [
  ...reportViews.slice(0, 3),
  { label: "Codebase report", view: "overview", artwork: "case-study-report" },
  { label: "Codebase inspection", view: "architecture", artwork: "case-study-inspection" },
];
const showcasedViews = reportViews.filter(({ view }) => ["architecture", "structure", "onboarding", "git", "chat"].includes(view));
const menuArtwork = ["architecture", "case-study-inspection", "case-study-report"].map(artwork => `${media}/${artwork}.webp`);
const storage = { mode: "repolens-display-mode", notice: "repolens-display-notice" };

function reportUrl(view: string) {
  return `${exampleReport}?view=${view}`;
}

function LensMark() {
  return <span className="showcase-mark" aria-hidden="true"><i /><i /></span>;
}

function ArtworkCrossfade({ images, index }: { images: string[]; index: number }) {
  const layers = useRef<HTMLDivElement>(null);
  const [visibleIndex, setVisibleIndex] = useState(index);

  useEffect(() => {
    const image = layers.current?.querySelectorAll("img")[index];
    if (!image) return;
    let current = true;
    // Keep the current layer visible until the requested image is ready to paint.
    void image.decode().then(() => {
      if (current) setVisibleIndex(index);
    }, () => {});
    return () => { current = false; };
  }, [index]);

  return (
    <div ref={layers} className="showcase-artwork" aria-hidden="true">
      {images.map((src, i) => (
        <Image key={src} src={src} alt="" width={1600} height={900} unoptimized loading="eager" data-active={i === visibleIndex} />
      ))}
    </div>
  );
}

function Title({ word }: { word: string }) {
  return (
    <>
      <span>See how</span><span>the code</span>
      <span className="showcase-title-window"><span className="showcase-title-word" key={word}>{word}</span></span>
    </>
  );
}

function ShowcaseHero() {
  const [wordIndex, setWordIndex] = useState(0);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let wordsInterval: ReturnType<typeof setInterval>;
    const updateMotion = () => {
      clearInterval(wordsInterval);
      if (!motion.matches) wordsInterval = setInterval(() => setWordIndex(value => (value + 1) % headlines.length), 4600);
    };
    updateMotion();
    motion.addEventListener("change", updateMotion);
    return () => {
      clearInterval(wordsInterval);
      motion.removeEventListener("change", updateMotion);
    };
  }, []);

  const { word } = headlines[wordIndex];
  return (
    <section className="showcase-hero" aria-labelledby="showcase-title">
      <RepositoryReveal artwork={<ArtworkCrossfade images={heroArtwork} index={wordIndex} />}>
        <Title word={word} />
      </RepositoryReveal>
      <p className="showcase-hero-note showcase-hero-note-left">RepoLens AI<br />GitHub repository analysis</p>
      <h1 id="showcase-title" aria-label={`See how the code ${word.toLowerCase()}`}><Title word={word} /></h1>
      <p className="showcase-hero-note showcase-hero-note-right">Map the architecture, trace changes, and find your way around an unfamiliar codebase.</p>
      <Link className="showcase-hero-cta" href="/dashboard">
        Open RepoLens AI <ArrowRight size={18} aria-hidden="true" />
      </Link>
      <div className="showcase-hero-stills">
        {[0, 1].map(row => (
          <div key={row} className="showcase-still-row" aria-hidden={row === 1 ? true : undefined}>
            <div className="showcase-still-track">
              {[0, 1].flatMap(copy => galleryTiles.map(({ label, view, artwork }) => (
                <Link key={`${copy}-${artwork}`} href={reportUrl(view)} prefetch={false} tabIndex={row || copy ? -1 : undefined} aria-hidden={copy ? true : undefined} aria-label={label} data-view={view}>
                  <Image src={`${media}/${artwork}.webp`} fill unoptimized sizes="(max-width: 720px) 74vw, 20vw" alt="" />
                  <span>{label}</span>
                </Link>
              )))}
            </div>
          </div>
        ))}
      </div>
      <i className="showcase-hero-rule" aria-hidden="true" />
    </section>
  );
}

function ProductShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const reelCanvas = canvas;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let player: ReturnType<typeof createReelFrames>;

    function update() {
      frame = 0;
      if (!section || reducedMotion.matches) return;
      const viewport = window.innerHeight;
      const distance = -section.getBoundingClientRect().top / viewport;
      const close = Math.max(0, Math.min(1, (distance - 0.55) / 0.45));
      const settle = Math.max(0, Math.min(1, (distance - 1) / 0.36));
      section.style.setProperty("--reel-close", String(close));
      section.style.setProperty("--reel-settle", String(settle));

      if (distance >= -.85 && distance <= 1.5) {
        player ??= createReelFrames(reelCanvas);
        // Play the full sequence while the reel is visible, then hold the final frame as the lens closes.
        player?.show((distance + .46) / 1.18);
      } else {
        player?.dispose();
        player = undefined;
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function syncMotion() {
      if (reducedMotion.matches) {
        window.removeEventListener("scroll", schedule);
        cancelAnimationFrame(frame);
        frame = 0;
        player?.dispose();
        player = undefined;
        section?.style.removeProperty("--reel-close");
        section?.style.removeProperty("--reel-settle");
      } else {
        window.addEventListener("scroll", schedule, { passive: true });
        schedule();
      }
    }

    syncMotion();
    reducedMotion.addEventListener("change", syncMotion);
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      player?.dispose();
      reducedMotion.removeEventListener("change", syncMotion);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <section id="explore" className="showcase-intro" ref={sectionRef} aria-labelledby="showcase-intro-title">
      <div className="showcase-intro-stage">
        <div className="showcase-intro-content">
          <h2 id="showcase-intro-title">Open a repo.<br />See how it works.</h2>
          <figure className="showcase-reel">
            <div className="showcase-reel-frame">
              <span className="showcase-bracket" aria-hidden="true" />
              <div className="showcase-reel-clip">
                <Image src={`${media}/reel-frames/poster.webp`} width={reelFrameWidth} height={reelFrameHeight} unoptimized alt="A glowing RepoLens lens examining a GitHub repository." />
                <canvas ref={canvasRef} width={reelFrameWidth} height={reelFrameHeight} aria-hidden="true" />
              </div>
              <span className="showcase-bracket showcase-bracket-right" aria-hidden="true" />
            </div>
            <figcaption>RepoLens AI concept reel.<span className="showcase-reel-scroll-note"> Scroll to move through the frames.</span></figcaption>
          </figure>
        </div>
      </div>
      <div className="showcase-collage">
        {showcasedViews.map(({ label, view, artwork }, index) => (
          <Link key={view} className={`showcase-work-image showcase-work-image-${index + 1}`} href={reportUrl(view)} prefetch={false}>
            <Image src={`${media}/${artwork}.webp`} fill unoptimized sizes="(max-width: 720px) 80vw, 44vw" alt="" />
            <span>{label}</span>
          </Link>
        ))}
        <Link className="showcase-work-link" href={exampleReport}>See the demo<sup aria-hidden="true">↗</sup></Link>
      </div>
    </section>
  );
}

function AnalysisWorkflow() {
  return (
    <section id="workflow" className="showcase-approach" aria-label="How RepoLens works">
      <p>Start with a public GitHub URL.<br className="showcase-wide-break" /> See what the repository contains, how its parts connect, and where to begin.</p>
      <div className="showcase-approach-details">
        <div><h2>Read the project</h2><p>RepoLens uses GitHub’s API to read the file tree, detect frameworks, and bring commit history into view.</p><Link href="/dashboard">Choose a repository</Link></div>
        <div><h2>Find a starting point</h2><p>Follow an onboarding roadmap, explore dependencies, or ask questions with repository context.</p></div>
      </div>
    </section>
  );
}

function RepoLensTestimonial() {
  return (
    <section id="testimonial" className="showcase-testimonial" aria-labelledby="showcase-testimonial-title">
      <h2 id="showcase-testimonial-title">Testimonial</h2>
      <figure className="showcase-testimonial-panel">
        <blockquote>
          <p>“We imagined a codebase with no secrets.”</p>
        </blockquote>
        <figcaption>
          <span>Krishna · RepoLens AI</span>
          <Link href="/repolens">Explore RepoLens AI <span aria-hidden="true">↗</span></Link>
        </figcaption>
      </figure>
    </section>
  );
}

function AnalysisTools() {
  return (
    <section id="tools" className="showcase-recognition" aria-labelledby="showcase-tools-title">
      <h2 id="showcase-tools-title">One repository.<br />Eight ways to explore.</h2>
      <p>Start with the architecture or go straight to the files, history, and conversations you need.</p>
      <ul>{reportViews.map(({ label, view, artwork }) => (
        <li key={view}>
          <Link href={reportUrl(view)} prefetch={false}>
            {label}
            <Image src={`${media}/${artwork}.webp`} width={150} height={140} unoptimized alt="" />
          </Link>
        </li>
      ))}</ul>
    </section>
  );
}

function ShowcaseFooter({ onPreferences }: { onPreferences: () => void }) {
  return (
    <footer className="showcase-footer">
      <div className="showcase-footer-wordmark" aria-label="RepoLens AI"><span>RepoLens</span><span>AI</span></div>
      <div className="showcase-footer-cta">
        <Link href="/" aria-label="RepoLens AI home"><LensMark /></Link>
        <h2>What are you exploring next?</h2>
        <p>Start with a public GitHub repository.</p>
        <Link className="showcase-footer-contact" href="/dashboard">Open workspace</Link>
      </div>
      <div className="showcase-footer-banner">
        <Link href="/dashboard">Analyze a repository <LensMark /><span aria-hidden="true">Analyze a repository</span></Link>
      </div>
      <div className="showcase-footer-bottom">
        <div><a href="#explore">Features</a><a href="#workflow">How it works</a><a href={source}>GitHub</a></div>
        <span>© 2026 RepoLens AI</span>
        <div><a href="https://github.com/bip-krishna">Built by Krishna</a><button type="button" onClick={onPreferences}>Display preferences</button></div>
      </div>
    </footer>
  );
}

export function RepoLensHome() {
  const [mode, setMode] = useState<"am" | "pm">("pm");
  const [clock, setClock] = useState("");
  const [preferences, setPreferences] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const [menuImage, setMenuImage] = useState(0);

  useEffect(() => {
    const timer = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC", timeZoneName: "short" });
    const update = () => setClock(timer.format(new Date()).replace(/ (AM|PM)/, ""));
    const firstPaint = requestAnimationFrame(() => {
      update();
      const saved = localStorage.getItem(storage.mode);
      const period = timer.formatToParts(new Date()).find(part => part.type === "dayPeriod")?.value;
      setMode(saved === "am" || saved === "pm" ? saved : period === "AM" ? "am" : "pm");
      setPreferences(!localStorage.getItem(storage.notice));
    });
    const clockInterval = setInterval(update, 30_000);

    return () => {
      cancelAnimationFrame(firstPaint);
      clearInterval(clockInterval);
    };
  }, []);

  function switchMode(next: "am" | "pm") {
    setMode(next);
    localStorage.setItem(storage.mode, next);
  }

  function closePreferences() {
    localStorage.setItem(storage.notice, "seen");
    setPreferences(false);
  }

  return (
    <div className="showcase-page" data-mode={mode}>
      <a className="skip-link" href="#showcase-main">Skip to content</a>
      <header className="showcase-header">
        <Link className="showcase-header-wordmark" href="/">RepoLens AI</Link>
        <a className="showcase-header-work" href="#explore">+ Features</a>
        <Link className="showcase-header-mark" href="/" aria-label="RepoLens AI home"><LensMark /></Link>
        <div className="showcase-mode">
          <button aria-pressed={mode === "am"} onClick={() => switchMode("am")}>AM</button><span> / </span>
          <button aria-pressed={mode === "pm"} onClick={() => switchMode("pm")}>PM</button>
          <time>{clock}</time>
        </div>
        <Link className="showcase-header-contact" href="/dashboard">Analyze</Link>
        <button type="button" onClick={() => menu.current?.showModal()}>Menu</button>
      </header>
      <dialog ref={menu} className="showcase-menu" aria-label="Main menu">
        <div className="showcase-menu-photo">
          <ArtworkCrossfade images={menuArtwork} index={menuImage} />
          <Link href="/" className="showcase-header-wordmark" onClick={() => menu.current?.close()}>RepoLens AI</Link>
        </div>
        <div className="showcase-menu-main">
          <div className="showcase-menu-top">
            <LensMark />
            <p>Understand unfamiliar GitHub repositories through diagrams, onboarding guides, and AI-assisted exploration.</p>
            <form method="dialog"><button>Close</button></form>
          </div>
          <a className="showcase-workspace-link" href={source}>View source ↗</a>
          <nav aria-label="Main navigation">
            {links.map(([text, path], i) => (
              <Link key={path} href={path} onClick={() => menu.current?.close()} onPointerEnter={event => {
                if (event.pointerType !== "touch") setMenuImage(i % menuArtwork.length);
              }} onFocus={() => setMenuImage(i % menuArtwork.length)}>
                <small aria-hidden="true">[{numerals[i]}]</small>{text}
              </Link>
            ))}
          </nav>
        </div>
      </dialog>
      <main id="showcase-main">
        <ShowcaseHero />
        <ProductShowcase />
        <AnalysisWorkflow />
        <RepoLensTestimonial />
        <AnalysisTools />
      </main>
      <ShowcaseFooter onPreferences={() => setPreferences(true)} />
      {preferences && (
        <aside className="showcase-preferences" aria-label="Display preferences">
          <button className="showcase-preferences-close" type="button" aria-label="Close display preferences" onClick={closePreferences}>×</button>
          <p>Switch between light and dark themes. RepoLens saves your choice in this browser.</p>
          <div>
            <button type="button" onClick={() => { switchMode("am"); closePreferences(); }}>Light</button>
            <button type="button" onClick={() => { switchMode("pm"); closePreferences(); }}>Dark</button>
          </div>
        </aside>
      )}
    </div>
  );
}
