import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useAppStore } from "@/store/app-store";

export interface EmergencyContact {
  name: string;
  number: string;
  description: string;
  available: string;
}

export interface ChatSource {
  name: string;
  url: string | null;
  organisation: string | null;
  excerpt: string | null;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Array<ChatSource | string>;
  escalated?: boolean;
  emergencyContacts?: EmergencyContact[];
}

function processSSELine(
  line: string,
  state: {
    fullContent: string;
    isEscalated: boolean;
    sources: Array<ChatSource | string>;
    emergencyContacts: EmergencyContact[] | undefined;
  }
): { done: boolean } {
  if (!line.startsWith("data: ") || line.length <= 6) return { done: false };
  const dataStr = line.substring(6).trim();
  if (dataStr === "[DONE]") return { done: false };

  try {
    const data = JSON.parse(dataStr);

    if (data.done) {
      if (data.sources) state.sources = data.sources;
      return { done: true };
    }

    if (data.content) {
      state.fullContent += data.content;
    }

    if (data.escalated) {
      state.isEscalated = true;
    }

    if (data.emergencyContacts) {
      state.emergencyContacts = data.emergencyContacts;
    }
  } catch {
    // ignore unparseable lines — they may be partial chunks reassembled on next read
  }

  return { done: false };
}

export function useChatStream() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const { mode, language } = useAppStore();
  const abortControllerRef = useRef<AbortController | null>(null);
  const { t } = useTranslation();

  const sendMessage = async (content: string) => {
    if (!content.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content,
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsStreaming(true);

    const assistantId = (Date.now() + 1).toString();
    setMessages((prev) => [
      ...prev,
      { id: assistantId, role: "assistant", content: "" },
    ]);

    let currentConvId = conversationId;

    const streamState = {
      fullContent: "",
      isEscalated: false,
      sources: [] as Array<ChatSource | string>,
      emergencyContacts: undefined as EmergencyContact[] | undefined,
    };

    try {
      if (!currentConvId) {
        const convRes = await fetch("/api/openai/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: content.substring(0, 50),
            mode,
            language,
          }),
        });
        if (!convRes.ok) throw new Error("Failed to create conversation");
        const convData = await convRes.json();
        currentConvId = convData.id;
        setConversationId(currentConvId);
      }

      abortControllerRef.current = new AbortController();
      const res = await fetch(
        `/api/openai/conversations/${currentConvId}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content, mode, language }),
          signal: abortControllerRef.current.signal,
        }
      );

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let lineBuffer = "";

      outer: while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        lineBuffer += decoder.decode(value, { stream: true });

        const lines = lineBuffer.split("\n");
        lineBuffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trimEnd();
          if (!trimmed) continue;
          const { done: streamDone } = processSSELine(trimmed, streamState);

          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content: streamState.fullContent,
                    escalated: streamState.isEscalated,
                    emergencyContacts: streamState.emergencyContacts,
                  }
                : m
            )
          );

          if (streamDone) break outer;
        }
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: streamState.fullContent,
                escalated: streamState.isEscalated,
                sources: streamState.sources,
                emergencyContacts: streamState.emergencyContacts,
              }
            : m
        )
      );
    } catch (error: unknown) {
      const err = error as Error;
      if (err?.name !== "AbortError") {
        console.error("Chat streaming error:", err);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content:
                    t("common.error"),
                }
              : m
          )
        );
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const stopStream = () => {
    abortControllerRef.current?.abort();
  };

  return { messages, isStreaming, sendMessage, stopStream, setMessages, conversationId };
}
