import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function Brand() {
  return (
    <Link href="/repolens" className="brand" aria-label="RepoLens AI home">
      <span className="lens-mark" aria-hidden="true"><i /><i /><i /></span>
      <span>RepoLens<span className="brand-ai">AI</span></span>
    </Link>
  );
}

export function SiteHeader({ workspace = false }: { workspace?: boolean }) {
  return (
    <header className="masthead">
      <div className="frame masthead-inner">
        <a className="skip-link" href="#main">Skip to content</a>
        <Brand />
        <nav aria-label="Main navigation">
          <Link className="nav-text" href="/repolens#features">Features</Link>
          <Link className="nav-text" href="/repolens#process">How it works</Link>
          <Link className="nav-action" href="/dashboard">
            {workspace ? "Repositories" : "Open workspace"} <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="frame footer-inner">
        <Brand />
        <span>Built by <a href="https://github.com/bip-krishna">Krishna</a></span>
        <a className="source-link" href="https://github.com/bip-krishna/Repolens-AI">Source on GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>
      </div>
    </footer>
  );
}
