import { createHash } from "node:crypto";
import Groq from "groq-sdk";
import type { AISummary, OnboardingGuide } from "@/types";

const MODEL = "openai/gpt-oss-120b";
const CACHE_TTL = 5 * 60 * 1000;
const CACHE_SIZE = 96;
const completed = new Map<string, { data: object; expiresAt: number }>();
const pending = new Map<string, Promise<{ data: object | null; text: string }>>();
let client: Groq | undefined;

function getClient() {
  if (!client) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) throw new Error("GROQ_API_KEY is not configured.");
    client = new Groq({ apiKey, timeout: 25_000, maxRetries: 1 });
  }
  return client;
}

function structuredCompletion(prompt: string, systemMessage: string) {
  const key = createHash("sha256").update(JSON.stringify([MODEL, systemMessage, prompt])).digest("hex");
  const cached = completed.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return Promise.resolve({ data: cached.data, text: "" });
  }
  completed.delete(key);

  const existing = pending.get(key);
  if (existing) return existing;

  const request = requestStructuredCompletion(prompt, systemMessage).then(result => {
    if (result.data) {
      if (completed.size >= CACHE_SIZE) {
        const oldest = completed.keys().next().value;
        if (oldest !== undefined) completed.delete(oldest);
      }
      completed.set(key, { data: result.data, expiresAt: Date.now() + CACHE_TTL });
    }
    return result;
  }).finally(() => pending.delete(key));

  pending.set(key, request);
  return request;
}

async function requestStructuredCompletion(prompt: string, systemMessage: string) {
  const result = await getClient().chat.completions.create({
    messages: [
      { role: "system", content: systemMessage },
      { role: "user", content: prompt },
    ],
    model: MODEL,
    response_format: { type: "json_object" },
  });

  const text = result.choices[0]?.message?.content || "";
  try {
    const data: unknown = JSON.parse(text);
    if (data && typeof data === "object" && !Array.isArray(data)) return { data, text };
  } catch {
    // Endpoint-specific fallbacks handle missing or malformed structured output.
  }
  return { data: null, text };
}

export async function generateSummary(prompt: string): Promise<AISummary> {
  const { data, text } = await structuredCompletion(
    prompt,
    "You are a helpful AI that analyzes codebases. Return the result strictly in valid JSON format without markdown wrapping.",
  );
  if (data) return data as AISummary;
  return {
    overview: text.slice(0, 500),
    architecture: "Could not parse structured response",
    keyComponents: [],
    techStack: [],
    setupInstructions: [],
    goodFirstIssues: [],
  };
}

export async function generateExplanation(prompt: string, signal?: AbortSignal): Promise<string> {
  const result = await getClient().chat.completions.create({
    messages: [
      { role: "system", content: "You are a helpful AI that explains code. Be concise." },
      { role: "user", content: prompt },
    ],
    model: MODEL,
  }, { signal });
  return result.choices[0]?.message?.content || "";
}

export type ChatMessage = { role: "user" | "assistant"; content: string };

export async function* streamChat(systemPrompt: string, messages: ChatMessage[], signal: AbortSignal) {
  const stream = await getClient().chat.completions.create({
    messages: [
      { role: "system", content: "You are RepoLens AI assistant. " + systemPrompt },
      ...messages,
    ],
    model: MODEL,
    stream: true,
  }, { signal });

  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content || "";
    if (text) yield text;
  }
}

export async function generateOnboarding(prompt: string): Promise<OnboardingGuide> {
  const { data, text } = await structuredCompletion(
    prompt,
    "You are a helpful AI that helps onboard developers to a codebase. Return the result strictly in valid JSON format without markdown wrapping.",
  );
  if (data) return data as OnboardingGuide;
  return {
    prerequisites: ["Node.js", "Git"],
    setupSteps: [{ order: 1, title: "Clone the repository", command: "git clone <url>", description: "Clone the repository to your local machine" }],
    firstContributions: ["Check the issues tab for beginner-friendly issues"],
    importantFiles: [],
    contributionWorkflow: text.slice(0, 500),
  };
}

async function generateJSON<T>(prompt: string, systemMessage: string, fallback: T): Promise<T> {
  const { data } = await structuredCompletion(prompt, systemMessage);
  return data ? data as T : fallback;
}

export async function generateRepoOverview(prompt: string) {
  return generateJSON(
    prompt,
    "You are an expert software analyst. Analyze the repository and provide a comprehensive overview. Return valid JSON only.",
    {
      description: "Could not generate overview",
      problemSolved: "Unknown",
      targetUsers: [],
      maturityLevel: "Prototype" as const,
      technologies: [],
      complexity: "Medium" as const,
      bestSuitedFor: [],
      highlights: [],
    }
  );
}

export async function generateCodeQuality(prompt: string) {
  return generateJSON(
    prompt,
    "You are a code quality expert. Score the repository's code quality. Return valid JSON only.",
    {
      overall: 70,
      breakdown: { documentation: 50, testing: 50, naming: 70, architecture: 70, maintainability: 70 },
      suggestions: ["Add more tests", "Improve documentation"],
    }
  );
}

export async function generateHealthMetrics(prompt: string) {
  return generateJSON(
    prompt,
    "You are a repository health expert. Evaluate the health of this codebase. Return valid JSON only.",
    { architecture: 70, documentation: 50, security: 70, testing: 50, maintainability: 70, performance: 70 }
  );
}

export async function generateFeatureExtraction(prompt: string) {
  return generateJSON(
    prompt,
    "You are a feature detection AI. Identify all features implemented in this repository. Return valid JSON only.",
    { features: [] }
  );
}

export async function generateSecurityAnalysis(prompt: string) {
  return generateJSON(
    prompt,
    "You are a security expert. Analyze this repository for security issues. Return valid JSON only.",
    { overallScore: 70, secretsDetected: 0, vulnerabilities: [], exposedAPIs: [], dangerousPermissions: [] }
  );
}

export async function generateAISuggestions(prompt: string) {
  return generateJSON(
    prompt,
    "You are a senior software engineer. Provide actionable improvement suggestions. Return valid JSON only.",
    { suggestions: [] }
  );
}

export async function generateComplexityMetrics(prompt: string) {
  return generateJSON(
    prompt,
    "You are a software complexity analyst. Evaluate the complexity metrics. Return valid JSON only.",
    { maintainability: 70, readability: 70, coupling: 50, documentation: 50, testCoverage: 50, scalability: 70 }
  );
}

export async function generateExecutionFlow(prompt: string) {
  return generateJSON(
    prompt,
    "You are a software architect. Analyze the execution flow of this application. Return valid JSON only.",
    { nodes: [], edges: [] }
  );
}

export async function generateLearningMode(prompt: string) {
  return generateJSON(
    prompt,
    "You are an expert technical educator. Create a learning walkthrough for this codebase. Return valid JSON only.",
    { steps: [] }
  );
}

export async function generateImpactAnalysis(prompt: string) {
  return generateJSON(
    prompt,
    "You are a software impact analyst. Analyze the blast radius of changing this file. Return valid JSON only.",
    { affectedFiles: [], estimatedAffectedCount: 0, riskLevel: "Medium", reasoning: "", dependencies: [], dependents: [] }
  );
}

