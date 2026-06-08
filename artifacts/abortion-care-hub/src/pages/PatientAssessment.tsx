import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAppStore } from "@/store/app-store";
import { useLocation } from "wouter";
import {
  Stethoscope,
  CalendarDays,
  AlertTriangle,
  ClipboardList,
  FileCheck2,
  Hospital,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Syringe,
  Phone,
  Info,
  ShieldAlert,
  RotateCcw,
  Printer,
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

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-IE", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString("en-IE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function calcGestationalAge(lmp: Date, today: Date): { weeks: number; days: number; totalDays: number } {
  const totalDays = Math.floor((today.getTime() - lmp.getTime()) / (1000 * 60 * 60 * 24));
  const weeks = Math.floor(totalDays / 7);
  const days = totalDays % 7;
  return { weeks, days, totalDays };
}

const RISK_FACTORS = [
  { id: "severe_pain", label: "Severe pain or acute abdomen", detail: "Uncontrolled pain not consistent with normal cramping" },
  { id: "shoulder_tip_pain", label: "Shoulder tip pain", detail: "Suggests diaphragmatic irritation from haemoperitoneum — ectopic indicator" },
  { id: "heavy_bleeding", label: "Heavy or abnormal vaginal bleeding", detail: "Soaking more than 1 pad per hour, or haemodynamically significant" },
  { id: "pallor", label: "Pallor", detail: "Clinical sign suggesting significant anaemia or acute blood loss" },
  { id: "syncope", label: "Syncope or pre-syncope", detail: "Collapse, fainting, or haemodynamic instability" },
  { id: "uncertain_dates", label: "Uncertain dates", detail: "Unable to reliably determine gestational age from LMP alone" },
  { id: "palpable_mass", label: "Palpable lower abdominal mass", detail: "Adnexal or uterine mass on examination — may suggest ectopic or other pathology" },
] as const;

type RiskFactorId = typeof RISK_FACTORS[number]["id"];

const COMORBIDITIES = [
  { id: "previous_ectopic", label: "Previous ectopic pregnancy", category: "gynaecological" },
  { id: "iud_in_situ", label: "IUD in situ", category: "gynaecological" },
  { id: "rh_negative", label: "Rhesus negative blood group", category: "haematological" },
  { id: "anticoagulants", label: "Anticoagulant or antiplatelet therapy", category: "haematological" },
  { id: "coagulopathy", label: "Known coagulopathy or bleeding disorder", category: "haematological" },
  { id: "low_haemoglobin", label: "Haemoglobin < 9 g/dL", category: "haematological" },
  { id: "severe_asthma", label: "Severe asthma (requiring hospital admission or GINA step 4–5)", category: "respiratory" },
  { id: "liver_disease", label: "Chronic liver disease", category: "medical" },
  { id: "adrenal_insufficiency", label: "Adrenal insufficiency or long-term corticosteroid use", category: "medical" },
  { id: "porphyria", label: "Porphyria", category: "medical" },
  { id: "breastfeeding", label: "Currently breastfeeding", category: "other" },
  { id: "bmi_over_40", label: "BMI ≥ 40", category: "other" },
  { id: "previous_uterine_surgery", label: "Previous uterine surgery or caesarean section", category: "gynaecological" },
] as const;

type ComorbidityId = typeof COMORBIDITIES[number]["id"];

interface AssessmentState {
  lmpDate: string;
  riskFactors: Set<RiskFactorId>;
  comorbidities: Set<ComorbidityId>;
  additionalNotes: string;
}

function RiskFactorTag({ text, variant }: { text: string; variant: "danger" | "warning" | "info" }) {
  const colors = {
    danger: "bg-red-50 border-red-200 text-red-800",
    warning: "bg-amber-50 border-amber-200 text-amber-800",
    info: "bg-blue-50 border-blue-200 text-blue-800",
  };
  return (
    <div className={clsx("rounded-lg border px-3 py-2 text-sm", colors[variant])}>
      {text}
    </div>
  );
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

function HospitalReferralOutput({ gestAge, riskFactors, today }: {
  gestAge: { weeks: number; days: number };
  riskFactors: Set<RiskFactorId>;
  today: Date;
}) {
  const triggeredFactors = RISK_FACTORS.filter(f => riskFactors.has(f.id));
  const hasEctopicRisk = riskFactors.has("shoulder_tip_pain") || riskFactors.has("palpable_mass") || riskFactors.has("syncope");
  const hasHaemodynamicRisk = riskFactors.has("syncope") || riskFactors.has("heavy_bleeding") || riskFactors.has("pallor");

  return (
    <div className="space-y-6">
      <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-red-100 p-3 rounded-xl text-red-700">
            <Hospital className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-red-900">Hospital Referral Required</h2>
            <p className="text-sm text-red-700">This patient requires urgent hospital assessment before any management plan is initiated</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-red-200 mb-4">
          <h3 className="font-bold text-red-800 mb-3 text-sm uppercase tracking-wide">Risk Factors Identified</h3>
          <div className="space-y-2">
            {triggeredFactors.map(f => (
              <div key={f.id} className="flex items-start gap-2 text-sm">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-red-800">{f.label}</span>
                  <span className="text-red-600"> — {f.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-4 border border-red-200">
            <h3 className="font-bold text-red-800 mb-2 text-sm uppercase tracking-wide">Immediate Actions</h3>
            <ul className="text-sm text-red-700 space-y-1.5">
              {hasHaemodynamicRisk && <li className="flex items-start gap-2"><ChevronRight className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-500" />Assess haemodynamic stability — IV access if compromised</li>}
              <li className="flex items-start gap-2"><ChevronRight className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-500" />Do <strong>not</strong> administer mifepristone or misoprostol until ectopic/other pathology excluded</li>
              <li className="flex items-start gap-2"><ChevronRight className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-500" />Arrange urgent transfer or direct referral to gynaecology</li>
              {riskFactors.has("uncertain_dates") && <li className="flex items-start gap-2"><ChevronRight className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-500" />Urgent USS required to confirm location and gestational age</li>}
              {hasHaemodynamicRisk && <li className="flex items-start gap-2"><ChevronRight className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-500" />Check serum β-hCG, FBC, group & hold</li>}
            </ul>
          </div>
          <div className="bg-white rounded-xl p-4 border border-red-200">
            <h3 className="font-bold text-red-800 mb-2 text-sm uppercase tracking-wide">Differential Diagnoses</h3>
            <ul className="text-sm text-red-700 space-y-1.5">
              {hasEctopicRisk && <li className="flex items-start gap-2"><ChevronRight className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-500" /><strong>Ectopic pregnancy</strong> — must be excluded</li>}
              <li className="flex items-start gap-2"><ChevronRight className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-500" />Heterotopic pregnancy</li>
              {riskFactors.has("palpable_mass") && <li className="flex items-start gap-2"><ChevronRight className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-500" />Ovarian pathology (torsion, cyst)</li>}
              <li className="flex items-start gap-2"><ChevronRight className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-500" />Inevitable/incomplete abortion</li>
              {riskFactors.has("uncertain_dates") && <li className="flex items-start gap-2"><ChevronRight className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-500" />Gestation beyond 12 weeks</li>}
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-800">
            <strong>Referral destination:</strong> Refer to the gynaecology team at the nearest maternity hospital. In Ireland, this includes Rotunda, Holles Street (NMHH), Cork University Maternity Hospital (CUMH), or local maternity unit. If haemodynamically unstable, call 999/112 immediately.
          </div>
        </div>
      </div>

      <div className="bg-white border border-border rounded-xl p-4">
        <h3 className="font-bold text-sm uppercase tracking-wide text-muted-foreground mb-3">Emergency Contacts</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <a href="tel:112" className="flex items-center gap-3 p-3 bg-red-50 rounded-xl border border-red-200 hover:bg-red-100 transition-colors">
            <Phone className="w-4 h-4 text-red-600" />
            <div><div className="font-bold text-sm text-red-800">Emergency: 112 / 999</div><div className="text-xs text-red-600">Haemodynamic instability</div></div>
          </a>
          <a href="tel:1800828010" className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl border border-blue-200 hover:bg-blue-100 transition-colors">
            <Phone className="w-4 h-4 text-blue-600" />
            <div><div className="font-bold text-sm text-blue-800">My Options: 1800 828 010</div><div className="text-xs text-blue-600">Clinician support line</div></div>
          </a>
        </div>
      </div>
    </div>
  );
}

function StandardPathwayOutput({ gestAge, lmpDate, comorbidities, additionalNotes, today }: {
  gestAge: { weeks: number; days: number };
  lmpDate: Date;
  comorbidities: Set<ComorbidityId>;
  additionalNotes: string;
  today: Date;
}) {
  const waitingPeriodEnd = addDays(today, 3);
  const misoprostolEarliestDate = addDays(waitingPeriodEnd, 1);
  const misoprostolLatestDate = addDays(waitingPeriodEnd, 2);
  const followUpDate = addDays(misoprostolEarliestDate, 14);
  const contraceptionReviewDate = addDays(misoprostolEarliestDate, 28);

  const hasSurgicalIndication =
    comorbidities.has("severe_asthma") ||
    comorbidities.has("porphyria") ||
    comorbidities.has("bmi_over_40") ||
    comorbidities.has("previous_uterine_surgery");

  const hasContraindication = comorbidities.has("porphyria");

  const modifications: Array<{ title: string; detail: string; severity: "warning" | "info" | "danger" }> = [];

  if (comorbidities.has("previous_ectopic")) {
    modifications.push({
      title: "Previous ectopic pregnancy",
      detail: "Enhanced surveillance required. Confirm intrauterine location by USS before administering mifepristone. Repeat serum β-hCG at follow-up. Counsel about increased ectopic risk (~10% in future pregnancies).",
      severity: "warning",
    });
  }
  if (comorbidities.has("iud_in_situ")) {
    modifications.push({
      title: "IUD in situ",
      detail: "Remove the IUD at the same appointment as mifepristone administration. If removal is not possible, refer to a gynaecologist before proceeding.",
      severity: "warning",
    });
  }
  if (comorbidities.has("rh_negative")) {
    modifications.push({
      title: "Rhesus negative blood group",
      detail: "Anti-D immunoglobulin 250 IU required at the time of misoprostol administration (or at time of any bleeding). Document blood group and antibody screen. Ensure blood group card is provided.",
      severity: "warning",
    });
  }
  if (comorbidities.has("anticoagulants")) {
    modifications.push({
      title: "Anticoagulant / antiplatelet therapy",
      detail: "Increased risk of haemorrhage. Counsel patient about heavier bleeding than expected. Ensure haematology review if on warfarin/DOAC. Low-dose aspirin acceptable but add misoprostol side effects to counselling. Ensure reliable access to emergency care.",
      severity: "warning",
    });
  }
  if (comorbidities.has("coagulopathy")) {
    modifications.push({
      title: "Known coagulopathy",
      detail: "Specialist haematology review required before proceeding. May need planned haematology support. Consider surgical abortion under haematology supervision.",
      severity: "danger",
    });
  }
  if (comorbidities.has("low_haemoglobin")) {
    modifications.push({
      title: "Haemoglobin < 9 g/dL",
      detail: "Increased risk of significant blood loss. Consider iron supplementation and repeat FBC before mifepristone. Discuss surgical abortion as lower-risk alternative. Ensure rapid access to emergency services if required.",
      severity: "warning",
    });
  }
  if (comorbidities.has("severe_asthma")) {
    modifications.push({
      title: "Severe asthma",
      detail: "Misoprostol (prostaglandin E1 analogue) may trigger bronchospasm in severe asthma. Consider surgical abortion as the preferred option. If medical abortion is chosen, ensure salbutamol available at misoprostol administration. Do not use gemeprost. Liaise with respiratory physician.",
      severity: "danger",
    });
  }
  if (comorbidities.has("liver_disease")) {
    modifications.push({
      title: "Chronic liver disease",
      detail: "Mifepristone is hepatically metabolised. Seek specialist hepatology advice before prescribing. Medical abortion is not contraindicated in mild/moderate disease but may require dose adjustment or monitoring.",
      severity: "warning",
    });
  }
  if (comorbidities.has("adrenal_insufficiency")) {
    modifications.push({
      title: "Adrenal insufficiency / long-term corticosteroids",
      detail: "Mifepristone is a potent glucocorticoid receptor antagonist and can precipitate adrenal crisis in adrenal insufficiency or patients on long-term steroids. Endocrinology review is required. Hydrocortisone cover may be needed. This is a relative contraindication — consider surgical abortion.",
      severity: "danger",
    });
  }
  if (comorbidities.has("porphyria")) {
    modifications.push({
      title: "Porphyria — CONTRAINDICATION",
      detail: "Both mifepristone and misoprostol are potentially porphyrinogenic and are CONTRAINDICATED in porphyria. Surgical abortion is required. Refer to gynaecology urgently.",
      severity: "danger",
    });
  }
  if (comorbidities.has("breastfeeding")) {
    modifications.push({
      title: "Breastfeeding",
      detail: "Mifepristone: pump and discard breast milk for 24–72 hours after administration. Misoprostol: pump and discard for 24 hours after administration. Counsel patient in advance; plan milk supply accordingly. Both drugs are excreted in breast milk.",
      severity: "info",
    });
  }
  if (comorbidities.has("bmi_over_40")) {
    modifications.push({
      title: "BMI ≥ 40",
      detail: "Higher BMI is associated with uncertain LMP dates. Confirm gestation by USS. Medical abortion efficacy may be slightly reduced. Discuss surgical abortion as an equally effective alternative with lower incomplete abortion rate.",
      severity: "info",
    });
  }
  if (comorbidities.has("previous_uterine_surgery")) {
    modifications.push({
      title: "Previous uterine surgery / caesarean section",
      detail: "Scarred uterus increases risk of uterine rupture with misoprostol, particularly at higher gestations. Medical abortion up to 9 weeks is generally considered safe. Beyond 9 weeks with a scarred uterus, consider surgical abortion referral. Counsel patient about rupture risk.",
      severity: "warning",
    });
  }

  return (
    <div className="space-y-6">
      {hasContraindication ? (
        <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <AlertTriangle className="w-6 h-6 text-red-700" />
            <h2 className="text-lg font-bold text-red-900">Contraindication to Medical Abortion</h2>
          </div>
          <p className="text-red-700 text-sm">Based on the comorbidities entered, medical abortion is contraindicated. Refer to gynaecology for surgical abortion. See clinical modifications below for details.</p>
        </div>
      ) : (
        <div className="bg-green-50 border-2 border-green-300 rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-green-100 p-2.5 rounded-xl text-green-700">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-green-900">
                {hasSurgicalIndication ? "Medical Abortion — With Surgical Consideration" : "Medical Abortion Pathway — Under 12 Weeks"}
              </h2>
              <p className="text-sm text-green-700">
                Gestational age: <strong>{gestAge.weeks}w {gestAge.days}d</strong> · LMP: {formatShortDate(lmpDate)} · Assessment: {formatShortDate(today)}
              </p>
            </div>
          </div>
          {hasSurgicalIndication && (
            <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Comorbidities suggest surgical abortion may be preferable. Review clinical modifications below before proceeding.</span>
            </div>
          )}
        </div>
      )}

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="bg-secondary/50 px-5 py-4 border-b border-border flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-primary" />
          <h3 className="font-bold text-sm uppercase tracking-wide">Mandatory 3-Day Waiting Period & Treatment Timeline</h3>
        </div>
        <div className="p-5 space-y-0">
          {[
            {
              dayLabel: "Today — Day 0",
              date: today,
              color: "blue",
              icon: <Stethoscope className="w-4 h-4" />,
              title: "Initial Consultation & Counselling",
              items: [
                "Confirm pregnancy by USS or serum β-hCG",
                "Determine gestational age — USS if dates uncertain",
                "Rule out contraindications and assess comorbidities",
                "Provide statutory counselling and written information",
                "Obtain written informed consent",
                "Document: LMP, gestational age, examination findings",
                "Check blood group and antibody screen",
                gestAge.weeks >= 9 ? "Consider USS to confirm intrauterine location at this gestation" : null,
                "Prescribe mifepristone (do NOT dispense today — mandatory waiting period applies)",
                "Agree patient-initiated contact plan if complications occur",
              ].filter(Boolean) as string[],
            },
            {
              dayLabel: `3-Day Wait — From ${formatShortDate(today)} to ${formatShortDate(waitingPeriodEnd)}`,
              date: null,
              color: "amber",
              icon: <CalendarDays className="w-4 h-4" />,
              title: "Statutory Waiting Period (Section 12, Health Act 2018)",
              items: [
                "Minimum 3 full days must elapse between initial consultation and mifepristone administration",
                "Patient may contact the clinic with questions during this time",
                "Ensure patient has emergency contact details",
                "Patient should not take any pregnancy-related medications during this period",
              ],
            },
            {
              dayLabel: `Day 3+ — From ${formatShortDate(waitingPeriodEnd)}`,
              date: waitingPeriodEnd,
              color: "primary",
              icon: <Syringe className="w-4 h-4" />,
              title: "Mifepristone 200 mg Oral",
              items: [
                "Confirm patient wishes to proceed — consent is ongoing",
                "Administer or directly observe mifepristone 200 mg orally",
                "Document time of administration",
                comorbidities.has("iud_in_situ") ? "REMOVE IUD at this appointment before mifepristone" : null,
                "Dispense misoprostol 800 mcg with written instructions",
                "Advise: take misoprostol 24–48 hours after mifepristone",
                "Provide out-of-hours contact number — bleeding will begin after misoprostol",
                "Prescribe: analgesics (ibuprofen 400–600 mg + paracetamol), anti-emetic if needed",
              ].filter(Boolean) as string[],
            },
            {
              dayLabel: `Day 4–5 — ${formatShortDate(misoprostolEarliestDate)} to ${formatShortDate(misoprostolLatestDate)}`,
              date: misoprostolEarliestDate,
              color: "primary",
              icon: <Syringe className="w-4 h-4" />,
              title: "Misoprostol 800 mcg",
              items: [
                "24–48 hours after mifepristone",
                "Route: sublingual (preferred), buccal, or vaginal — agree with patient",
                "Sublingual: 4 × 200 mcg tablets held under tongue for 30 minutes then swallowed",
                "Vaginal: 4 × 200 mcg tablets inserted into posterior fornix",
                "Expect: cramping within 1–4 hours, bleeding heavier than normal period",
                "Expect: passage of pregnancy tissue within 4–6 hours (most cases)",
                "Common side effects: nausea, vomiting, diarrhoea, shivering, low-grade fever",
                comorbidities.has("rh_negative") ? "Administer Anti-D 250 IU at this visit" : null,
                comorbidities.has("severe_asthma") ? "Have salbutamol MDI available. Monitor for bronchospasm." : null,
                comorbidities.has("breastfeeding") ? "Advise patient to pump and discard breast milk for 24 hours" : null,
              ].filter(Boolean) as string[],
            },
            {
              dayLabel: `~2 Weeks Later — ${formatShortDate(followUpDate)}`,
              date: followUpDate,
              color: "green",
              icon: <CheckCircle2 className="w-4 h-4" />,
              title: "Follow-Up Assessment",
              items: [
                "Confirm complete abortion — urine hCG should be negative or low",
                "Alternatively: low-sensitivity urine pregnancy test (1000 mIU/mL threshold)",
                "If hCG remains high or patient symptomatic: arrange USS",
                "Assess for complications: incomplete abortion, ongoing pregnancy, infection",
                "Document outcome",
                "Discuss contraception if not already arranged",
                comorbidities.has("previous_ectopic") ? "Repeat serum β-hCG to confirm complete resolution" : null,
                comorbidities.has("low_haemoglobin") ? "Repeat FBC to confirm haemoglobin recovery" : null,
              ].filter(Boolean) as string[],
            },
            {
              dayLabel: `~4 Weeks Later — ${formatShortDate(contraceptionReviewDate)}`,
              date: contraceptionReviewDate,
              color: "green",
              icon: <CheckCircle2 className="w-4 h-4" />,
              title: "Contraception Review",
              items: [
                "Confirm contraception is in place or initiate",
                "Note: fertility returns rapidly after medical abortion",
                "Hormonal contraception (pill, patch, ring) can start same day as mifepristone",
                "LARC (IUD/IUS/implant) can be inserted at follow-up if complete abortion confirmed",
                "Depo-Provera can be given at follow-up",
                "Ensure patient has STI screening if indicated",
              ],
            },
          ].map((step, i) => (
            <div key={i} className="relative">
              {i < 5 && (
                <div className="absolute left-5 top-12 bottom-0 w-0.5 bg-border" />
              )}
              <div className="flex gap-4 pb-6">
                <div className={clsx(
                  "w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10",
                  step.color === "blue" ? "bg-blue-100 text-blue-700" :
                  step.color === "amber" ? "bg-amber-100 text-amber-700" :
                  step.color === "green" ? "bg-green-100 text-green-700" :
                  "bg-primary/10 text-primary"
                )}>
                  {step.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-0.5">{step.dayLabel}</div>
                  <h4 className="font-bold text-foreground mb-2">{step.title}</h4>
                  <ul className="space-y-1">
                    {step.items.map((item, j) => (
                      <li key={j} className="text-sm text-foreground/80 flex items-start gap-2">
                        <ChevronRight className="w-3.5 h-3.5 shrink-0 mt-0.5 text-muted-foreground" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {modifications.length > 0 && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="bg-amber-50 px-5 py-4 border-b border-amber-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <h3 className="font-bold text-sm uppercase tracking-wide text-amber-800">Clinical Pathway Modifications</h3>
          </div>
          <div className="p-5 space-y-4">
            {modifications.map((mod, i) => (
              <div key={i} className={clsx(
                "rounded-xl p-4 border",
                mod.severity === "danger" ? "bg-red-50 border-red-200" :
                mod.severity === "warning" ? "bg-amber-50 border-amber-200" :
                "bg-blue-50 border-blue-200"
              )}>
                <div className="flex items-start gap-2">
                  {mod.severity === "danger" ? <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" /> :
                   mod.severity === "warning" ? <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" /> :
                   <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />}
                  <div>
                    <div className={clsx(
                      "font-bold text-sm mb-1",
                      mod.severity === "danger" ? "text-red-800" :
                      mod.severity === "warning" ? "text-amber-800" : "text-blue-800"
                    )}>{mod.title}</div>
                    <p className={clsx(
                      "text-sm",
                      mod.severity === "danger" ? "text-red-700" :
                      mod.severity === "warning" ? "text-amber-700" : "text-blue-700"
                    )}>{mod.detail}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {additionalNotes && (
        <div className="bg-secondary/30 border border-border rounded-xl p-4">
          <h4 className="font-bold text-sm uppercase tracking-wide text-muted-foreground mb-2 flex items-center gap-2">
            <ClipboardList className="w-4 h-4" /> Clinical Notes
          </h4>
          <p className="text-sm text-foreground/80 whitespace-pre-wrap">{additionalNotes}</p>
        </div>
      )}

      <div className="bg-secondary/30 border border-border rounded-xl p-4 text-xs text-muted-foreground">
        <strong>Legal basis:</strong> Health (Regulation of Termination of Pregnancy) Act 2018, Section 12. The 3-day waiting period is mandatory under Irish law. This assessment tool provides clinical guidance only and does not replace clinical judgement. Always refer to RCPI and FSRH clinical guidelines. Generated: {formatDate(today)}.
      </div>
    </div>
  );
}

export default function PatientAssessment() {
  const { t } = useTranslation();
  const { mode } = useAppStore();
  const [, navigate] = useLocation();
  const [step, setStep] = useState(1);
  const [copied, setCopied] = useState(false);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [state, setState] = useState<AssessmentState>({
    lmpDate: "",
    riskFactors: new Set(),
    comorbidities: new Set(),
    additionalNotes: "",
  });

  const maxDate = new Date().toISOString().split("T")[0];
  const minDate = new Date(Date.now() - 20 * 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

  const lmpDate = state.lmpDate ? new Date(state.lmpDate + "T00:00:00") : null;
  const gestAge = lmpDate ? calcGestationalAge(lmpDate, today) : null;
  const isOver12Weeks = gestAge ? gestAge.weeks >= 12 : false;
  const hasRiskFactors = state.riskFactors.size > 0;
  const requiresHospital = hasRiskFactors || isOver12Weeks;

  function toggleRiskFactor(id: RiskFactorId) {
    setState(prev => {
      const next = new Set(prev.riskFactors);
      if (next.has(id)) next.delete(id); else next.add(id);
      return { ...prev, riskFactors: next };
    });
  }

  function toggleComorbidity(id: ComorbidityId) {
    setState(prev => {
      const next = new Set(prev.comorbidities);
      if (next.has(id)) next.delete(id); else next.add(id);
      return { ...prev, comorbidities: next };
    });
  }

  function reset() {
    setState({ lmpDate: "", riskFactors: new Set(), comorbidities: new Set(), additionalNotes: "" });
    setStep(1);
  }

  function buildAssessmentReport(): ReportDoc {
    if (!gestAge || !lmpDate) {
      return { title: "Patient Assessment", blocks: [] };
    }
    const selectedRisk = RISK_FACTORS.filter(f => state.riskFactors.has(f.id));
    const selectedComorb = COMORBIDITIES.filter(c => state.comorbidities.has(c.id));
    const pathway = requiresHospital
      ? "Hospital referral required"
      : "Standard medical abortion pathway (GP-led, Section 12)";

    const blocks: ReportBlock[] = [];

    blocks.push({
      heading: "Assessment Summary",
      lines: [
        `Gestational age: ${gestAge.weeks} weeks${gestAge.days > 0 ? ` ${gestAge.days} days` : ""}`,
        `Last menstrual period (LMP): ${formatShortDate(lmpDate)}`,
        `Assessment date: ${formatShortDate(today)}`,
        `Recommended pathway: ${pathway}`,
      ],
    });

    blocks.push({
      heading: "Risk Factor Screening",
      lines: selectedRisk.length
        ? selectedRisk.map(f => `- ${f.label}: ${f.detail}`)
        : ["- No red-flag risk factors identified"],
    });

    blocks.push({
      heading: "Clinical History & Comorbidities",
      lines: selectedComorb.length
        ? selectedComorb.map(c => `- ${c.label}`)
        : ["- None reported"],
    });

    if (state.additionalNotes.trim()) {
      blocks.push({ heading: "Clinical Notes", lines: [state.additionalNotes.trim()] });
    }

    if (requiresHospital) {
      const recs: string[] = [];
      if (isOver12Weeks) {
        recs.push("- Gestation \u2265 12 weeks: outside the scope of GP-provided medical abortion under Section 12. Refer to a specialist gynaecology unit.");
      }
      if (selectedRisk.length) {
        recs.push("- Red-flag risk factor(s) present: do NOT administer mifepristone or misoprostol until ectopic pregnancy and other serious pathology have been excluded.");
      }
      recs.push("- Arrange urgent referral / transfer to the gynaecology team at the nearest maternity hospital. If haemodynamically unstable, call 999/112.");
      blocks.push({ heading: "Recommended Actions", lines: recs });
    } else {
      blocks.push({
        heading: "Recommended Actions",
        lines: [
          "- Eligible for medical abortion under Section 12 (\u2264 12 weeks).",
          "- Mandatory 3-day waiting period applies before treatment (Section 12).",
          "- Standard regimen: mifepristone 200 mg orally, followed 24\u201348h later by misoprostol 800 mcg.",
          "- Arrange follow-up to confirm complete abortion and review contraception.",
        ],
      });
    }

    blocks.push({
      heading: "Legal Basis",
      lines: [
        "Health (Regulation of Termination of Pregnancy) Act 2018, Section 12. This summary provides clinical guidance only and does not replace clinical judgement (RCPI / FSRH guidelines).",
      ],
    });

    return {
      title: "Patient Assessment \u2014 Termination of Pregnancy",
      subtitle: "Clinical pathway summary \u00b7 For Electronic Medical Record",
      blocks,
    };
  }

  async function handleCopyForEmr() {
    const ok = await copyText(buildReportText(buildAssessmentReport()));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function handleEmailToEmr() {
    if (!gestAge || !lmpDate) return;
    const report = buildAssessmentReport();
    const filename = `patient-assessment-${state.lmpDate || "summary"}.pdf`;
    const pathway = requiresHospital ? "Hospital referral required" : "Standard medical abortion pathway (Section 12)";
    emailReportWithPdf({
      doc: report,
      filename,
      subject: "Patient Assessment \u2014 Termination of Pregnancy (clinical summary)",
      body:
        `A clinical summary PDF ("${filename}") has been generated and downloaded to your device. ` +
        `Please attach it to this email before sending to the patient's record / EMR.\n\n` +
        `Gestational age: ${gestAge.weeks} weeks${gestAge.days > 0 ? ` ${gestAge.days} days` : ""}\n` +
        `Recommended pathway: ${pathway}\n` +
        `Assessment date: ${formatShortDate(today)}\n\n` +
        `Full details are in the attached PDF.`,
    });
  }

  if (mode !== "clinician") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-secondary/50 rounded-3xl p-12">
          <Stethoscope className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-3">Clinician Access Only</h1>
          <p className="text-muted-foreground mb-6">The Patient Assessment Tool is available to clinicians only. Please switch to Clinician mode to access this tool.</p>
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
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Patient Assessment Tool</h1>
            <p className="text-sm text-muted-foreground">Termination of Pregnancy — Clinical Pathway Generator</p>
          </div>
        </div>
        <div className="mt-4 bg-blue-50 border border-blue-200 rounded-xl p-3 flex gap-2 text-sm text-blue-800">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-600" />
          <span>For <strong>registered clinicians only</strong>. This tool generates a clinical pathway based on entered data. It does not replace clinical judgement, RCPI/FSRH guidelines, or legal requirements under the Health (Regulation of Termination of Pregnancy) Act 2018.</span>
        </div>
      </div>

      {step < 4 && <StepIndicator current={step} total={3} />}

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="text-lg font-bold mb-1 flex items-center gap-2"><CalendarDays className="w-5 h-5 text-primary" /> Gestational Age</h2>
              <p className="text-sm text-muted-foreground mb-6">Enter the patient's last menstrual period to calculate gestational age</p>

              <label className="block text-sm font-semibold mb-2">Last Menstrual Period (LMP)</label>
              <input
                type="date"
                max={maxDate}
                min={minDate}
                value={state.lmpDate}
                onChange={e => setState(prev => ({ ...prev, lmpDate: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 bg-background text-foreground transition-all text-sm"
              />

              {gestAge && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={clsx(
                    "mt-5 rounded-xl p-5 border-2",
                    isOver12Weeks ? "bg-red-50 border-red-300" : "bg-green-50 border-green-300"
                  )}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <div className="text-xs uppercase tracking-wide font-bold text-muted-foreground mb-0.5">Gestational Age</div>
                      <div className={clsx("text-3xl font-bold", isOver12Weeks ? "text-red-700" : "text-green-700")}>
                        {gestAge.weeks} weeks {gestAge.days > 0 ? `${gestAge.days} days` : ""}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">LMP: {formatDate(lmpDate!)} · Today: {formatDate(today)}</div>
                    </div>
                    <div className={clsx("p-3 rounded-xl", isOver12Weeks ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700")}>
                      {isOver12Weeks ? <AlertTriangle className="w-8 h-8" /> : <CheckCircle2 className="w-8 h-8" />}
                    </div>
                  </div>

                  {isOver12Weeks ? (
                    <div className="bg-red-100 rounded-lg p-3 text-sm text-red-800">
                      <strong>≥ 12 weeks gestation:</strong> Outside the scope of GP-provided medical abortion under Section 12 of the Health (Regulation of Termination of Pregnancy) Act 2018. Hospital referral to a specialist gynaecology unit is required.
                    </div>
                  ) : gestAge.weeks >= 9 ? (
                    <div className="bg-amber-50 rounded-lg p-3 text-sm text-amber-800 border border-amber-200">
                      <strong>{gestAge.weeks}–11 weeks:</strong> Medical abortion is possible under RCPI guidelines but the incomplete abortion rate increases with gestation. Consider USS to confirm intrauterine location. Discuss surgical abortion as an alternative.
                    </div>
                  ) : (
                    <div className="bg-green-100 rounded-lg p-3 text-sm text-green-800">
                      <strong>Under 9 weeks:</strong> Optimal gestation for medical abortion. Mifepristone + misoprostol combination is highly effective (&gt;97%).
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            <div className="flex justify-end mt-6">
              <button
                disabled={!state.lmpDate}
                onClick={() => setStep(2)}
                className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md shadow-primary/20"
              >
                Next: Risk Factor Screening <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="text-lg font-bold mb-1 flex items-center gap-2"><ShieldAlert className="w-5 h-5 text-red-600" /> Risk Factor Screening</h2>
              <p className="text-sm text-muted-foreground mb-2">The following symptoms and signs require <strong>hospital referral</strong> before any management can be initiated. Select all that apply.</p>
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-5 text-xs text-red-700 flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>If any of these are present, the patient must be assessed in a hospital setting. <strong>Do not administer mifepristone or misoprostol</strong> until ectopic pregnancy and other serious pathology have been excluded.</span>
              </div>

              <div className="space-y-3">
                {RISK_FACTORS.map(factor => (
                  <label
                    key={factor.id}
                    className={clsx(
                      "flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all",
                      state.riskFactors.has(factor.id)
                        ? "border-red-400 bg-red-50"
                        : "border-border bg-background hover:border-muted-foreground/40"
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={state.riskFactors.has(factor.id)}
                      onChange={() => toggleRiskFactor(factor.id)}
                      className="mt-1 w-4 h-4 accent-red-600 shrink-0"
                    />
                    <div>
                      <div className={clsx("font-semibold text-sm", state.riskFactors.has(factor.id) ? "text-red-800" : "text-foreground")}>
                        {factor.label}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">{factor.detail}</div>
                    </div>
                  </label>
                ))}
              </div>

              {state.riskFactors.size === 0 && (
                <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-700 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> No risk factors selected — continuing to comorbidity assessment
                </div>
              )}

              {state.riskFactors.size > 0 && (
                <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" /> <strong>{state.riskFactors.size} risk factor{state.riskFactors.size > 1 ? "s" : ""} selected</strong> — hospital referral pathway will be generated
                </div>
              )}
            </div>

            <div className="flex justify-between mt-6">
              <button onClick={() => setStep(1)} className="flex items-center gap-2 px-5 py-3 border-2 border-border rounded-xl font-semibold hover:bg-secondary transition-all">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={() => setStep(3)} className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-all shadow-md shadow-primary/20">
                Next: Clinical History <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="text-lg font-bold mb-1 flex items-center gap-2"><ClipboardList className="w-5 h-5 text-primary" /> Clinical History & Comorbidities</h2>
              <p className="text-sm text-muted-foreground mb-5">Select all that apply. These will modify the suggested management pathway.</p>

              {(["gynaecological", "haematological", "respiratory", "medical", "other"] as const).map(category => {
                const items = COMORBIDITIES.filter(c => c.category === category);
                const labels: Record<string, string> = {
                  gynaecological: "Gynaecological History",
                  haematological: "Haematological",
                  respiratory: "Respiratory",
                  medical: "Medical / Systemic",
                  other: "Other",
                };
                return (
                  <div key={category} className="mb-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">{labels[category]}</h3>
                    <div className="space-y-2">
                      {items.map(item => (
                        <label
                          key={item.id}
                          className={clsx(
                            "flex items-center gap-3 px-4 py-3 rounded-xl border-2 cursor-pointer transition-all",
                            state.comorbidities.has(item.id)
                              ? "border-amber-400 bg-amber-50"
                              : "border-border bg-background hover:border-muted-foreground/40"
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={state.comorbidities.has(item.id)}
                            onChange={() => toggleComorbidity(item.id)}
                            className="w-4 h-4 accent-amber-600"
                          />
                          <span className={clsx("text-sm font-medium", state.comorbidities.has(item.id) ? "text-amber-800" : "text-foreground")}>
                            {item.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}

              <div className="mt-4">
                <label className="block text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wide">Additional Clinical Notes</label>
                <textarea
                  value={state.additionalNotes}
                  onChange={e => setState(prev => ({ ...prev, additionalNotes: e.target.value }))}
                  rows={3}
                  placeholder="Any other relevant clinical history, allergies, social factors, or notes..."
                  className="w-full px-4 py-3 border-2 border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 bg-background text-foreground text-sm resize-none transition-all"
                />
              </div>
            </div>

            <div className="flex justify-between mt-6">
              <button onClick={() => setStep(2)} className="flex items-center gap-2 px-5 py-3 border-2 border-border rounded-xl font-semibold hover:bg-secondary transition-all">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={() => setStep(4)} className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-all shadow-md shadow-primary/20">
                Generate Clinical Pathway <FileCheck2 className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 4 && gestAge && lmpDate && (
          <motion.div key="step4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">Generated Clinical Pathway</h2>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleCopyForEmr}
                  className="flex items-center gap-2 px-4 py-2 border-2 border-border rounded-xl text-sm font-semibold hover:bg-secondary transition-all"
                >
                  {copied ? <Check className="w-4 h-4 text-green-600" /> : <ClipboardCopy className="w-4 h-4" />}
                  {copied ? "Copied" : "Copy for EMR"}
                </button>
                <button
                  onClick={handleEmailToEmr}
                  className="flex items-center gap-2 px-4 py-2 border-2 border-border rounded-xl text-sm font-semibold hover:bg-secondary transition-all"
                >
                  <Mail className="w-4 h-4" /> Email to EMR
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-2 px-4 py-2 border-2 border-border rounded-xl text-sm font-semibold hover:bg-secondary transition-all"
                >
                  <Printer className="w-4 h-4" /> Print
                </button>
                <button
                  onClick={reset}
                  className="flex items-center gap-2 px-4 py-2 border-2 border-border rounded-xl text-sm font-semibold hover:bg-secondary transition-all"
                >
                  <RotateCcw className="w-4 h-4" /> New Assessment
                </button>
              </div>
            </div>

            {requiresHospital ? (
              <HospitalReferralOutput
                gestAge={gestAge}
                riskFactors={state.riskFactors}
                today={today}
              />
            ) : (
              <StandardPathwayOutput
                gestAge={gestAge}
                lmpDate={lmpDate}
                comorbidities={state.comorbidities}
                additionalNotes={state.additionalNotes}
                today={today}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
