import { useState, useMemo } from "react";
import { differenceInDays, addDays, format, isAfter, startOfToday, type Locale } from "date-fns";
import { enIE } from "date-fns/locale/en-IE";
import { pl } from "date-fns/locale/pl";
import { ro } from "date-fns/locale/ro";
import { pt } from "date-fns/locale/pt";
import { uk } from "date-fns/locale/uk";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarDays, CheckCircle2, AlertTriangle, Clock, Info, PhoneCall } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAppStore } from "@/store/app-store";

// Irish law timeline constants (days from LMP)
const GP_EMA_LAST_DAY = 69;    // 9+6 weeks — last day GP can provide EMA in the community
const LAST_CONSULT_DAY = 81;   // 11+4 weeks — last day for first consultation given 3-day mandatory wait
const HARD_LIMIT_DAYS = 84;    // 12+0 weeks — absolute legal limit on-request (Section 12)
const DISPLAY_END_DAYS = 91;   // 13 weeks — right edge of visual timeline

const WEEK_MARKERS = [4, 6, 8, 10, 12];

// date-fns has no Irish (ga) locale — fall back to Irish English
const DATE_FNS_LOCALES: Record<string, Locale> = { en: enIE, "ga": enIE, pl, ro, pt, uk };

interface Zone {
  startDay: number;
  endDay: number;
  color: string;
  barLabelKey: string;
  legendKey: string;
}

const ZONES: Zone[] = [
  { startDay: 0,                endDay: GP_EMA_LAST_DAY,    color: "bg-emerald-400",                        barLabelKey: "calc.bar_gp",         legendKey: "calc.legend_gp" },
  { startDay: GP_EMA_LAST_DAY,  endDay: LAST_CONSULT_DAY,  color: "bg-amber-400",                          barLabelKey: "calc.bar_specialist",  legendKey: "calc.legend_specialist" },
  { startDay: LAST_CONSULT_DAY, endDay: HARD_LIMIT_DAYS,   color: "bg-orange-500",                         barLabelKey: "",                     legendKey: "calc.legend_urgent" },
  { startDay: HARD_LIMIT_DAYS,  endDay: DISPLAY_END_DAYS,  color: "bg-slate-300 dark:bg-slate-600",        barLabelKey: "",                     legendKey: "calc.legend_beyond" },
];

function daysToPct(days: number) {
  return Math.min(100, Math.max(0, (days / DISPLAY_END_DAYS) * 100));
}

type StatusLevel = "safe" | "referral" | "urgent" | "over";

interface StatusData {
  level: StatusLevel;
  days: number;
  lmp: Date;
  bg: string;
  border: string;
  headingColor: string;
  icon: React.ReactNode;
}

function getStatusData(days: number, lmp: Date): StatusData {
  if (days <= GP_EMA_LAST_DAY) {
    return {
      level: "safe", days, lmp,
      bg: "bg-emerald-50 dark:bg-emerald-950/30",
      border: "border-emerald-200 dark:border-emerald-800",
      headingColor: "text-emerald-800 dark:text-emerald-300",
      icon: <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />,
    };
  }
  if (days <= LAST_CONSULT_DAY) {
    return {
      level: "referral", days, lmp,
      bg: "bg-amber-50 dark:bg-amber-950/30",
      border: "border-amber-200 dark:border-amber-800",
      headingColor: "text-amber-800 dark:text-amber-300",
      icon: <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />,
    };
  }
  if (days < HARD_LIMIT_DAYS) {
    return {
      level: "urgent", days, lmp,
      bg: "bg-red-50 dark:bg-red-950/30",
      border: "border-red-200 dark:border-red-800",
      headingColor: "text-red-800 dark:text-red-300",
      icon: <Clock className="w-6 h-6 text-red-600 shrink-0 animate-pulse" />,
    };
  }
  return {
    level: "over", days, lmp,
    bg: "bg-slate-50 dark:bg-slate-900/50",
    border: "border-slate-200 dark:border-slate-700",
    headingColor: "text-slate-700 dark:text-slate-300",
    icon: <Info className="w-6 h-6 text-slate-500 shrink-0" />,
  };
}

