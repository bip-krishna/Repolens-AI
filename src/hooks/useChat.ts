"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import type { ChatMessage } from "@/types";

export function useChat(repoName: string, treeStr: string, summary: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || abortRef.current) return;
    const controller = new AbortController();
    abortRef.current = controller;
    const timestamp = new Date();
    const userMsg: ChatMessage = { id: `user-${timestamp.getTime()}`, role: "user", content, timestamp };
    const aiMsg: ChatMessage = { id: `ai-${timestamp.getTime()}`, role: "assistant", content: "", timestamp };
    setMessages(prev => [...prev, userMsg, aiMsg]);
    setIsStreaming(true);

    function updateReply(content: string) {
      setMessages(prev => prev.map(message => message.id === aiMsg.id ? { ...message, content } : message));
    }

    let answer = "";
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(({ role, content }) => ({ role, content })),
          repoName, treeStr, summary,
        }),
        signal: controller.signal,
      });
      if (!res.ok) {
        const payload = await res.json().catch(() => null);
        throw new Error(payload?.error || "Chat is unavailable. Try again.");
      }
      if (!res.body) throw new Error("The server returned an empty response.");

      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let pending = "";
      let finished = false;
      while (!finished) {
        const { done, value } = await reader.read();
        // A network chunk can end in the middle of an event or a character.
        const lines = (pending + (value ?? "")).split("\n");
        pending = done ? "" : lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const event = JSON.parse(line.slice(6));
          if (event.error) throw new Error(event.error);
          if (event.content) {
            answer += event.content;
            updateReply(answer);
          }
          if (event.done) finished = true;
        }
        if (done) break;
      }
      if (!answer) updateReply("The server returned an empty response.");
    } catch (error) {
      if (controller.signal.aborted) {
        updateReply(answer || "Response stopped.");
      } else {
        const reason = error instanceof Error ? error.message : "Chat is unavailable. Try again.";
        updateReply(answer ? `${answer}\n\n${reason}` : reason);
      }
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  }, [messages, repoName, treeStr, summary]);

  const stopStreaming = useCallback(() => abortRef.current?.abort(), []);
  return { messages, sendMessage, isStreaming, stopStreaming };
}
