import { useParams, Link } from "wouter";
import { ArrowLeft, BookOpen, AlertTriangle, FileText } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useGetTopic } from "@workspace/api-client-react";
import { useAppStore } from "@/store/app-store";
import { useTranslation } from "react-i18next";

export default function TopicDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useAppStore();
  const { t } = useTranslation();

  const { data: topic, isLoading, isError } = useGetTopic(slug ?? "", { lang: language });

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <Link
        href="/topics"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary font-medium mb-6 transition-colors text-sm"
      >
        <ArrowLeft className="w-4 h-4" /> {t("topics.back")}
      </Link>

      {isLoading && (
        <div className="bg-card border border-border rounded-3xl p-8 shadow-lg animate-pulse h-96" />
      )}

      {isError && (
        <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-5 text-destructive">
          {t("topics.error_load")}
        </div>
      )}

      {topic && (
        <div className="bg-card border border-border rounded-3xl p-6 md:p-10 shadow-lg shadow-black/5">
          <div className="flex items-center gap-3 mb-6 pb-6 border-b border-border">
            <div className="bg-primary/10 p-2.5 rounded-2xl text-primary">
              <BookOpen className="w-6 h-6" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold">{topic.title}</h1>
          </div>

          <div className="prose prose-sm md:prose dark:prose-invert max-w-none mb-8 prose-headings:font-bold prose-headings:text-foreground prose-a:text-primary prose-strong:text-foreground">
            <ReactMarkdown>{topic.content}</ReactMarkdown>
          </div>

          <div className="bg-secondary/50 rounded-2xl p-5 border border-border flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> {t("topics.sources_label")}
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {(topic.sources as string[] | undefined)?.map((s: string) => (
                  <span
                    key={s}
                    className="bg-background border border-border text-foreground px-2.5 py-0.5 rounded-lg text-xs font-medium flex items-center gap-1"
                  >
                    <FileText className="w-3 h-3 text-muted-foreground" />
                    {s}
                  </span>
                ))}
              </div>
            </div>
            {topic.lastReviewed && (
              <p className="text-xs text-muted-foreground shrink-0">
                {t("topics.last_reviewed")} {topic.lastReviewed}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
