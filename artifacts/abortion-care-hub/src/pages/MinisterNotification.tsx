import { useState } from "react";
import { useAppStore } from "@/store/app-store";
import { useLocation } from "wouter";
import {
  FileText,
  Stethoscope,
  ChevronRight,
  ChevronLeft,
  Printer,
  RotateCcw,
  Info,
  CheckCircle2,
  Building2,
  BarChart3,
  ClipboardCheck,
  ClipboardCopy,
  Check,
  Mail,
} from "lucide-react";
import clsx from "clsx";
import { motion, AnimatePresence } from "framer-motion";
import {
  type ReportBlock,
  type ReportDoc,
  buildReportText,
  copyText,
  emailReportWithPdf,
} from "@/lib/export-utils";

const HPSC_NOTIFICATION_EMAIL = "topnotification@hpsc.ie";

const HSE_REGIONS = [
  "CHO 1 — Donegal, Sligo, Leitrim, Cavan, Monaghan",
  "CHO 2 — Galway, Roscommon, Mayo",
  "CHO 3 — Clare, Limerick, North Tipperary, East Limerick",
  "CHO 4 — Kerry, North Cork, North Lee, South Lee, West Cork",
  "CHO 5 — South Tipperary, Carlow, Kilkenny, Waterford, Wexford",
  "CHO 6 — Wicklow, Dún Laoghaire, Dublin South East",
  "CHO 7 — Kildare/West Wicklow, Dublin West, Dublin South City, Dublin South West",
  "CHO 8 — Laois/Offaly, Longford/Westmeath, Louth, Meath",
  "CHO 9 — Dublin North, Dublin North Central, Dublin North West",
  "Hospital Group — Ireland East",
  "Hospital Group — RCSI",
  "Hospital Group — Saolta",
  "Hospital Group — South/South West",
  "Hospital Group — UL Hospitals",
  "Hospital Group — Children's Health Ireland",
  "National Maternity Hospital (NMH / Holles Street)",
  "Rotunda Hospital",
  "Cork University Maternity Hospital (CUMH)",
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => CURRENT_YEAR - i);

interface ProviderDetails {
  practitionerName: string;
  mcnNumber: string;
  institutionName: string;
  hseRegion: string;
  quarter: "Q1" | "Q2" | "Q3" | "Q4" | "";
  year: string;
  providerType: "gp" | "hospital" | "clinic" | "";
}

interface StatisticalReturns {
  section9Count: string;
  section10Count: string;
  section11Count: string;
  section12Count: string;
  section12Under6w: string;
  section12_7to9w: string;
  section12_9to12w: string;
  section12Medical: string;
  section12Surgical: string;
  referredOnCount: string;
  conscientiousObjectionCount: string;
  incompleteAbortionCount: string;
  emergencyHospitalAdmissions: string;
  noTerminationCarriedOut: string;
}

const defaultProvider: ProviderDetails = {
  practitionerName: "",
  mcnNumber: "",
  institutionName: "",
  hseRegion: "",
  quarter: "",
  year: String(CURRENT_YEAR),
  providerType: "",
};

const defaultStats: StatisticalReturns = {
  section9Count: "",
  section10Count: "",
  section11Count: "",
  section12Count: "",
  section12Under6w: "",
  section12_7to9w: "",
  section12_9to12w: "",
  section12Medical: "",
  section12Surgical: "",
  referredOnCount: "",
  conscientiousObjectionCount: "",
  incompleteAbortionCount: "",
  emergencyHospitalAdmissions: "",
  noTerminationCarriedOut: "",
};

function num(val: string): number {
  const n = parseInt(val, 10);
  return isNaN(n) ? 0 : n;
}

function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-2 mb-8">
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className="flex items-center gap-2">
          <div
            className={clsx(
              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all",
              i + 1 < current
                ? "bg-primary border-primary text-primary-foreground"
                : i + 1 === current
                ? "bg-primary border-primary text-primary-foreground shadow-md shadow-primary/30"
                : "border-border text-muted-foreground bg-background"
            )}
          >
            {i + 1 < current ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
          </div>
          {i < total - 1 && (
            <div className={clsx("h-0.5 w-8 rounded transition-all", i + 1 < current ? "bg-primary" : "bg-border")} />
          )}
        </div>
      ))}
    </div>
  );
}

