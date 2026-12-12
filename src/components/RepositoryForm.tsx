"use client";

import { useId, useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, GitFork, Loader2 } from "lucide-react";

function repositoryPath(value: string) {
  const text = value.trim();
  // GitHub links may include a branch, query string, or .git suffix.
  const link = text.match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+)(?:[/?#].*)?$/i);
  const parts = link ?? text.match(/^([\w.-]+)\/([\w.-]+)\/?$/);
  if (!parts) return null;
  const [, owner, name] = parts;
  const repo = name.replace(/\.git$/i, "");
  if (!repo || /^\.{1,2}$/.test(repo) || /^\.{1,2}$/.test(owner)) return null;
  return `/dashboard/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
}

export function RepositoryForm({ examples = false }: { examples?: boolean }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const router = useRouter();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const path = repositoryPath(value);
    if (!path) {
      setError("Enter a GitHub repository URL or an owner/repo pair.");
      input.current?.focus();
      return;
    }
    startTransition(() => router.push(path));
  }

  return (
    <form onSubmit={submit} className="repo-form">
      <label htmlFor={id} className="small-label">Repository URL</label>
      <div className="entry-field">
        <GitFork size={17} aria-hidden="true" />
        <input id={id} ref={input} value={value} type="text" spellCheck={false} autoCapitalize="none" autoCorrect="off"
          placeholder="github.com/owner/repo" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}
          onChange={event => { setValue(event.target.value); setError(""); }} />
        <button className="analyze-button" type="submit" disabled={pending}>
          {pending ? <>Opening <Loader2 className="animate-spin" size={16} /></> : <>Analyze <ArrowRight size={16} /></>}
        </button>
      </div>
      {error && <p className="form-error" id={`${id}-error`} role="alert">{error}</p>}
      {examples && <div className="examples"><span>Try</span>
        {["facebook/react", "vercel/next.js", "microsoft/vscode"].map(example =>
          <button key={example} type="button" onClick={() => { setValue(example); setError(""); input.current?.focus(); }}>{example}</button>
        )}
      </div>}
    </form>
  );
}
