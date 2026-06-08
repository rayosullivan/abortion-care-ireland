import { useState, useMemo } from "react";
import { differenceInDays, addDays, format, isAfter, isBefore, isToday, startOfToday } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarDays, CheckCircle2, AlertTriangle, Clock, Info, PhoneCall } from "lucide-react";

// Irish law timeline constants (days from LMP)
const GP_EMA_LAST_DAY = 69;    // 9+6 weeks — last day GP can provide EMA in the community
const LAST_CONSULT_DAY = 81;   // 11+4 weeks — last day for first consultation given 3-day mandatory wait
const HARD_LIMIT_DAYS = 84;    // 12+0 weeks — absolute legal limit on-request (Section 12)
const DISPLAY_END_DAYS = 91;   // 13 weeks — right edge of visual timeline

interface Zone {
  startDay: number;
  endDay: number;
  color: string;
  label: string;
}

const ZONES: Zone[] = [
  { startDay: 0,                endDay: GP_EMA_LAST_DAY,    color: "bg-emerald-400",        label: "GP EMA" },
  { startDay: GP_EMA_LAST_DAY,  endDay: LAST_CONSULT_DAY,  color: "bg-amber-400",          label: "Specialist" },
  { startDay: LAST_CONSULT_DAY, endDay: HARD_LIMIT_DAYS,   color: "bg-orange-500",         label: "Urgent" },
  { startDay: HARD_LIMIT_DAYS,  endDay: DISPLAY_END_DAYS,  color: "bg-slate-300 dark:bg-slate-600", label: "Over limit" },
];

const WEEK_MARKERS = [4, 6, 8, 10, 12];

function daysToPct(days: number) {
  return Math.min(100, Math.max(0, (days / DISPLAY_END_DAYS) * 100));
}

function fmtWeeks(days: number) {
  const w = Math.floor(days / 7);
  const d = days % 7;
  return d === 0 ? `${w} weeks` : `${w} weeks ${d} day${d !== 1 ? "s" : ""}`;
}

type StatusLevel = "safe" | "referral" | "urgent" | "over";

interface Status {
  level: StatusLevel;
  heading: string;
  body: string;
  note?: string;
  bg: string;
  border: string;
  headingColor: string;
  icon: React.ReactNode;
}

function getStatus(days: number, lmp: Date): Status {
  const gest = fmtWeeks(days);
  const gpLastDate   = format(addDays(lmp, GP_EMA_LAST_DAY),   "d MMMM yyyy");
  const lastConsDate = format(addDays(lmp, LAST_CONSULT_DAY),  "d MMMM yyyy");
  const hardDate     = format(addDays(lmp, HARD_LIMIT_DAYS),   "d MMMM yyyy");
  const remaining    = HARD_LIMIT_DAYS - days;

  if (days <= GP_EMA_LAST_DAY) {
    const daysToReferral = GP_EMA_LAST_DAY - days;
    return {
      level: "safe",
      heading: `${gest} pregnant — GP Early Medical Abortion available`,
      body: `You are within the GP EMA window. A GP can prescribe mifepristone and misoprostol directly in the community. Don't delay — the last day for GP EMA is ${gpLastDate} (9 weeks 6 days). After that you will need a hospital or specialist referral.`,
      note: `You have ${daysToReferral} day${daysToReferral !== 1 ? "s" : ""} before a hospital referral becomes necessary.`,
      bg: "bg-emerald-50 dark:bg-emerald-950/30",
      border: "border-emerald-200 dark:border-emerald-800",
      headingColor: "text-emerald-800 dark:text-emerald-300",
      icon: <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />,
    };
  }

  if (days <= LAST_CONSULT_DAY) {
    return {
      level: "referral",
      heading: `${gest} pregnant — Hospital or specialist referral needed`,
      body: `GP Early Medical Abortion in the community is no longer available. You need a referral to a hospital or specialist service. There is a mandatory 3-day wait between your first consultation and treatment, so the last date to have your first consultation is ${lastConsDate}. The 12-week legal deadline is ${hardDate}.`,
      note: `You have ${remaining} day${remaining !== 1 ? "s" : ""} until the 12-week deadline. Act now.`,
      bg: "bg-amber-50 dark:bg-amber-950/30",
      border: "border-amber-200 dark:border-amber-800",
      headingColor: "text-amber-800 dark:text-amber-300",
      icon: <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />,
    };
  }

  if (days < HARD_LIMIT_DAYS) {
    return {
      level: "urgent",
      heading: `${gest} pregnant — ${remaining} day${remaining !== 1 ? "s" : ""} remaining — contact a doctor today`,
      body: `You are within the mandatory 3-day waiting period. You must have your first consultation today or tomorrow for treatment to still fall within the 12-week legal limit (${hardDate}). Contact a healthcare provider immediately or call My Options on 1800 828 010 (free, confidential, 24/7).`,
      bg: "bg-red-50 dark:bg-red-950/30",
      border: "border-red-200 dark:border-red-800",
      headingColor: "text-red-800 dark:text-red-300",
      icon: <Clock className="w-6 h-6 text-red-600 shrink-0 animate-pulse" />,
    };
  }

  return {
    level: "over",
    heading: `${gest} pregnant — beyond the 12-week on-request limit`,
    body: `The 12-week limit for termination on request (Section 12) passed on ${hardDate}. Termination may still be possible in specific circumstances — risk to life or health, or fatal fetal anomaly — under Sections 9, 10, or 11 of the Health (Regulation of Termination of Pregnancy) Act 2018. Contact a GP, a hospital, or My Options on 1800 828 010 to discuss your options.`,
    bg: "bg-slate-50 dark:bg-slate-900/50",
    border: "border-slate-200 dark:border-slate-700",
    headingColor: "text-slate-700 dark:text-slate-300",
    icon: <Info className="w-6 h-6 text-slate-500 shrink-0" />,
  };
}

