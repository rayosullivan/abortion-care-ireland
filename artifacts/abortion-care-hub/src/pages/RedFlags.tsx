import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ShieldAlert, AlertTriangle, Info, Check, ArrowRight, HeartPulse, Phone } from "lucide-react";
import { useCheckRedFlags } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import { useAppStore } from "@/store/app-store";

interface Symptom {
  id: string;
  label: string;
  severity: "urgent" | "monitor" | "expected";
}

const SYMPTOMS: Symptom[] = [
  { id: "soaking_pads", label: "Soaking 2 or more thick pads per hour for 2+ hours", severity: "urgent" },
  { id: "severe_pain", label: "Severe abdominal pain not relieved by painkillers", severity: "urgent" },
  { id: "high_fever", label: "Fever of 38°C (100.4°F) or higher", severity: "urgent" },
  { id: "dizzy_collapse", label: "Dizziness, fainting, or feeling faint", severity: "urgent" },
  { id: "shoulder_tip_pain", label: "Pain at the tip of the shoulder (could be internal bleeding)", severity: "urgent" },
  { id: "thoughts_self_harm", label: "Thoughts of harming yourself or ending your life", severity: "urgent" },
  { id: "foul_discharge", label: "Foul-smelling vaginal discharge", severity: "monitor" },
  { id: "still_positive", label: "Positive pregnancy test 3 or more weeks after the procedure", severity: "monitor" },
  { id: "no_bleeding_expected", label: "No bleeding at all after taking misoprostol (after 4–6 hours)", severity: "monitor" },
  { id: "heavy_bleeding_moderate", label: "Heavy bleeding that concerns you, but less than 2 pads per hour", severity: "monitor" },
  { id: "emotional_distress", label: "Feeling very overwhelmed or struggling to cope emotionally", severity: "monitor" },
  { id: "mild_cramping", label: "Cramping and bleeding like a heavy period (Day 1–2)", severity: "expected" },
  { id: "nausea", label: "Nausea, vomiting, or diarrhoea (especially in first few hours)", severity: "expected" },
  { id: "light_bleeding", label: "Light spotting for up to 4 weeks", severity: "expected" },
  { id: "fatigue", label: "Tiredness or feeling drained", severity: "expected" },
];

type ProcedureType = "medical" | "surgical" | "unknown";
type ResultLevel = "seek_urgent_care" | "contact_clinician" | "expected";

interface CheckResult {
  level: ResultLevel;
  message: string;
  matchedPathways: string[];
  disclaimer: string;
  emergencyContacts: { name: string; number: string; description: string; available: string }[];
}