export function PregnancyCalculator() {
  const { t } = useTranslation();
  const language = useAppStore((s) => s.language);
  const locale = DATE_FNS_LOCALES[language] ?? enIE;

  const [lmpValue, setLmpValue] = useState("");
  const todayStr = format(startOfToday(), "yyyy-MM-dd");
  const minDate = format(addDays(startOfToday(), -140), "yyyy-MM-dd");

  function fmtWeeks(days: number): string {
    const w = Math.floor(days / 7);
    const d = days % 7;
    if (d === 0) return t("calc.gest_wonly", { w });
    if (d === 1) return t("calc.gest_wd1", { w });
    return t("calc.gest_wdx", { w, d });
  }

  function fmtDate(d: Date): string {
    return format(d, "d MMMM yyyy", { locale });
  }

  const result = useMemo(() => {
    if (!lmpValue) return null;
    const lmp = new Date(lmpValue + "T00:00:00");
    if (isNaN(lmp.getTime())) return null;
    if (isAfter(lmp, startOfToday())) return null;
    const days = differenceInDays(startOfToday(), lmp);
    if (days < 0) return null;
    return { days, lmp, status: getStatusData(days, lmp) };
  }, [lmpValue]);

  const markerPct = result ? daysToPct(result.days) : null;

  function renderStatusText(status: StatusData): { heading: string; body: string; note?: string } {
    const { level, days, lmp } = status;
    const gest = fmtWeeks(days);
    const gpLastDate   = fmtDate(addDays(lmp, GP_EMA_LAST_DAY));
    const lastConsDate = fmtDate(addDays(lmp, LAST_CONSULT_DAY));
    const hardDate     = fmtDate(addDays(lmp, HARD_LIMIT_DAYS));
    const remaining    = HARD_LIMIT_DAYS - days;
    const daysToReferral = GP_EMA_LAST_DAY - days;

    if (level === "safe") {
      return {
        heading: t("calc.safe_heading", { gest }),
        body:    t("calc.safe_body",    { gpLastDate }),
        note:    daysToReferral === 1
          ? t("calc.safe_note_one")
          : t("calc.safe_note_other", { count: daysToReferral }),
      };
    }
    if (level === "referral") {
      return {
        heading: t("calc.referral_heading", { gest }),
        body:    t("calc.referral_body",    { lastConsDate, hardDate }),
        note:    remaining === 1
          ? t("calc.referral_note_one")
          : t("calc.referral_note_other", { count: remaining }),
      };
    }
    if (level === "urgent") {
      return {
        heading: remaining === 1
          ? t("calc.urgent_heading_one", { gest })
          : t("calc.urgent_heading_other", { gest, count: remaining }),
        body: t("calc.urgent_body", { hardDate }),
      };
    }
    return {
      heading: t("calc.over_heading", { gest }),
      body:    t("calc.over_body",    { hardDate }),
    };
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="bg-card rounded-3xl border-2 border-border shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-border flex items-center gap-3">
          <div className="bg-primary/10 p-2.5 rounded-xl">
            <CalendarDays className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-bold text-foreground text-lg leading-tight">{t("calc.title")}</h3>
            <p className="text-xs text-muted-foreground">{t("calc.subtitle")}</p>
          </div>
        </div>

        <div className="px-6 pt-5 pb-6 space-y-5">
          {/* Date input */}
          <div className="space-y-2">
            <label htmlFor="lmp-input" className="text-sm font-semibold text-foreground">
              {t("calc.lmp_label")}
            </label>
            <input
              id="lmp-input"
              type="date"
              value={lmpValue}
              onChange={(e) => setLmpValue(e.target.value)}
              max={todayStr}
              min={minDate}
              className="w-full sm:w-56 rounded-xl border-2 border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground focus:outline-none focus:border-primary transition-colors cursor-pointer"
            />
          </div>

          {/* Timeline bar — always visible */}
          <div className="space-y-2">
            <div className="relative h-10 rounded-full overflow-hidden flex shadow-inner bg-muted">
              {ZONES.map((z) => {
                const leftPct  = daysToPct(z.startDay);
                const widthPct = daysToPct(z.endDay) - leftPct;
                return (
                  <div
                    key={z.legendKey}
                    className={`${z.color} h-full absolute top-0`}
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    title={t(z.legendKey)}
                  />
                );
              })}

              {/* Zone labels inside bar */}
              <span className="absolute text-[10px] font-bold text-white/90 top-1/2 -translate-y-1/2 pointer-events-none select-none" style={{ left: "2%" }}>
                {t("calc.bar_gp")}
              </span>
              <span className="absolute text-[10px] font-bold text-white/90 top-1/2 -translate-y-1/2 pointer-events-none select-none hidden sm:block" style={{ left: "78%" }}>
                {t("calc.bar_specialist")}
              </span>

              {/* Milestone lines */}
              {[
                { day: GP_EMA_LAST_DAY,  label: "9+6w" },
                { day: LAST_CONSULT_DAY, label: "11+4w" },
                { day: HARD_LIMIT_DAYS,  label: "12w" },
              ].map(({ day, label }) => (
                <div
                  key={day}
                  className="absolute top-0 h-full w-0.5 bg-white/60"
                  style={{ left: `${daysToPct(day)}%` }}
                >
                  <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] font-bold text-muted-foreground whitespace-nowrap">
                    {label}
                  </span>
                </div>
              ))}

              {/* You are here marker */}
              {markerPct !== null && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-10"
                  style={{ left: `${markerPct}%` }}
                >
                  <div className="relative flex flex-col items-center">
                    <div className="w-5 h-5 rounded-full bg-white border-2 border-foreground shadow-lg flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-foreground" />
                    </div>
                    <span className="absolute top-6 text-[10px] font-bold text-foreground whitespace-nowrap bg-background/90 px-1 rounded shadow">
                      {t("calc.you_marker")}
                    </span>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Week labels */}
            <div className="relative h-4">
              {WEEK_MARKERS.map((w) => {
                const pct = daysToPct(w * 7);
                return (
                  <span
                    key={w}
                    className="absolute text-[10px] text-muted-foreground -translate-x-1/2"
                    style={{ left: `${pct}%` }}
                  >
                    {w}w
                  </span>
                );
              })}
              <span className="absolute text-[10px] text-muted-foreground -translate-x-1/2" style={{ left: "0%" }}>LMP</span>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-3 text-xs">
            {ZONES.map((z) => (
              <div key={z.legendKey} className="flex items-center gap-1.5">
                <div className={`w-3 h-3 rounded-sm shrink-0 ${z.color}`} />
                <span className="text-muted-foreground">{t(z.legendKey)}</span>
              </div>
            ))}
          </div>

          {/* Result panel */}
          <AnimatePresence mode="wait">
            {result && (() => {
              const { heading, body, note } = renderStatusText(result.status);
              const { bg, border, headingColor, icon, level } = result.status;
              return (
                <motion.div
                  key={result.days}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className={`rounded-2xl border-2 p-4 ${bg} ${border}`}
                >
                  <div className="flex items-start gap-3 mb-2">
                    {icon}
                    <p className={`font-bold text-sm leading-snug ${headingColor}`}>
                      {heading}
                    </p>
                  </div>
                  <p className="text-sm text-foreground/80 leading-relaxed mb-2">
                    {body}
                  </p>
                  {note && (
                    <p className={`text-xs font-semibold ${headingColor}`}>
                      {note}
                    </p>
                  )}

                  {/* CTA */}
                  {(level === "urgent" || level === "referral") && (
                    <a
                      href="tel:1800828010"
                      className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
                    >
                      <PhoneCall className="w-4 h-4" />
                      {t("calc.cta_phone")}
                    </a>
                  )}
                </motion.div>
              );
            })()}
          </AnimatePresence>

          {/* Disclaimer */}
          <p className="text-xs text-muted-foreground leading-relaxed border-t border-border pt-3">
            {t("calc.disclaimer")}
          </p>
        </div>
      </div>
    </div>
  );
}
