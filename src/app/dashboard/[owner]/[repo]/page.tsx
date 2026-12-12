"use client";

import { use, useState, type ComponentProps } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Star, GitFork, Eye, AlertCircle, ExternalLink, Code, FileText, Loader2, ArrowUpRight, type LucideIcon } from "lucide-react";
import type { RepoOverview, CodeQualityScore, HealthMetrics, DetectedFeature, AISuggestion, SecurityReport, ComplexityMetrics, ExecutionFlowData, IssueAnalytics as IssueData, PRAnalytics as PullData } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAnalysis } from "@/hooks/useAnalysis";
import { useLazyFetch } from "@/hooks/useLazyFetch";
import { useGitData } from "@/hooks/useGitData";

// Dashboard components
import { FileTree } from "@/components/dashboard/FileTree";
import { LanguageBar } from "@/components/dashboard/LanguageBar";
import { AIOverviewCard } from "@/components/dashboard/AIOverviewCard";
import { TechStackChart } from "@/components/dashboard/TechStackChart";
import { CodeQualityCard } from "@/components/dashboard/CodeQualityCard";
import { HealthDashboard } from "@/components/dashboard/HealthDashboard";
import { FeatureExtraction } from "@/components/dashboard/FeatureExtraction";
import { FileHeatmap } from "@/components/dashboard/FileHeatmap";
import { FolderSizeGraph } from "@/components/dashboard/FolderSizeGraph";
import { CommitActivityGraph } from "@/components/dashboard/CommitActivityGraph";
import { ContributorNetwork } from "@/components/dashboard/ContributorNetwork";
import { GitBranchViz } from "@/components/dashboard/GitBranchViz";
import { ReleaseTimeline } from "@/components/dashboard/ReleaseTimeline";
import { CodeComplexityRadar } from "@/components/dashboard/CodeComplexityRadar";
import { AISuggestions } from "@/components/dashboard/AISuggestions";
import { SecurityAnalysis } from "@/components/dashboard/SecurityAnalysis";
import { LearningMode } from "@/components/dashboard/LearningMode";

// Phase 2-7 components
import { APIFlowDiagram } from "@/components/visualization/APIFlowDiagram";
import { StateManagementFlow } from "@/components/visualization/StateManagementFlow";
import { ComponentHierarchy } from "@/components/visualization/ComponentHierarchy";
import { CallGraph } from "@/components/visualization/CallGraph";
import { PackageRelationship } from "@/components/visualization/PackageRelationship";
import { DatabaseERDiagram } from "@/components/visualization/DatabaseERDiagram";
import { PageNavigationGraph } from "@/components/visualization/PageNavigationGraph";
import { FolderResponsibility } from "@/components/dashboard/FolderResponsibility";
import { RepoTimeline } from "@/components/dashboard/RepoTimeline";
import { DependencyUpdateTimeline } from "@/components/dashboard/DependencyUpdateTimeline";
import { RepoEvolution } from "@/components/dashboard/RepoEvolution";
import { DocumentationCoverageComponent } from "@/components/dashboard/DocumentationCoverage";
import { TestCoverage } from "@/components/dashboard/TestCoverage";
import { OnboardingRoadmap } from "@/components/dashboard/OnboardingRoadmap";
import { ImpactAnalysis } from "@/components/dashboard/ImpactAnalysis";
import { RepoKnowledgeGraph } from "@/components/visualization/RepoKnowledgeGraph";
import { IssueAnalytics } from "@/components/dashboard/IssueAnalytics";
import { PRAnalytics } from "@/components/dashboard/PRAnalytics";
import { RepoSimilarity } from "@/components/dashboard/RepoSimilarity";

// Visualization components
import { DependencyGraph } from "@/components/visualization/DependencyGraph";
import { ArchitectureDiagram } from "@/components/visualization/ArchitectureDiagram";
import { ExecutionFlow } from "@/components/visualization/ExecutionFlow";
import { ChatInterface } from "@/components/chat/ChatInterface";

