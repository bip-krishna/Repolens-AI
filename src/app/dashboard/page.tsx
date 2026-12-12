import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import { RepositoryForm } from "@/components/RepositoryForm";

const popularRepos = [
  { name: "facebook/react", description: "A JavaScript library for building user interfaces", stars: "224k" },
  { name: "vercel/next.js", description: "A full-stack framework for React", stars: "127k" },
  { name: "microsoft/vscode", description: "The Visual Studio Code editor", stars: "165k" },
  { name: "denoland/deno", description: "A runtime for JavaScript and TypeScript", stars: "96k" },
  { name: "tailwindlabs/tailwindcss", description: "A utility-first CSS framework", stars: "83k" },
  { name: "sveltejs/svelte", description: "A compiler for building web interfaces", stars: "80k" },
];

export default function DashboardHome() {
  return (
    <div className="repo-index">
      <div className="picker-intro">
        <div>
          <p className="eyebrow"><span className="signal" /> Workspace</p>
          <h1>Repository <em>index.</em></h1>
        </div>
        <div className="picker-form">
          <p>Open a public GitHub repository to explore its structure, history, and contributors.</p>
          <RepositoryForm />
        </div>
      </div>
      <section aria-labelledby="popular-title">
        <div className="index-heading"><h2 id="popular-title">Popular repositories</h2><span className="small-label">Star counts at selection</span></div>
        <div className="repo-list">
          {popularRepos.map(({name, description, stars}) => (
            <Link key={name} href={`/dashboard/${name}`} className="repo-row">
              <span className="repo-name"><small>{name.split("/")[0]} /</small> {name.split("/")[1]}</span>
              <span className="repo-desc">{description}</span>
              <span className="repo-stars"><Star size={13} aria-label="Stars" /> {stars}</span>
              <ArrowUpRight className="row-arrow" size={20} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
