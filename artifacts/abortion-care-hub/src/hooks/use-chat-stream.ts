import { useState, useRef } from "react";
import { useAppStore } from "@/store/app-store";

export interface EmergencyContact {
  name: string;
  number: string;
  description: string;
  available: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  escalated?: boolean;
  emergencyContacts?: EmergencyContact[];
}

export function useChatStream() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const { mode, language } = useAppStore();
  const abortControllerRef = useRef<AbortController | null>(null);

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
    let currentEmergencyContacts: EmergencyContact[] | undefined;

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
      let fullContent = "";
      let isEscalated = false;
      let sources: string[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (!line.startsWith("data: ") || line.length <= 6) continue;
          const dataStr = line.substring(6).trim();
          if (dataStr === "[DONE]") continue;

          try {
            const data = JSON.parse(dataStr);

            if (data.done) {
              if (data.sources) sources = data.sources;
              break;
            }

            if (data.content) {
              fullContent += data.content;

              if (
                data.escalated ||
                fullContent.includes("[ESCALATION:")
              ) {
                isEscalated = true;
                if (data.emergencyContacts) {
                  currentEmergencyContacts = data.emergencyContacts;
                }
              }

              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? { ...m, content: fullContent, escalated: isEscalated, emergencyContacts: currentEmergencyContacts }
                    : m
                )
              );
            }
          } catch {
            // ignore parse errors for partial chunks
          }
        }
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: fullContent, escalated: isEscalated, sources, emergencyContacts: currentEmergencyContacts }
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
                    "Sorry, I encountered an error connecting to the service. Please try again.",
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