const sections = [
  ["overview", "Overview"], ["structure", "Structure"], ["architecture", "Architecture"],
  ["git", "Git & History"], ["quality", "Quality & Security"], ["onboarding", "Onboarding"],
  ["insights", "Insights"], ["chat", "Chat"],
];

function StatCard({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number }) {
  return (
    <div className="report-stat">
      <Icon size={18} aria-hidden="true" />
      <div><strong>{value.toLocaleString()}</strong><small>{label}</small></div>
    </div>
  );
}

function LoadingCard({ label }: { label: string }) {
  return (
    <div className="liquid-glass load-section" role="status">
      <span>{label}</span><Loader2 className="animate-spin" size={20} aria-hidden="true" />
    </div>
  );
}

function LazySection({ title, loading, error, fetched, onLoad, children }: {
  title: string; loading: boolean; error: string | null; fetched: boolean; onLoad: () => void; children: React.ReactNode;
}) {
  if (loading) return <LoadingCard label={`Loading ${title}…`} />;
  if (error) return (
    <div className="liquid-glass load-section" role="alert">
      <div><h3>{title}</h3><p className="mt-1 text-sm text-red-200">{error}</p></div>
      <button className="report-action" onClick={onLoad}>Try again</button>
    </div>
  );
  if (!fetched) return (
    <div className="liquid-glass load-section">
      <h3>{title}</h3>
      <button className="report-action" onClick={onLoad} aria-label={`Load ${title}`}>
        Load <ArrowUpRight size={15} aria-hidden="true" />
      </button>
    </div>
  );
  return <>{children}</>;
}