function NumberInput({
  label,
  sublabel,
  value,
  onChange,
  note,
}: {
  label: string;
  sublabel?: string;
  value: string;
  onChange: (v: string) => void;
  note?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-foreground mb-0.5">{label}</label>
      {sublabel && <p className="text-xs text-muted-foreground mb-1.5">{sublabel}</p>}
      <input
        type="number"
        min="0"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="0"
        className="w-full px-4 py-2.5 border-2 border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 bg-background text-foreground text-sm transition-all"
      />
      {note && <p className="text-xs text-muted-foreground mt-1 italic">{note}</p>}
    </div>
  );
}

function NotificationOutput({ provider, stats }: { provider: ProviderDetails; stats: StatisticalReturns }) {
  const totalTerminations =
    num(stats.section9Count) + num(stats.section10Count) + num(stats.section11Count) + num(stats.section12Count);

  const gestTotal = num(stats.section12Under6w) + num(stats.section12_7to9w) + num(stats.section12_9to12w);
  const methodTotal = num(stats.section12Medical) + num(stats.section12Surgical);

  const quarterPeriods: Record<string, string> = {
    Q1: "1 January – 31 March",
    Q2: "1 April – 30 June",
    Q3: "1 July – 30 September",
    Q4: "1 October – 31 December",
  };

  const today = new Date().toLocaleDateString("en-IE", { day: "2-digit", month: "long", year: "numeric" });

  return (
    <div className="print:block">
      <div className="bg-white border-2 border-border rounded-2xl overflow-hidden">
        <div className="bg-primary/5 border-b border-border px-6 py-5">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Health (Regulation of Termination of Pregnancy) Act 2018 — Section 20
              </div>
              <h2 className="text-xl font-bold text-foreground">
                Notification to the Minister for Health
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Quarterly Statistical Return — No Patient-Identifiable Information
              </p>
            </div>
            <div className="bg-primary/10 p-3 rounded-xl text-primary shrink-0 ml-4">
              <FileText className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground border-b border-border pb-2 mb-3">
              Part A — Provider Details
            </h3>
            <div className="grid sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
              <div className="flex gap-2"><span className="text-muted-foreground w-48 shrink-0">Practitioner Name:</span><span className="font-semibold">{provider.practitionerName || "—"}</span></div>
              <div className="flex gap-2"><span className="text-muted-foreground w-48 shrink-0">Medical Council No.:</span><span className="font-semibold">{provider.mcnNumber || "—"}</span></div>
              <div className="flex gap-2"><span className="text-muted-foreground w-48 shrink-0">Institution / Practice:</span><span className="font-semibold">{provider.institutionName || "—"}</span></div>
              <div className="flex gap-2"><span className="text-muted-foreground w-48 shrink-0">Provider Type:</span><span className="font-semibold capitalize">{provider.providerType === "gp" ? "General Practitioner" : provider.providerType === "hospital" ? "Hospital" : provider.providerType === "clinic" ? "Approved Clinic" : "—"}</span></div>
              <div className="flex gap-2 sm:col-span-2"><span className="text-muted-foreground w-48 shrink-0">HSE Region / Hospital Group:</span><span className="font-semibold">{provider.hseRegion || "—"}</span></div>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground border-b border-border pb-2 mb-3">
              Part B — Reporting Period
            </h3>
            <div className="grid sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
              <div className="flex gap-2"><span className="text-muted-foreground w-48 shrink-0">Quarter:</span><span className="font-semibold">{provider.quarter || "—"}</span></div>
              <div className="flex gap-2"><span className="text-muted-foreground w-48 shrink-0">Year:</span><span className="font-semibold">{provider.year}</span></div>
              <div className="flex gap-2 sm:col-span-2"><span className="text-muted-foreground w-48 shrink-0">Period Covered:</span><span className="font-semibold">{provider.quarter ? `${quarterPeriods[provider.quarter]} ${provider.year}` : "—"}</span></div>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground border-b border-border pb-2 mb-3">
              Part C — Statistical Returns (Aggregate — No PII)
            </h3>

            <div className="mb-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2">C.1 — Number of Terminations by Legal Ground</h4>
              <table className="w-full text-sm border border-border rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-secondary/50">
                    <th className="text-left px-4 py-2 font-semibold text-foreground border-b border-border">Section</th>
                    <th className="text-left px-4 py-2 font-semibold text-foreground border-b border-border">Ground</th>
                    <th className="text-right px-4 py-2 font-semibold text-foreground border-b border-border">Count</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { section: "Section 9", ground: "Immediate risk to life of pregnant person (emergency)", count: stats.section9Count },
                    { section: "Section 10", ground: "Risk to life of pregnant person (not immediate)", count: stats.section10Count },
                    { section: "Section 11", ground: "Foetal abnormality likely to lead to death before/shortly after birth", count: stats.section11Count },
                    { section: "Section 12", ground: "Early termination — up to 12 weeks gestation", count: stats.section12Count },
                  ].map((row, i) => (
                    <tr key={i} className={clsx("border-b border-border last:border-0", i % 2 === 0 ? "bg-background" : "bg-secondary/20")}>
                      <td className="px-4 py-2.5 font-semibold text-foreground whitespace-nowrap">{row.section}</td>
                      <td className="px-4 py-2.5 text-foreground/80">{row.ground}</td>
                      <td className="px-4 py-2.5 text-right font-bold text-foreground">{num(row.count)}</td>
                    </tr>
                  ))}
                  <tr className="bg-primary/5 border-t-2 border-primary/20">
                    <td className="px-4 py-2.5 font-bold text-foreground" colSpan={2}>Total Terminations</td>
                    <td className="px-4 py-2.5 text-right font-bold text-primary text-base">{totalTerminations}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mb-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2">C.2 — Section 12 Breakdown by Gestational Age</h4>
              <table className="w-full text-sm border border-border rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-secondary/50">
                    <th className="text-left px-4 py-2 font-semibold text-foreground border-b border-border">Gestational Age Band</th>
                    <th className="text-right px-4 py-2 font-semibold text-foreground border-b border-border">Count</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { band: "Up to and including 6 weeks", count: stats.section12Under6w },
                    { band: "7 weeks to 9 weeks", count: stats.section12_7to9w },
                    { band: ">9 weeks to 12 weeks", count: stats.section12_9to12w },
                  ].map((row, i) => (
                    <tr key={i} className={clsx("border-b border-border last:border-0", i % 2 === 0 ? "bg-background" : "bg-secondary/20")}>
                      <td className="px-4 py-2.5 text-foreground/80">{row.band}</td>
                      <td className="px-4 py-2.5 text-right font-bold text-foreground">{num(row.count)}</td>
                    </tr>
                  ))}
                  <tr className="bg-secondary/40 border-t border-border">
                    <td className="px-4 py-2 text-xs text-muted-foreground italic" colSpan={2}>
                      {gestTotal !== num(stats.section12Count) && num(stats.section12Count) > 0
                        ? `⚠ Note: Gestational breakdown total (${gestTotal}) does not match Section 12 total (${num(stats.section12Count)}). Please verify.`
                        : "Gestational breakdown totals match Section 12 count."}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mb-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2">C.3 — Section 12 Breakdown by Method</h4>
              <table className="w-full text-sm border border-border rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-secondary/50">
                    <th className="text-left px-4 py-2 font-semibold text-foreground border-b border-border">Method</th>
                    <th className="text-right px-4 py-2 font-semibold text-foreground border-b border-border">Count</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { method: "Medical abortion (mifepristone + misoprostol)", count: stats.section12Medical },
                    { method: "Surgical abortion", count: stats.section12Surgical },
                  ].map((row, i) => (
                    <tr key={i} className={clsx("border-b border-border last:border-0", i % 2 === 0 ? "bg-background" : "bg-secondary/20")}>
                      <td className="px-4 py-2.5 text-foreground/80">{row.method}</td>
                      <td className="px-4 py-2.5 text-right font-bold text-foreground">{num(row.count)}</td>
                    </tr>
                  ))}
                  <tr className="bg-secondary/40 border-t border-border">
                    <td className="px-4 py-2 text-xs text-muted-foreground italic" colSpan={2}>
                      {methodTotal !== num(stats.section12Count) && num(stats.section12Count) > 0
                        ? `⚠ Note: Method total (${methodTotal}) does not match Section 12 total (${num(stats.section12Count)}). Please verify.`
                        : "Method breakdown totals match Section 12 count."}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2">C.4 — Additional Returns</h4>
              <table className="w-full text-sm border border-border rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-secondary/50">
                    <th className="text-left px-4 py-2 font-semibold text-foreground border-b border-border">Item</th>
                    <th className="text-right px-4 py-2 font-semibold text-foreground border-b border-border">Count</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { item: "Patients referred on to another provider", count: stats.referredOnCount },
                    { item: "Conscientious objection referrals made (Section 22)", count: stats.conscientiousObjectionCount },
                    { item: "Cases of incomplete abortion requiring further treatment", count: stats.incompleteAbortionCount },
                    { item: "Emergency hospital admissions (complication-related)", count: stats.emergencyHospitalAdmissions },
                    { item: "Consultations where no termination was carried out", count: stats.noTerminationCarriedOut },
                  ].map((row, i) => (
                    <tr key={i} className={clsx("border-b border-border last:border-0", i % 2 === 0 ? "bg-background" : "bg-secondary/20")}>
                      <td className="px-4 py-2.5 text-foreground/80">{row.item}</td>
                      <td className="px-4 py-2.5 text-right font-bold text-foreground">{num(row.count)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-secondary/30 rounded-xl p-4 border border-border text-sm">
            <h3 className="font-bold text-foreground mb-3">Declaration</h3>
            <p className="text-foreground/80 mb-4 leading-relaxed">
              I confirm that the statistical information provided in this notification is accurate and complete to the best of my knowledge, and that no patient-identifiable information has been included. This notification is submitted in compliance with Section 20 of the Health (Regulation of Termination of Pregnancy) Act 2018 and the Health (Regulation of Termination of Pregnancy) Regulations 2019.
            </p>
            <div className="grid sm:grid-cols-3 gap-6">
              <div>
                <div className="text-xs text-muted-foreground mb-4">Signature</div>
                <div className="border-b-2 border-foreground/40 h-8" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Printed Name</div>
                <div className="font-semibold">{provider.practitionerName || "________________________"}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Date</div>
                <div className="font-semibold">{today}</div>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h3 className="font-bold text-blue-800 mb-2 text-sm flex items-center gap-2">
              <Info className="w-4 h-4" /> Submission Instructions
            </h3>
            <div className="text-sm text-blue-700 space-y-2">
              <p>This notification is to be submitted within <strong>28 days of the end of each calendar quarter</strong> to the Health Protection Surveillance Centre (HPSC), acting on behalf of the Minister for Health.</p>
              <div className="grid sm:grid-cols-2 gap-4 mt-3">
                <div>
                  <div className="font-bold text-blue-800 mb-1">By post:</div>
                  <div className="text-xs leading-relaxed">
                    HPSC Termination of Pregnancy Returns<br />
                    Health Protection Surveillance Centre<br />
                    25 Sir John Rogerson's Quay<br />
                    Dublin 2, D02 T283
                  </div>
                </div>
                <div>
                  <div className="font-bold text-blue-800 mb-1">By email:</div>
                  <a href="mailto:topnotification@hpsc.ie" className="text-xs text-blue-600 hover:underline break-all">topnotification@hpsc.ie</a>
                  <div className="text-xs text-blue-600 mt-2">
                    <div className="font-semibold">Quarterly deadlines:</div>
                    <div>Q1 (Jan–Mar): 28 April</div>
                    <div>Q2 (Apr–Jun): 28 July</div>
                    <div>Q3 (Jul–Sep): 28 October</div>
                    <div>Q4 (Oct–Dec): 28 January</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-xs text-muted-foreground border-t border-border pt-4 space-y-1">
            <p><strong>Legal basis:</strong> Section 20, Health (Regulation of Termination of Pregnancy) Act 2018; Health (Regulation of Termination of Pregnancy) Regulations 2019 (S.I. No. 9 of 2019).</p>
            <p><strong>Data protection:</strong> This document contains no patient-identifiable information. Aggregate statistical data only. Provider details are collected solely for notification compliance purposes.</p>
            <p><strong>Generated:</strong> {today} — Prototype tool. Verify all returns against source records before submission.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MinisterNotification() {
  const { mode } = useAppStore();
  const [, navigate] = useLocation();
  const [step, setStep] = useState(1);
  const [provider, setProvider] = useState<ProviderDetails>(defaultProvider);
  const [stats, setStats] = useState<StatisticalReturns>(defaultStats);
  const [copied, setCopied] = useState(false);

  function reset() {
    setProvider(defaultProvider);
    setStats(defaultStats);
    setStep(1);
  }

  function buildNotificationReport(): ReportDoc {
    const totalTerminations =
      num(stats.section9Count) + num(stats.section10Count) + num(stats.section11Count) + num(stats.section12Count);
    const quarterPeriods: Record<string, string> = {
      Q1: "1 January \u2013 31 March",
      Q2: "1 April \u2013 30 June",
      Q3: "1 July \u2013 30 September",
      Q4: "1 October \u2013 31 December",
    };
    const providerTypeLabels: Record<string, string> = {
      gp: "General Practitioner",
      hospital: "Hospital",
      clinic: "Approved Clinic",
      "": "\u2014",
    };

    const blocks: ReportBlock[] = [];

    blocks.push({
      heading: "Part A \u2014 Provider Details",
      lines: [
        `Practitioner: ${provider.practitionerName || "\u2014"}`,
        `Medical Council Registration No.: ${provider.mcnNumber || "\u2014"}`,
        `Practice / Institution: ${provider.institutionName || "\u2014"}`,
        `Provider type: ${providerTypeLabels[provider.providerType]}`,
        `HSE Region / Hospital Group: ${provider.hseRegion || "\u2014"}`,
        `Reporting period: ${provider.quarter || "\u2014"} ${provider.year}${provider.quarter ? ` (${quarterPeriods[provider.quarter]})` : ""}`,
      ],
    });

    blocks.push({
      heading: "C.1 \u2014 Terminations by Legal Ground",
      lines: [
        `Section 9 (emergency risk to life): ${num(stats.section9Count)}`,
        `Section 10 (non-immediate risk to life): ${num(stats.section10Count)}`,
        `Section 11 (foetal abnormality): ${num(stats.section11Count)}`,
        `Section 12 (early termination, \u2264 12 weeks): ${num(stats.section12Count)}`,
        `Total terminations: ${totalTerminations}`,
      ],
    });

    if (num(stats.section12Count) > 0) {
      blocks.push({
        heading: "C.2 \u2014 Section 12 by Gestational Age",
        lines: [
          `\u2264 6 weeks: ${num(stats.section12Under6w)}`,
          `7\u20139 weeks: ${num(stats.section12_7to9w)}`,
          `>9\u201312 weeks: ${num(stats.section12_9to12w)}`,
        ],
      });
      blocks.push({
        heading: "C.3 \u2014 Section 12 by Method",
        lines: [
          `Medical (mifepristone + misoprostol): ${num(stats.section12Medical)}`,
          `Surgical (vacuum aspiration / D&C): ${num(stats.section12Surgical)}`,
        ],
      });
    }

    blocks.push({
      heading: "C.4 \u2014 Additional Returns",
      lines: [
        `Referred on to another provider: ${num(stats.referredOnCount)}`,
        `Conscientious objection referrals (Section 22): ${num(stats.conscientiousObjectionCount)}`,
        `Incomplete abortion \u2014 further treatment required: ${num(stats.incompleteAbortionCount)}`,
        `Emergency hospital admissions: ${num(stats.emergencyHospitalAdmissions)}`,
        `Consultations \u2014 no termination carried out: ${num(stats.noTerminationCarriedOut)}`,
      ],
    });

    blocks.push({
      heading: "Declaration",
      lines: [
        "Notification under Section 20 of the Health (Regulation of Termination of Pregnancy) Act 2018.",
        "No patient-identifiable information is included in this return.",
      ],
    });

    return {
      title: "Notification to the Minister for Health",
      subtitle: "Section 20 Quarterly Statistical Return",
      blocks,
    };
  }

  async function handleCopyReturn() {
    const ok = await copyText(buildReportText(buildNotificationReport()));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function handleEmailReturn() {
    const report = buildNotificationReport();
    const periodLabel = `${provider.quarter || "Q"}-${provider.year}`;
    const filename = `section20-notification-${periodLabel}.pdf`;
    emailReportWithPdf({
      doc: report,
      filename,
      to: HPSC_NOTIFICATION_EMAIL,
      subject: `Section 20 Notification \u2014 ${provider.quarter || ""} ${provider.year} \u2014 ${provider.institutionName || "Provider"}`.replace(/\s+/g, " ").trim(),
      body:
        `Please find attached the Section 20 quarterly statistical return PDF ("${filename}").\n\n` +
        `The PDF has been downloaded to your device \u2014 please attach it to this email before sending.\n\n` +
        `Provider: ${provider.practitionerName || "\u2014"} (MCN ${provider.mcnNumber || "\u2014"})\n` +
        `Institution: ${provider.institutionName || "\u2014"}\n` +
        `Reporting period: ${provider.quarter || "\u2014"} ${provider.year}\n\n` +
        `No patient-identifiable information is included in this return.`,
    });
  }

  function updateProvider(key: keyof ProviderDetails, value: string) {
    setProvider(prev => ({ ...prev, [key]: value }));
  }

  function updateStats(key: keyof StatisticalReturns, value: string) {
    setStats(prev => ({ ...prev, [key]: value }));
  }

  const step1Complete =
    provider.practitionerName.trim() !== "" &&
    provider.mcnNumber.trim() !== "" &&
    provider.institutionName.trim() !== "" &&
    provider.hseRegion !== "" &&
    provider.quarter !== "" &&
    provider.year !== "" &&
    provider.providerType !== "";

  if (mode !== "clinician") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-secondary/50 rounded-3xl p-12">
          <Stethoscope className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-3">Clinician Access Only</h1>
          <p className="text-muted-foreground mb-6">The Minister of Health Notification tool is available to clinicians only. Please switch to Clinician mode to access this section.</p>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-colors"
          >
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-primary/10 p-2.5 rounded-xl text-primary">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Minister of Health Notification</h1>
            <p className="text-sm text-muted-foreground">Quarterly Statistical Return — Section 20, Health (Regulation of Termination of Pregnancy) Act 2018</p>
          </div>
        </div>
        <div className="mt-4 bg-blue-50 border border-blue-200 rounded-xl p-3 flex gap-2 text-sm text-blue-800">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-600" />
          <span>
            <strong>No PII collected.</strong> This tool generates aggregate statistical returns only. No patient names, dates of birth, or any other patient-identifiable information is entered or stored. Provider details are for notification compliance only.
          </span>
        </div>
      </div>

      {step < 3 && <StepIndicator current={step} total={2} />}

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="text-lg font-bold mb-1 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-primary" /> Provider Details & Reporting Period
                </h2>
                <p className="text-sm text-muted-foreground">Provider information is required for notification compliance. No patient-identifiable information is collected at any point.</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1.5">Practitioner Name <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={provider.practitionerName}
                    onChange={e => updateProvider("practitionerName", e.target.value)}
                    placeholder="Dr. Full Name"
                    className="w-full px-4 py-2.5 border-2 border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 bg-background text-sm transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5">Medical Council Registration No. <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={provider.mcnNumber}
                    onChange={e => updateProvider("mcnNumber", e.target.value)}
                    placeholder="e.g. 12345"
                    className="w-full px-4 py-2.5 border-2 border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 bg-background text-sm transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5">Practice / Institution Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={provider.institutionName}
                  onChange={e => updateProvider("institutionName", e.target.value)}
                  placeholder="Practice or hospital name"
                  className="w-full px-4 py-2.5 border-2 border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 bg-background text-sm transition-all"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1.5">Provider Type <span className="text-red-500">*</span></label>
                  <select
                    value={provider.providerType}
                    onChange={e => updateProvider("providerType", e.target.value)}
                    className="w-full px-4 py-2.5 border-2 border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 bg-background text-sm transition-all"
                  >
                    <option value="">Select type...</option>
                    <option value="gp">General Practitioner</option>
                    <option value="hospital">Hospital</option>
                    <option value="clinic">Approved Clinic</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5">HSE Region / Hospital Group <span className="text-red-500">*</span></label>
                  <select
                    value={provider.hseRegion}
                    onChange={e => updateProvider("hseRegion", e.target.value)}
                    className="w-full px-4 py-2.5 border-2 border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 bg-background text-sm transition-all"
                  >
                    <option value="">Select region...</option>
                    {HSE_REGIONS.map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-border">
                <div>
                  <label className="block text-sm font-semibold mb-1.5">Reporting Quarter <span className="text-red-500">*</span></label>
                  <div className="grid grid-cols-4 gap-2">
                    {(["Q1", "Q2", "Q3", "Q4"] as const).map(q => (
                      <button
                        key={q}
                        onClick={() => updateProvider("quarter", q)}
                        className={clsx(
                          "py-2.5 rounded-xl border-2 text-sm font-bold transition-all",
                          provider.quarter === q
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border hover:border-primary/50 text-foreground"
                        )}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                  {provider.quarter && (
                    <p className="text-xs text-muted-foreground mt-1.5">
                      {provider.quarter === "Q1" && "1 January – 31 March"}
                      {provider.quarter === "Q2" && "1 April – 30 June"}
                      {provider.quarter === "Q3" && "1 July – 30 September"}
                      {provider.quarter === "Q4" && "1 October – 31 December"}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5">Year <span className="text-red-500">*</span></label>
                  <select
                    value={provider.year}
                    onChange={e => updateProvider("year", e.target.value)}
                    className="w-full px-4 py-2.5 border-2 border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 bg-background text-sm transition-all"
                  >
                    {YEARS.map(y => (
                      <option key={y} value={String(y)}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button
                disabled={!step1Complete}
                onClick={() => setStep(2)}
                className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md shadow-primary/20"
              >
                Next: Statistical Returns <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
              <div>
                <h2 className="text-lg font-bold mb-1 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" /> Statistical Returns
                </h2>
                <p className="text-sm text-muted-foreground">Enter aggregate counts for the reporting period. All figures should reflect the total across your practice or institution for the quarter. Enter 0 if none.</p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border pb-2 mb-4">C.1 — Terminations by Legal Ground</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <NumberInput
                    label="Section 9 — Emergency risk to life"
                    sublabel="Immediate risk to life, termination without consent of Medical Council"
                    value={stats.section9Count}
                    onChange={v => updateStats("section9Count", v)}
                    note="Typically hospital-based, rare in GP setting"
                  />
                  <NumberInput
                    label="Section 10 — Non-immediate risk to life"
                    sublabel="Risk to life of pregnant person (two medical practitioners required)"
                    value={stats.section10Count}
                    onChange={v => updateStats("section10Count", v)}
                  />
                  <NumberInput
                    label="Section 11 — Foetal abnormality"
                    sublabel="Condition likely to lead to death before or shortly after birth (specialist referral required)"
                    value={stats.section11Count}
                    onChange={v => updateStats("section11Count", v)}
                    note="Hospital/specialist setting only"
                  />
                  <NumberInput
                    label="Section 12 — Early termination"
                    sublabel="Up to 12 weeks gestation (GP or approved provider, mandatory 3-day wait)"
                    value={stats.section12Count}
                    onChange={v => updateStats("section12Count", v)}
                  />
                </div>
              </div>

              {num(stats.section12Count) > 0 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border pb-2 mb-4">C.2 — Section 12 Breakdown by Gestational Age</h3>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-xs text-blue-700 flex gap-2">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    These should sum to {num(stats.section12Count)} (your Section 12 total)
                  </div>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <NumberInput
                      label="≤ 6 weeks"
                      value={stats.section12Under6w}
                      onChange={v => updateStats("section12Under6w", v)}
                    />
                    <NumberInput
                      label="7 – 9 weeks"
                      value={stats.section12_7to9w}
                      onChange={v => updateStats("section12_7to9w", v)}
                    />
                    <NumberInput
                      label="> 9 – 12 weeks"
                      value={stats.section12_9to12w}
                      onChange={v => updateStats("section12_9to12w", v)}
                    />
                  </div>
                  {(() => {
                    const gestTotal = num(stats.section12Under6w) + num(stats.section12_7to9w) + num(stats.section12_9to12w);
                    const s12 = num(stats.section12Count);
                    if (gestTotal > 0 && gestTotal !== s12) {
                      return (
                        <div className="mt-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                          Gestational breakdown total ({gestTotal}) differs from Section 12 count ({s12}). Please verify.
                        </div>
                      );
                    }
                    return null;
                  })()}
                </motion.div>
              )}

              {num(stats.section12Count) > 0 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border pb-2 mb-4">C.3 — Section 12 Breakdown by Method</h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <NumberInput
                      label="Medical abortion"
                      sublabel="Mifepristone + misoprostol"
                      value={stats.section12Medical}
                      onChange={v => updateStats("section12Medical", v)}
                    />
                    <NumberInput
                      label="Surgical abortion"
                      sublabel="Vacuum aspiration or D&C"
                      value={stats.section12Surgical}
                      onChange={v => updateStats("section12Surgical", v)}
                    />
                  </div>
                  {(() => {
                    const methodTotal = num(stats.section12Medical) + num(stats.section12Surgical);
                    const s12 = num(stats.section12Count);
                    if (methodTotal > 0 && methodTotal !== s12) {
                      return (
                        <div className="mt-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                          Method total ({methodTotal}) differs from Section 12 count ({s12}). Please verify.
                        </div>
                      );
                    }
                    return null;
                  })()}
                </motion.div>
              )}

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border pb-2 mb-4">C.4 — Additional Returns</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <NumberInput
                    label="Referred on to another provider"
                    sublabel="Cases where the patient was referred to a different service"
                    value={stats.referredOnCount}
                    onChange={v => updateStats("referredOnCount", v)}
                  />
                  <NumberInput
                    label="Conscientious objection referrals (Section 22)"
                    sublabel="Cases where the practitioner referred due to conscientious objection"
                    value={stats.conscientiousObjectionCount}
                    onChange={v => updateStats("conscientiousObjectionCount", v)}
                  />
                  <NumberInput
                    label="Incomplete abortion — further treatment required"
                    sublabel="Cases requiring surgical completion or additional management"
                    value={stats.incompleteAbortionCount}
                    onChange={v => updateStats("incompleteAbortionCount", v)}
                  />
                  <NumberInput
                    label="Emergency hospital admissions"
                    sublabel="Admissions related to complications of termination"
                    value={stats.emergencyHospitalAdmissions}
                    onChange={v => updateStats("emergencyHospitalAdmissions", v)}
                  />
                  <NumberInput
                    label="Consultations — no termination carried out"
                    sublabel="Initial consultations where the patient did not return or did not proceed"
                    value={stats.noTerminationCarriedOut}
                    onChange={v => updateStats("noTerminationCarriedOut", v)}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-between mt-6">
              <button onClick={() => setStep(1)} className="flex items-center gap-2 px-5 py-3 border-2 border-border rounded-xl font-semibold hover:bg-secondary transition-all">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
              >
                Generate Notification <ClipboardCheck className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="step3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">Generated Notification</h2>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleCopyReturn}
                  className="flex items-center gap-2 px-4 py-2 border-2 border-border rounded-xl text-sm font-semibold hover:bg-secondary transition-all"
                >
                  {copied ? <Check className="w-4 h-4 text-green-600" /> : <ClipboardCopy className="w-4 h-4" />}
                  {copied ? "Copied" : "Copy"}
                </button>
                <button
                  onClick={handleEmailReturn}
                  className="flex items-center gap-2 px-4 py-2 border-2 border-border rounded-xl text-sm font-semibold hover:bg-secondary transition-all"
                >
                  <Mail className="w-4 h-4" /> Email to HPSC
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-2 px-4 py-2 border-2 border-border rounded-xl text-sm font-semibold hover:bg-secondary transition-all"
                >
                  <Printer className="w-4 h-4" /> Print / Save PDF
                </button>
                <button
                  onClick={reset}
                  className="flex items-center gap-2 px-4 py-2 border-2 border-border rounded-xl text-sm font-semibold hover:bg-secondary transition-all"
                >
                  <RotateCcw className="w-4 h-4" /> New Return
                </button>
              </div>
            </div>
            <NotificationOutput provider={provider} stats={stats} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
