import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useAppStore } from "@/store/app-store";
import { useChatStream } from "@/hooks/use-chat-stream";
import {
  Send,
  User,
  Stethoscope,
  AlertTriangle,
  ShieldAlert,
  FileText,
  Info,
  MessageCircle,
  HeartPulse,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import clsx from "clsx";
import { motion } from "framer-motion";
import type { EmergencyContact, ChatSource } from "@/hooks/use-chat-stream";

const EMERGENCY_NUMBERS = new Set(["112", "999"]);

function normalizeNumbers(raw: string): string[] {
  return raw.split(/[\s/,|]+/).map((p) => p.replace(/\D/g, "")).filter(Boolean);
}

function hasEmergencyContact(contacts: EmergencyContact[]): boolean {
  return contacts.some((c) =>
    normalizeNumbers(c.number).some((n) => EMERGENCY_NUMBERS.has(n))
  );
}

export default function Chat() {
  const { t } = useTranslation();
  const { mode } = useAppStore();

  function getFallbackContacts(): EmergencyContact[] {
    return [
      { name: t("urgent.my_options_name"), number: "1800 828 010", description: "", available: "" },
      { name: t("urgent.samaritans_name"), number: "116 123", description: "", available: "" },
      { name: t("urgent.womens_aid_name"), number: "1800 341 900", description: "", available: "" },
    ];
  }
  const { messages, isStreaming, sendMessage } = useChatStream();
  const [input, setInput] = useState("");
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    sendMessage(input);
    setInput("");
  };

  const handleQuickAction = (action: string) => {
    sendMessage(action);
  };

  const patientQuestions = [
    t('chat.q1_patient'),
    t('chat.q2_patient'),
    t('chat.q3_patient'),
    t('chat.q4_patient'),
  ];

  const clinicianQuestions = [
    t('chat.q1_clinician'),
    t('chat.q2_clinician'),
    t('chat.q3_clinician'),
    t('chat.q4_clinician'),
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-9rem)] max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-4">
      <div className="bg-card rounded-2xl p-4 sm:p-5 mb-4 shadow-sm border border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <MessageCircle className="text-primary w-5 h-5" />
            {t('chat.title')}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {mode === "patient" ? t('chat.mode_patient') : t('chat.mode_clinician')}
          </p>
        </div>
        <div className="bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5" />
          {t('chat.edu_only')}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto rounded-3xl bg-secondary/20 border border-border p-4 sm:p-6 mb-4 space-y-5">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center max-w-2xl mx-auto space-y-5">
            <div className="w-16 h-16 bg-card rounded-full flex items-center justify-center shadow-lg border border-border">
              {mode === "patient" ? (
                <User className="w-8 h-8 text-primary" />
              ) : (
                <Stethoscope className="w-8 h-8 text-primary" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold">{t('chat.welcome')}</h2>
              <p className="text-sm text-muted-foreground mt-2 max-w-md">
                {t("chat.disclaimer")}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              {(mode === "patient" ? patientQuestions : clinicianQuestions).map(
                (q) => (
                  <button
                    key={q}
                    onClick={() => handleQuickAction(q)}
                    className="bg-card hover:bg-primary/5 hover:border-primary border border-border p-4 rounded-xl text-sm font-medium text-left transition-colors"
                  >
                    {q}
                  </button>
                )
              )}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            key={msg.id}
            className={clsx(
              "flex w-full",
              msg.role === "user" ? "justify-end" : "justify-start"
            )}
          >
            <div
              className={clsx(
                "max-w-[85%] sm:max-w-[75%] rounded-3xl p-4 sm:p-5 shadow-sm",
                msg.role === "user"
                  ? "bg-primary text-primary-foreground rounded-br-sm"
                  : msg.escalated
                    ? "bg-destructive/5 border-2 border-destructive text-foreground rounded-bl-sm w-full max-w-full"
                    : "bg-card border border-border text-foreground rounded-bl-sm"
              )}
            >
              {msg.escalated ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5 text-destructive font-bold border-b border-destructive/20 pb-3">
                    <ShieldAlert className="w-5 h-5" />
                    {t("chat.escalation_alert")}
                  </div>
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown>
                      {msg.content
                        .replace(/\[ESCALATION:[^\]]+\]\s*/g, "")
                        .trim()}
                    </ReactMarkdown>
                  </div>
                  <p className="text-sm font-semibold text-foreground">{t('chat.escalation_contacts')}</p>
                  <div className="bg-background rounded-xl p-4 border border-destructive/20 space-y-2.5">
                    {(() => {
                      const contacts = msg.emergencyContacts ?? getFallbackContacts();
                      const showEmergencyRow = !hasEmergencyContact(contacts);
                      return (
                        <>
                          {showEmergencyRow && (
                            <a
                              href="tel:112"
                              className="flex items-center gap-3 text-foreground font-bold hover:text-destructive transition-colors"
                            >
                              <div className="bg-destructive/10 p-2 rounded-lg text-destructive">
                                <AlertTriangle className="w-4 h-4" />
                              </div>
                              {t('urgent.emergency')}: 112 / 999
                            </a>
                          )}
                          {contacts.map((contact) => (
                            <a
                              key={contact.number}
                              href={`tel:${contact.number.replace(/\s/g, "")}`}
                              className={`flex items-center gap-3 text-foreground font-semibold hover:text-primary transition-colors ${
                                EMERGENCY_NUMBERS.has(contact.number.replace(/\s/g, ""))
                                  ? "!hover:text-destructive font-bold"
                                  : ""
                              }`}
                            >
                              <div className={`p-2 rounded-lg ${
                                EMERGENCY_NUMBERS.has(contact.number.replace(/\s/g, ""))
                                  ? "bg-destructive/10 text-destructive"
                                  : "bg-primary/10 text-primary"
                              }`}>
                                {EMERGENCY_NUMBERS.has(contact.number.replace(/\s/g, ""))
                                  ? <AlertTriangle className="w-4 h-4" />
                                  : <HeartPulse className="w-4 h-4" />
                                }
                              </div>
                              <span><span className="font-bold">{contact.name}</span>: {contact.number}</span>
                            </a>
                          ))}
                        </>
                      );
                    })()}
                  </div>
                </div>
              ) : (
                <div
                  className={clsx(
                    "prose prose-sm max-w-none",
                    msg.role === "user"
                      ? "prose-invert text-primary-foreground"
                      : "dark:prose-invert"
                  )}
                >
                  {msg.content ? (
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  ) : (
                    <div className="flex space-x-1 h-6 items-center" aria-label={t('chat.typing')}>
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                    </div>
                  )}

                  {msg.role === "assistant" &&
                    !msg.escalated &&
                    msg.sources &&
                    msg.sources.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-border/50 space-y-1.5">
                        {msg.sources.map((source, i) => {
                          const isObj = typeof source === "object" && source !== null;
                          const src = isObj ? (source as ChatSource) : null;
                          const name = src ? src.name : source as string;
                          const url = src?.url ?? null;
                          const excerpt = src?.excerpt ?? null;
                          return (
                            <div key={i} className="flex flex-col gap-0.5">
                              {url ? (
                                <a
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={t('chat.view_source')}
                                  className="inline-flex items-center gap-1 text-xs font-medium bg-secondary text-primary px-2 py-0.5 rounded-md border border-primary/20 hover:bg-primary/10 transition-colors self-start"
                                >
                                  <FileText className="w-3 h-3" /> {name}
                                </a>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-medium bg-secondary text-secondary-foreground px-2 py-0.5 rounded-md border border-border self-start">
                                  <FileText className="w-3 h-3" /> {name}
                                </span>
                              )}
                              {excerpt && (
                                <p className="text-xs text-muted-foreground pl-2 border-l border-border/50 ml-1">
                                  {excerpt}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                </div>
              )}
            </div>
          </motion.div>
        ))}
        <div ref={endOfMessagesRef} />
      </div>

      <form onSubmit={handleSubmit}>
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isStreaming}
            placeholder={t("chat.placeholder")}
            className="w-full pl-5 pr-14 py-4 rounded-2xl border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 bg-card text-foreground transition-all shadow-lg disabled:opacity-50 text-sm"
          />
          <button
            type="submit"
            disabled={!input.trim() || isStreaming}
            aria-label={t('chat.send')}
            className="absolute right-3 bg-primary text-primary-foreground p-2.5 rounded-xl hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isStreaming ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
        <p className="text-center text-xs text-muted-foreground mt-2">
          {t('chat.footnote')}
        </p>
      </form>
    </div>
  );
}
