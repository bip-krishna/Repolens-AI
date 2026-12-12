import type { Metadata } from "next";
import { RepoLensHome } from "@/components/showcase/RepoLensHome";
import "./showcase.css";

export const metadata: Metadata = {
  title: "RepoLens AI | Understand any GitHub repository",
  description: "Explore public GitHub repositories with architecture maps, file trees, onboarding guides, and AI chat.",
  openGraph: {
    title: "RepoLens AI | Understand any GitHub repository",
    description: "Explore public GitHub repositories with architecture maps, file trees, onboarding guides, and AI chat.",
    type: "website",
  },
};

export default function HomePage() {
  return <RepoLensHome />;
}
