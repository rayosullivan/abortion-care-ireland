import { Link } from "wouter";
import { useListTopics } from "@workspace/api-client-react";
import { useAppStore } from "@/store/app-store";
import { useTranslation } from "react-i18next";
import {
  BookOpen,
  AlertTriangle,
  ShieldAlert,
  HeartPulse,
  Scale,
  Pill,
  Clock,
  ArrowRight,
  MessageCircle,
  Shield,
  Stethoscope,
  HelpCircle,
  MapPin,
} from "lucide-react";

const IconMap: Record<string, React.ReactNode> = {
  Scale: <Scale className="w-5 h-5" />,
  Clock: <Clock className="w-5 h-5" />,
  AlertTriangle: <AlertTriangle className="w-5 h-5" />,
  Pill: <Pill className="w-5 h-5" />,
  Hospital: <Stethoscope className="w-5 h-5" />,
  HeartPulse: <HeartPulse className="w-5 h-5" />,
  Heart: <HeartPulse className="w-5 h-5" />,
  ShieldAlert: <ShieldAlert className="w-5 h-5" />,
  Shield: <Shield className="w-5 h-5" />,
  MessageCircle: <MessageCircle className="w-5 h-5" />,
  Stethoscope: <Stethoscope className="w-5 h-5" />,
  MapPin: <MapPin className="w-5 h-5" />,
  HelpCircle: <HelpCircle className="w-5 h-5" />,
  BookOpen: <BookOpen className="w-5 h-5" />,
};

export default function Topics() {
  const { t } = useTranslation();
  const { language } = useAppStore();
  const { data: topics, isLoading } = useListTopics({ lang: language });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{t('topics.title')}</h1>
        <p className="text-muted-foreground max-w-2xl">
          {t('topics.subtitle')}
        </p>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-card rounded-2xl h-48 border border-border animate-pulse" />
          ))}
        </div>
      )}

      {topics && topics.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {topics.map((topic) => (
            <Link
              key={topic.slug}
              href={`/topics/${topic.slug}`}
              className="group bg-card rounded-2xl p-5 border border-border hover:border-primary shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
            >
              <div className="bg-secondary w-11 h-11 rounded-xl flex items-center justify-center text-primary mb-4 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                {IconMap[topic.icon ?? "BookOpen"] ?? <BookOpen className="w-5 h-5" />}
              </div>
              <h3 className="text-base font-bold mb-2 text-foreground group-hover:text-primary transition-colors leading-snug">
                {topic.title}
              </h3>
              <p className="text-muted-foreground text-sm flex-1 mb-4 leading-relaxed">
                {topic.summary}
              </p>
              {topic.category && (
                <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-md w-fit mb-3">
                  {topic.category}
                </span>
              )}
              <div className="flex items-center gap-2 text-primary font-semibold text-sm mt-auto">
                {t('topics.read_guide')}{" "}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