export function PregnancyCalculator() {
  const [lmpValue, setLmpValue] = useState("");
  const todayStr = format(startOfToday(), "yyyy-MM-dd");

  // earliest sensible LMP = 20 weeks ago; latest = today
  const minDate = format(addDays(startOfToday(), -140), "yyyy-MM-dd");

  const result = useMemo(() => {
    if (!lmpValue) return null;
    const lmp = new Date(lmpValue + "T00:00:00");
    if (isNaN(lmp.getTime())) return null;
    if (isAfter(lmp, startOfToday())) return null;
    const days = differenceInDays(startOfToday(), lmp);
    if (days < 0) return null;
    return { days, lmp, status: getStatus(days, lmp) };
  }, [lmpValue]);

  const markerPct = result ? daysToPct(result.days) : null;

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="bg-card rounded-3xl border-2 border-border shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-border flex items-center gap-3">
          <div className="bg-primary/10 p-2.5 rounded-xl">
            <CalendarDays className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-bold text-foreground text-lg leading-tight">Pregnancy Timeline Calculator</h3>
            <p className="text-xs text-muted-foreground">Enter your first day of your last period to see your options</p>
          </div>
        </div>

        <div className="px-6 pt-5 pb-6 space-y-5">
          {/* Date input */}
          <div className="space-y-2">
            <label htmlFor="lmp-input" className="text-sm font-semibold text-foreground">
              First day of last menstrual period (LMP)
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
                    key={z.label}
                    className={`${z.color} h-full absolute top-0`}
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    title={z.label}
                  />
                );
              })}

              {/* Zone labels inside bar */}
              <span className="absolute text-[10px] font-bold text-white/90 top-1/2 -translate-y-1/2 pointer-events-none select-none" style={{ left: "2%"}}>
                GP EMA
              </span>
              <span className="absolute text-[10px] font-bold text-white/90 top-1/2 -translate-y-1/2 pointer-events-none select-none hidden sm:block" style={{ left: "78%"}}>
                Specialist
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
                      You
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
            {[
              { color: "bg-emerald-400", label: "GP EMA (up to 9+6 weeks)" },
              { color: "bg-amber-400",   label: "Specialist needed (10–11+4w)" },
              { color: "bg-orange-500",  label: "Urgent — 3-day wait applies" },
              { color: "bg-slate-300 dark:bg-slate-600", label: "Beyond 12-week limit" },
            ].map((l) => (
              <div key={l.label} className="flex items-center gap-1.5">
                <div className={`w-3 h-3 rounded-sm shrink-0 ${l.color}`} />
                <span className="text-muted-foreground">{l.label}</span>
              </div>
            ))}
          </div>

          {/* Result panel */}
          <AnimatePresence mode="wait">
            {result && (
              <motion.div
                key={result.days}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className={`rounded-2xl border-2 p-4 ${result.status.bg} ${result.status.border}`}
              >
                <div className="flex items-start gap-3 mb-2">
                  {result.status.icon}
                  <p className={`font-bold text-sm leading-snug ${result.status.headingColor}`}>
                    {result.status.heading}
                  </p>
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed mb-2">
                  {result.status.body}
                </p>
                {result.status.note && (
                  <p className={`text-xs font-semibold ${result.status.headingColor}`}>
                    {result.status.note}
                  </p>
                )}

                {/* CTA */}
                {(result.status.level === "urgent" || result.status.level === "referral") && (
                  <a
                    href="tel:1800828010"
                    className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
                  >
                    <PhoneCall className="w-4 h-4" />
                    My Options: 1800 828 010
                  </a>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Disclaimer */}
          <p className="text-xs text-muted-foreground leading-relaxed border-t border-border pt-3">
            This calculator is for guidance only. Dates are based on your stated LMP and may differ from clinical gestational age confirmed by ultrasound. Always confirm timing with a qualified healthcare professional. The mandatory 3-day waiting period applies between certification and treatment under the Health (Regulation of Termination of Pregnancy) Act 2018.
          </p>
        </div>
      </div>
    </div>
  );
}