export default function RepoAnalysisPage({ params, searchParams }: {
  params: Promise<{ owner: string; repo: string }>;
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const { owner, repo } = use(params);
  const { view } = use(searchParams);
  const initialSection = sections.find(([value]) => value === view)?.[0] ?? "overview";
  return <RepositoryReport key={`${owner}/${repo}`} owner={owner} repo={repo} initialSection={initialSection} />;
}

function RepositoryReport({ owner, repo, initialSection }: { owner: string; repo: string; initialSection: string }) {
  const query = new URLSearchParams({ owner, repo }).toString();
  const { analysis, loading, error, summaryLoading, refetch } = useAnalysis(owner, repo);

  const overview = useLazyFetch<RepoOverview>(`/api/ai/overview?${query}`);
  const quality = useLazyFetch<CodeQualityScore>(`/api/ai/quality?${query}`);
  const health = useLazyFetch<HealthMetrics>(`/api/ai/health?${query}`);
  const features = useLazyFetch<{ features: DetectedFeature[] }>(`/api/ai/features?${query}`);
  const suggestions = useLazyFetch<{ suggestions: AISuggestion[] }>(`/api/ai/suggestions?${query}`);
  const security = useLazyFetch<SecurityReport>(`/api/ai/security?${query}`);
  const complexity = useLazyFetch<ComplexityMetrics>(`/api/ai/architecture?${query}&type=complexity`);
  const executionFlow = useLazyFetch<ExecutionFlowData>(`/api/ai/architecture?${query}&type=execution-flow`);
  const learning = useLazyFetch<ComponentProps<typeof LearningMode>>(`/api/ai/onboarding?${query}&type=learning`);
  const issues = useLazyFetch<IssueData>(`/api/git/issues?${query}`);
  const pulls = useLazyFetch<PullData>(`/api/git/pulls?${query}`);

  const [gitRequested, setGitRequested] = useState(initialSection === "git");
  const { gitData, loading: gitLoading, error: gitError, refetch: refetchGit } = useGitData(
    owner, repo, gitRequested || initialSection === "git",
  );

  if (loading || error) {
    return (
      <section className="analysis-state" aria-live="polite">
        <p className="eyebrow"><span className="signal" /> Repository analysis</p>
        <h1>{loading ? "Reading repository…" : "Unable to open repository"}</h1>
        <p>{loading ? `Loading the file tree and metadata for ${owner}/${repo}.` : error}</p>
        {loading ? <Loader2 className="animate-spin" size={24} aria-hidden="true" /> : (
          <div className="flex flex-wrap items-center gap-4">
            <button className="report-action" onClick={refetch}>Try again</button>
            <Link href="/dashboard" className="report-link">Choose another repository</Link>
          </div>
        )}
      </section>
    );
  }

  if (!analysis) return null;

  const { metadata, tree, languages, frameworks, summary, stats } = analysis;
  const treeStr = JSON.stringify(tree).slice(0, 3000);
  const summaryStr = summary ? JSON.stringify(summary) : "";

  return (
    <div className="report">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
          <div className="min-w-0">
            <p className="eyebrow mb-4"><span className="signal" /> {metadata.owner} / Repository report</p>
            <h1 className="report-title">{metadata.name}</h1>
            {metadata.description && (
              <p className="text-white/60 mt-1 max-w-2xl">{metadata.description}</p>
            )}
          </div>
          <a
            href={`https://github.com/${metadata.fullName}`}
            target="_blank" rel="noopener noreferrer"
            className="report-link"
          >
            View on GitHub <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {metadata.topics.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {metadata.topics.slice(0, 10).map((t) => (
              <Badge key={t} variant="secondary" className="text-xs bg-white/5 text-white/70 border-white/10 hover:bg-white/10">
                {t}
              </Badge>
            ))}
          </div>
        )}

        <div className="stat-strip">
          <StatCard icon={Star} label="Stars" value={metadata.stars} />
          <StatCard icon={GitFork} label="Forks" value={metadata.forks} />
          <StatCard icon={Eye} label="Watchers" value={metadata.watchers} />
          <StatCard icon={AlertCircle} label="Issues" value={metadata.openIssues} />
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Tabs
          key={initialSection}
          defaultValue={initialSection}
          onValueChange={value => { if (value === "git") setGitRequested(true); }}
          className="space-y-4"
        >
          <TabsList className="report-tabs" aria-label="Repository report sections">
            {sections.map(([value, label]) => <TabsTrigger key={value} value={value}>{label}</TabsTrigger>)}
          </TabsList>

          {/* ===== OVERVIEW TAB ===== */}
          <TabsContent value="overview" className="space-y-6">
            {/* AI Overview */}
            <LazySection title="AI Overview" {...overview} onLoad={overview.fetch}>
              {overview.data && <AIOverviewCard overview={overview.data} />}
            </LazySection>

            {/* Tech Stack */}
            <TechStackChart languages={languages} />

            {/* Languages */}
            <div className="liquid-glass rounded-2xl p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2 text-white">
                <Code className="h-4 w-4 text-white" /> Languages
              </h3>
              <LanguageBar languages={languages} />
            </div>

            {/* AI Summary */}
            {summaryLoading && <LoadingCard label="Writing AI summary…" />}
            {summary && (
              <div className="liquid-glass rounded-2xl p-6 space-y-4">
                <h3 className="font-semibold flex items-center gap-2 text-white">
                  <FileText className="h-4 w-4 text-white" /> AI Summary
                </h3>
                <p className="text-sm text-white/60 leading-relaxed">{summary.overview}</p>
                {summary.architecture && (
                  <div>
                    <h4 className="text-sm font-medium mb-2 text-white">Architecture</h4>
                    <p className="text-sm text-white/60 leading-relaxed">{summary.architecture}</p>
                  </div>
                )}
                {summary.keyComponents?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2 text-white">Key Components</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {summary.keyComponents.slice(0, 6).map((c, i) => (
                        <div key={i} className="p-4 rounded-xl liquid-glass text-sm">
                          <div className="font-medium text-white">{c.name}</div>
                          <div className="text-xs text-white/60 mt-1">{c.description}</div>
                          <div className="text-xs text-white/40 mt-2 font-mono break-all">{c.path}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Health Dashboard */}
            <LazySection title="Health Dashboard" {...health} onLoad={health.fetch}>
              {health.data && <HealthDashboard health={health.data} />}
            </LazySection>

            {/* Feature Extraction */}
            <LazySection title="Feature Detection" {...features} onLoad={features.fetch}>
              {features.data?.features && <FeatureExtraction features={features.data.features} />}
            </LazySection>

            {/* Frameworks */}
            {frameworks.length > 0 && (
              <div className="liquid-glass rounded-2xl p-6">
                <h3 className="font-semibold mb-4 text-white">Detected Frameworks & Tools</h3>
                <div className="flex flex-wrap gap-2">
                  {frameworks.map((f) => (
                    <Badge key={f.name} variant="outline" className="text-xs liquid-glass border-white/10 text-white/80">
                      {f.name}
                      <span className="ml-1 text-white/40">{f.category}</span>
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Stats */}
            <div className="liquid-glass rounded-2xl p-6">
              <h3 className="font-semibold mb-4 text-white">Repository Statistics</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <div className="liquid-glass rounded-xl p-4 text-center">
                  <div className="text-xs text-white/50 mb-1">Total Files</div>
                  <div className="font-medium text-white text-xl">{stats.totalFiles.toLocaleString()}</div>
                </div>
                <div className="liquid-glass rounded-xl p-4 text-center">
                  <div className="text-xs text-white/50 mb-1">Directories</div>
                  <div className="font-medium text-white text-xl">{stats.totalDirectories.toLocaleString()}</div>
                </div>
                <div className="liquid-glass rounded-xl p-4 text-center">
                  <div className="text-xs text-white/50 mb-1">Total Size</div>
                  <div className="font-medium text-white text-xl">{(stats.totalSize / 1024 / 1024).toFixed(1)} MB</div>
                </div>
              </div>
            </div>

            {/* File Heatmap */}
            <FileHeatmap tree={tree} />
          </TabsContent>

          {/* ===== STRUCTURE TAB ===== */}
          <TabsContent value="structure" className="space-y-6">
            <div className="liquid-glass rounded-2xl p-6">
              <h3 className="font-semibold mb-4 text-white">File Structure Explorer</h3>
              <ScrollArea className="h-[600px] liquid-glass rounded-xl p-4">
                <FileTree tree={tree} />
              </ScrollArea>
            </div>

            <FolderSizeGraph tree={tree} />
            
            <div className="liquid-glass rounded-2xl p-6">
              <h3 className="font-semibold mb-4 text-white">Directory Responsibilities</h3>
              <FolderResponsibility tree={tree} />
            </div>
          </TabsContent>

          {/* ===== ARCHITECTURE TAB ===== */}
          <TabsContent value="architecture" className="space-y-6">
            <div className="liquid-glass rounded-2xl p-6">
              <h3 className="font-semibold mb-4 text-white">Layered Architecture Diagram</h3>
              <ArchitectureDiagram tree={tree} frameworks={frameworks} />
            </div>

            <div className="liquid-glass rounded-2xl p-6">
              <h3 className="font-semibold mb-4 text-white">Dependency Graph</h3>
              <DependencyGraph tree={tree} />
            </div>

            <LazySection title="Execution Flow" {...executionFlow} onLoad={executionFlow.fetch}>
              {executionFlow.data && (
                <div className="liquid-glass rounded-2xl p-6">
                  <h3 className="font-semibold mb-4 text-white">Flow of Execution</h3>
                  <ExecutionFlow flowData={executionFlow.data} />
                </div>
              )}
            </LazySection>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="liquid-glass rounded-2xl p-6">
                <h3 className="font-semibold mb-4 text-white">API Endpoint Flows</h3>
                <APIFlowDiagram tree={tree} />
              </div>
              <div className="liquid-glass rounded-2xl p-6">
                <h3 className="font-semibold mb-4 text-white">State Management Updates</h3>
                <StateManagementFlow tree={tree} />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="liquid-glass rounded-2xl p-6">
                <h3 className="font-semibold mb-4 text-white">Component hierarchy</h3>
                <ComponentHierarchy tree={tree} />
              </div>
              <div className="liquid-glass rounded-2xl p-6">
                <h3 className="font-semibold mb-4 text-white">Call Trace Graph</h3>
                <CallGraph tree={tree} />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="liquid-glass rounded-2xl p-6">
                <h3 className="font-semibold mb-4 text-white">Database Entities Schema</h3>
                <DatabaseERDiagram tree={tree} />
              </div>
              <div className="liquid-glass rounded-2xl p-6">
                <h3 className="font-semibold mb-4 text-white">Navigation Flow</h3>
                <PageNavigationGraph tree={tree} />
              </div>
            </div>

            <div className="liquid-glass rounded-2xl p-6">
              <h3 className="font-semibold mb-4 text-white">Package Dependencies relationships</h3>
              <PackageRelationship tree={tree} />
            </div>
          </TabsContent>

          {/* ===== GIT & HISTORY TAB ===== */}
          <TabsContent value="git" className="space-y-6">
            {gitLoading ? (
              <LoadingCard label="Loading git history..." />
            ) : gitError ? (
              <div className="liquid-glass load-section" role="alert">
                <p>{gitError}</p>
                <button className="report-action" onClick={refetchGit}>Try again</button>
              </div>
            ) : gitData ? (
              <>
                <RepoTimeline commits={gitData.commits} />
                <CommitActivityGraph commits={gitData.commits} commitActivity={gitData.commitActivity} />
                <ContributorNetwork contributors={gitData.contributors} />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <GitBranchViz branches={gitData.branches} />
                  <ReleaseTimeline releases={gitData.releases} />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <DependencyUpdateTimeline />
                  <RepoEvolution commits={gitData.commits} />
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-white/40">
                No git data available. A GitHub token may be required for this feature.
              </div>
            )}
          </TabsContent>

          {/* ===== QUALITY & SECURITY TAB ===== */}
          <TabsContent value="quality" className="space-y-6">
            <LazySection title="Code Quality" {...quality} onLoad={quality.fetch}>
              {quality.data && <CodeQualityCard quality={quality.data} />}
            </LazySection>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DocumentationCoverageComponent />
              <TestCoverage />
            </div>

            <LazySection title="Code Complexity" {...complexity} onLoad={complexity.fetch}>
              {complexity.data && <CodeComplexityRadar metrics={complexity.data} />}
            </LazySection>

            <LazySection title="Security Analysis" {...security} onLoad={security.fetch}>
              {security.data && <SecurityAnalysis report={security.data} />}
            </LazySection>

            <LazySection title="AI Suggestions" {...suggestions} onLoad={suggestions.fetch}>
              {suggestions.data?.suggestions && <AISuggestions suggestions={suggestions.data.suggestions} />}
            </LazySection>
          </TabsContent>

          {/* ===== ONBOARDING TAB ===== */}
          <TabsContent value="onboarding" className="space-y-6">
            <OnboardingRoadmap />
            <ImpactAnalysis tree={tree} />
            <LazySection title="Learning Mode" {...learning} onLoad={learning.fetch}>
              {learning.data?.steps && <LearningMode steps={learning.data.steps} />}
            </LazySection>
          </TabsContent>

          {/* ===== INSIGHTS TAB ===== */}
          <TabsContent value="insights" className="space-y-6">
            <div className="liquid-glass rounded-2xl p-6">
              <h3 className="font-semibold mb-4 text-white">Repository Knowledge Ecosystem Graph</h3>
              <RepoKnowledgeGraph />
            </div>

            <LazySection title="Issue Insights" {...issues} onLoad={issues.fetch}>
              {issues.data && <IssueAnalytics data={issues.data} />}
            </LazySection>

            <LazySection title="PR Metrics" {...pulls} onLoad={pulls.fetch}>
              {pulls.data && <PRAnalytics data={pulls.data} />}
            </LazySection>

            <RepoSimilarity />
          </TabsContent>

          {/* ===== CHAT TAB ===== */}
          <TabsContent value="chat">
            <div className="liquid-glass rounded-2xl overflow-hidden">
              <ChatInterface repoName={`${owner}/${repo}`} treeStr={treeStr} summary={summaryStr} />
            </div>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
