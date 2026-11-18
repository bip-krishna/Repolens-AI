# Repolens AI

Explore an unfamiliar GitHub repository through architecture diagrams, feature explanations, and an onboarding roadmap. Repolens combines GitHub repository data with Groq-generated analysis in a Next.js dashboard.

[Live app](https://repolens-ai-sepia.vercel.app) · [Quick start](#quick-start) · [Project layout](#project-layout)

## Quick start

1. Run `npm ci` with a Node.js version supported by Next.js 16.
2. Create `.env.local` with a `GROQ_API_KEY`. Set `GITHUB_TOKEN` if you want Repolens to use authenticated GitHub API requests.
3. Run `npm run dev`, open [localhost:3000](http://localhost:3000), and enter a GitHub repository URL.

## Project layout

| Path | Purpose |
| --- | --- |
| [`src/app/dashboard/`](src/app/dashboard/) | Repository dashboard and analysis views |
| [`src/app/api/ai/`](src/app/api/ai/) | Architecture, onboarding, code explanations, and chat routes |
| [`src/lib/github.ts`](src/lib/github.ts) | GitHub API requests |
| [`src/lib/ai.ts`](src/lib/ai.ts) | Groq client and AI analysis |

## License

See [LICENSE](LICENSE).
