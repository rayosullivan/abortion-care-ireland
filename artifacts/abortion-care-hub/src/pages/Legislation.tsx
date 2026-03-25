import { useAppStore } from "@/store/app-store";
import { useTranslation } from "react-i18next";
import {
  Scale,
  Clock,
  ShieldCheck,
  HeartHandshake,
  ShieldAlert,
  ExternalLink,
} from "lucide-react";

interface Section {
  titleKey: string;
  icon: React.ReactNode;
  patientKey: string;
  clinicianKey: string;
  ref?: string;
}

export default function Legislation() {
  const { t } = useTranslation();
  const { mode } = useAppStore();

  const sections: Section[] = [
    {
      titleKey: "legislation.s1_title",
      icon: <Clock className="w-5 h-5 text-primary" />,
      patientKey: "legislation.s1_patient",
      clinicianKey: "legislation.s1_clinician",
      ref: "Health (Regulation of Termination of Pregnancy) Act 2018, Section 12",
    },
    {
      titleKey: "legislation.s2_title",
      icon: <ShieldAlert className="w-5 h-5 text-primary" />,
      patientKey: "legislation.s2_patient",
      clinicianKey: "legislation.s2_clinician",
      ref: "Health (Regulation of Termination of Pregnancy) Act 2018, Sections 9–11",
    },
    {
      titleKey: "legislation.s3_title",
      icon: <HeartHandshake className="w-5 h-5 text-primary" />,
      patientKey: "legislation.s3_patient",
      clinicianKey: "legislation.s3_clinician",
      ref: "Health (Regulation of Termination of Pregnancy) Act 2018, Section 11",
    },
    {
      titleKey: "legislation.s4_title",
      icon: <ShieldCheck className="w-5 h-5 text-primary" />,
      patientKey: "legislation.s4_patient",
      clinicianKey: "legislation.s4_clinician",
      ref: "Health (Regulation of Termination of Pregnancy) Act 2018, Section 22",
    },
    {
      titleKey: "legislation.s5_title",
      icon: <Clock className="w-5 h-5 text-primary" />,
      patientKey: "legislation.s5_patient",
      clinicianKey: "legislation.s5_clinician",
      ref: "Health (Regulation of Termination of Pregnancy) Act 2018, Section 12(3)",
    },
    {
      titleKey: "legislation.s6_title",
      icon: <Scale className="w-5 h-5 text-primary" />,
      patientKey: "legislation.s6_patient",
      clinicianKey: "legislation.s6_clinician",
      ref: "Health (Regulation of Termination of Pregnancy) Act 2018, Section 20",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-8 flex items-center gap-4">
        <div className="bg-primary/10 p-3.5 rounded-2xl">
          <Scale className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold mb-1">{t('legislation.title')}</h1>
          <p className="text-muted-foreground text-sm">
            {t('legislation.subtitle')}
          </p>
        </div>
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-8 text-sm text-foreground">
        <p>{t('legislation.note_clinicians')}</p>
      </div>

      <div className="space-y-5">
        {sections.map((sec, idx) => (
          <div
            key={idx}
            className="bg-card border border-border rounded-2xl p-5 md:p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
              <div className="bg-primary/10 p-2 rounded-lg">{sec.icon}</div>
              <h2 className="text-lg font-bold">{t(sec.titleKey)}</h2>
            </div>

            <div className="bg-secondary/50 rounded-xl p-4">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                {mode === "patient" ? t('legislation.context_patient') : t('legislation.context_clinician')}
              </h3>
              <p className="text-foreground text-sm leading-relaxed">
                {mode === "patient" ? t(sec.patientKey) : t(sec.clinicianKey)}
              </p>
            </div>

            {sec.ref && (
              <p className="mt-3 text-xs text-muted-foreground">
                <strong>{t('legislation.source_label')}</strong> {sec.ref}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 bg-primary/5 border border-primary/20 rounded-2xl p-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-foreground mb-1">
            {t('legislation.read_act')}
          </h3>
          <p className="text-sm text-muted-foreground">
            {t('legislation.read_act_desc')}
          </p>
        </div>
        <a
          href="https://www.irishstatutebook.ie/eli/2018/act/31/enacted/en/html"
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 bg-background border border-border hover:border-primary text-foreground px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 transition-colors shadow-sm text-sm"
        >
          {t('legislation.view_act')} <ExternalLink className="w-4 h-4 text-primary" />
        </a>
      </div>
    </div>
  );
}