export default function RedFlags() {
  const { t } = useTranslation();
  const { language } = useAppStore();
  const [step, setStep] = useState(1);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [procedureType, setProcedureType] = useState<ProcedureType>("unknown");
  const [result, setResult] = useState<CheckResult | null>(null);

  const checkMutation = useCheckRedFlags();

  const toggleSymptom = (id: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleAnalyze = async () => {
    try {
      const res = await checkMutation.mutateAsync({
        data: { symptoms: selectedSymptoms, procedureType, lang: language },
      });
      setResult(res as CheckResult);
      setStep(3);
    } catch (e) {
      // Fallback local logic if API fails
      const isUrgent = selectedSymptoms.some((s) =>
        ["soaking_pads", "severe_pain", "high_fever", "dizzy_collapse", "shoulder_tip_pain", "thoughts_self_harm"].includes(s)
      );
      const isMonitor = selectedSymptoms.some((s) =>
        ["foul_discharge", "still_positive", "no_bleeding_expected", "heavy_bleeding_moderate", "emotional_distress"].includes(s)
      );
      setResult({
        level: isUrgent ? "seek_urgent_care" : isMonitor ? "contact_clinician" : "expected",
        message: isUrgent
          ? "Based on your symptoms, seek urgent medical care now. Go to your nearest Emergency Department or call 999/112."
          : isMonitor
            ? "Contact a healthcare professional today — your GP or the clinic where you received care."
            : "The symptoms you described can be expected after an abortion procedure. If anything worsens, contact a clinician.",
        matchedPathways: [],
        disclaimer: "This is general educational guidance only. It is not a medical diagnosis. Always seek professional advice if concerned.",
        emergencyContacts: isUrgent
          ? [{ name: "Emergency Services", number: "112 / 999", description: "Fire, Ambulance, Garda", available: "24/7" }]
          : [],
      });
      setStep(3);
    }
  };

  const reset = () => {
    setStep(1);
    setSelectedSymptoms([]);
    setProcedureType("unknown");
    setResult(null);
  };

  const urgentSymptoms = SYMPTOMS.filter((s) => s.severity === "urgent");
  const monitorSymptoms = SYMPTOMS.filter((s) => s.severity === "monitor");
  const expectedSymptoms = SYMPTOMS.filter((s) => s.severity === "expected");

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-destructive/10 text-destructive mb-4">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="text-2xl md:text-3xl font-bold mb-3">{t("redflags.title")}</h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          {t("redflags.subtitle")} This tool provides educational guidance based on RCPI and HSE guidelines.
        </p>
      </div>

      <div className="bg-card rounded-3xl border border-border shadow-xl overflow-hidden relative">
        <div className="absolute top-0 left-0 right-0 flex h-1.5 bg-secondary">
          <div
            className="bg-primary transition-all duration-500 ease-out"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        <div className="p-6 md:p-8">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                  Step 1 of 3
                </p>
                <h2 className="text-xl font-bold mb-6">Which symptoms are you experiencing?</h2>

                <div className="space-y-5 mb-8">
                  <div>
                    <h3 className="text-sm font-bold text-destructive uppercase tracking-wide mb-2">
                      Symptoms that need urgent attention
                    </h3>
                    <div className="space-y-2">
                      {urgentSymptoms.map((sym) => (
                        <SymptomCheckbox
                          key={sym.id}
                          symptom={sym}
                          selected={selectedSymptoms.includes(sym.id)}
                          onToggle={() => toggleSymptom(sym.id)}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-amber-600 uppercase tracking-wide mb-2">
                      Symptoms to monitor / contact your clinician
                    </h3>
                    <div className="space-y-2">
                      {monitorSymptoms.map((sym) => (
                        <SymptomCheckbox
                          key={sym.id}
                          symptom={sym}
                          selected={selectedSymptoms.includes(sym.id)}
                          onToggle={() => toggleSymptom(sym.id)}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-primary uppercase tracking-wide mb-2">
                      Generally expected after an abortion
                    </h3>
                    <div className="space-y-2">
                      {expectedSymptoms.map((sym) => (
                        <SymptomCheckbox
                          key={sym.id}
                          symptom={sym}
                          selected={selectedSymptoms.includes(sym.id)}
                          onToggle={() => toggleSymptom(sym.id)}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setStep(2)}
                  disabled={selectedSymptoms.length === 0}
                  className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-bold text-base disabled:opacity-50 hover:bg-primary/90 transition-all flex justify-center items-center gap-2"
                >
                  Continue <ArrowRight className="w-5 h-5" />
                </button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                  Step 2 of 3
                </p>
                <h2 className="text-xl font-bold mb-6">What type of procedure did you have?</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
                  {(["medical", "surgical", "unknown"] as ProcedureType[]).map((type) => (
                    <button
                      key={type}
                      onClick={() => setProcedureType(type)}
                      className={clsx(
                        "py-3 px-4 rounded-xl border-2 font-semibold capitalize transition-all",
                        procedureType === type
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border bg-background hover:border-primary/50 text-foreground"
                      )}
                    >
                      {type === "medical"
                        ? "Medical (tablets)"
                        : type === "surgical"
                          ? "Surgical"
                          : "I'm not sure"}
                    </button>
                  ))}
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setStep(1)}
                    className="w-1/3 py-3.5 rounded-xl bg-secondary text-secondary-foreground font-bold hover:bg-secondary/80 transition-all"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleAnalyze}
                    disabled={checkMutation.isPending}
                    className="w-2/3 py-3.5 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-all flex justify-center items-center gap-2"
                  >
                    {checkMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        Check my symptoms <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && result && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                  Result
                </p>

                {result.level === "seek_urgent_care" && (
                  <div className="bg-destructive/5 border-2 border-destructive rounded-2xl p-5 mb-5">
                    <div className="flex items-center gap-3 text-destructive mb-3">
                      <AlertTriangle className="w-7 h-7" />
                      <h2 className="text-xl font-bold">Seek urgent medical care now</h2>
                    </div>
                    <p className="text-foreground mb-4">{result.message}</p>
                    <div className="space-y-2">
                      <a
                        href="tel:112"
                        className="flex items-center gap-3 p-3 bg-background rounded-xl border border-destructive/20 hover:border-destructive transition-colors"
                      >
                        <div className="bg-destructive/10 p-2 rounded-lg text-destructive">
                          <Phone className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-foreground">Emergency Services: 112 or 999</div>
                          <div className="text-xs text-muted-foreground">Available 24/7</div>
                        </div>
                      </a>
                      <a
                        href="tel:1800828010"
                        className="flex items-center gap-3 p-3 bg-background rounded-xl border border-border hover:border-primary transition-colors"
                      >
                        <div className="bg-primary/10 p-2 rounded-lg text-primary">
                          <HeartPulse className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-foreground">My Options: 1800 828 010</div>
                          <div className="text-xs text-muted-foreground">Mon–Fri 9am–5pm</div>
                        </div>
                      </a>
                    </div>
                  </div>
                )}

                {result.level === "contact_clinician" && (
                  <div className="bg-amber-50 dark:bg-amber-950/30 border-2 border-amber-400 dark:border-amber-700 rounded-2xl p-5 mb-5">
                    <div className="flex items-center gap-3 text-amber-700 dark:text-amber-300 mb-3">
                      <ShieldAlert className="w-7 h-7" />
                      <h2 className="text-xl font-bold">Contact a clinician today</h2>
                    </div>
                    <p className="text-foreground mb-4">{result.message}</p>
                    <a
                      href="tel:1800828010"
                      className="flex items-center gap-3 p-3 bg-background rounded-xl border border-amber-200 dark:border-amber-800 hover:border-amber-400 transition-colors"
                    >
                      <div className="bg-amber-100 dark:bg-amber-900 p-2 rounded-lg text-amber-600 dark:text-amber-300">
                        <HeartPulse className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-foreground">My Options: 1800 828 010</div>
                        <div className="text-xs text-muted-foreground">Mon–Fri 9am–5pm</div>
                      </div>
                    </a>
                  </div>
                )}

                {result.level === "expected" && (
                  <div className="bg-primary/5 border-2 border-primary/30 rounded-2xl p-5 mb-5">
                    <div className="flex items-center gap-3 text-primary mb-3">
                      <Info className="w-7 h-7" />
                      <h2 className="text-xl font-bold">These symptoms appear expected</h2>
                    </div>
                    <p className="text-foreground">{result.message}</p>
                  </div>
                )}

                <div className="bg-secondary/50 p-4 rounded-xl text-sm text-muted-foreground flex gap-3 mb-5">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-primary" />
                  <p>{result.disclaimer}</p>
                </div>

                <button
                  onClick={reset}
                  className="w-full py-3.5 rounded-xl border-2 border-border text-foreground font-bold hover:bg-secondary transition-all"
                >
                  Start over
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function SymptomCheckbox({
  symptom,
  selected,
  onToggle,
}: {
  symptom: Symptom;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <label
      className={clsx(
        "flex items-start gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all",
        selected
          ? "border-primary bg-primary/5"
          : "border-border hover:border-border/80 bg-background"
      )}
    >
      <input
        type="checkbox"
        checked={selected}
        onChange={onToggle}
        className="sr-only"
      />
      <div
        className={clsx(
          "mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors",
          selected
            ? "bg-primary border-primary text-primary-foreground"
            : "border-muted-foreground bg-background"
        )}
      >
        {selected && <Check className="w-3 h-3" />}
      </div>
      <span className="text-foreground font-medium text-sm leading-relaxed">
        {symptom.label}
      </span>
    </label>
  );
}
