import Image from "next/image";
import { ArrowDownRight, Boxes, GitPullRequest, MessagesSquare, Network, Route, ScanLine } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { RepositoryForm } from "@/components/RepositoryForm";
import { RepositoryReveal } from "@/components/landing/RepositoryReveal";

const features = [
  { title: "Architecture maps", icon: Network, description: "Trace dependencies, component hierarchies, and API flows through interactive diagrams." },
  { title: "Repository explorer", icon: Boxes, description: "Browse the file tree, see which languages dominate, and find the frameworks behind a project." },
  { title: "Code explanations", icon: ScanLine, description: "Explore folder responsibilities, feature summaries, and the parts of a project that deserve a closer read." },
  { title: "Contributor guides", icon: Route, description: "Find setup steps, important files, and a roadmap for making a first contribution." },
  { title: "Git and code health", icon: GitPullRequest, description: "Inspect commit history, contributors, releases, and signals about code quality and maintenance." },
  { title: "Repository chat", icon: MessagesSquare, description: "Ask questions with the repository’s file tree and summary as context." },
];

export default function HomePage() {
  const headline = <>Code in<br /><em>focus.</em></>;

  return (
    <div className="paper">
      <SiteHeader />
      <main id="main" className="frame">
        <section className="hero">
          <RepositoryReveal>{headline}</RepositoryReveal>
          <div className="hero-copy">
            <p className="eyebrow"><span className="signal" />Repository intelligence</p>
            <h1>{headline}</h1>
            <p className="hero-description">See how a GitHub repository fits together. Map its architecture, explore its history, and find your first contribution.</p>
            <RepositoryForm examples />
          </div>
          <figure className="optics">
            <div className="plate-heading"><span><i /> Fig. 01</span><span>Optics series</span></div>
            <Image src="/lens-assembly.webp" alt="Exploded view of a lens with its housing, aperture, and glass element aligned along one axis." width={1020} height={945} sizes="(min-width: 900px) 50vw, 100vw" priority unoptimized />
            <figcaption><span>Optical assembly</span><span>A / Housing<br />B / Aperture<br />C / Glass</span></figcaption>
          </figure>
        </section>
        <section id="features" className="editorial-section">
          <div className="section-intro">
            <p className="eyebrow"><ArrowDownRight size={15} /> Features</p>
            <h2>Inside the <br /><em>toolkit.</em></h2>
          </div>
          <div className="feature-index">
            {features.map(({ title, icon: Icon, description }) => (
              <details key={title}>
                <summary><Icon size={22} strokeWidth={1.5} aria-hidden="true" /><span>{title}</span><span className="expand-mark" aria-hidden="true" /></summary>
                <p>{description}</p>
              </details>
            ))}
          </div>
        </section>
        <section id="process" className="editorial-section process-section">
          <div className="section-intro">
            <p className="eyebrow"><ArrowDownRight size={15} /> How it works</p>
            <h2>From source <br />to <em>insight.</em></h2>
          </div>
          <div className="process-list">
            <div><h3>Read the repository</h3><p>The GitHub API supplies the file tree, README, language totals, and commit history.</p></div>
            <div><h3>Map the structure</h3><p>RepoLens detects frameworks and turns the project structure into diagrams you can explore.</p></div>
            <div><h3>Explore with AI</h3><p>Groq powers the summaries, guided onboarding, and repository chat in your workspace.</p></div>
            <p className="stack-note"><span>Built with</span> Next.js · React Flow · TypeScript</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
