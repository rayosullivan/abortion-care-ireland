import { useAppStore } from "@/store/app-store";
import {
  Scale,
  Clock,
  ShieldCheck,
  HeartHandshake,
  ChevronRight,
  ShieldAlert,
  ExternalLink,
} from "lucide-react";

interface Section {
  title: string;
  icon: React.ReactNode;
  patient: string;
  clinician: string;
  ref?: string;
}

export default function Legislation() {
  const { mode } = useAppStore();

  const sections: Section[] = [
    {
      title: "Abortion on Request — Before 12 Weeks",
      icon: <Clock className="w-5 h-5 text-primary" />,
      patient:
        "Abortion is available on request in Ireland up to 12 weeks of pregnancy. There is a mandatory 3-day waiting period — this means you must have your first consultation, then wait at least 3 days before the procedure or medication can begin.",
      clinician:
        "Section 12 of the Health (Regulation of Termination of Pregnancy) Act 2018 permits termination of pregnancy on request where the pregnancy has not exceeded 12 weeks of pregnancy (gestational age). A minimum 3-day period must elapse between the practitioner's certification and the termination. Both medical and surgical methods are available in this window.",
      ref: "Health (Regulation of Termination of Pregnancy) Act 2018, Section 12",
    },
    {
      title: "Risk to Life or Health — After 12 Weeks",
      icon: <ShieldAlert className="w-5 h-5 text-primary" />,
      patient:
        "After 12 weeks, abortion is only available in specific serious circumstances: if there is a real and substantial risk to your life, or a serious risk to your physical or mental health. Two doctors must agree this is the case.",
      clinician:
        "Sections 9 and 10 of the Act permit termination of pregnancy where two registered medical practitioners certify that there is a real and substantial risk to the life, or of serious harm to the physical or mental health, of the pregnant woman. Section 11 applies in emergency situations where there is an immediate risk to the life of the pregnant woman.",
      ref: "Health (Regulation of Termination of Pregnancy) Act 2018, Sections 9–11",
    },
    {
      title: "Fatal Foetal Condition",
      icon: <HeartHandshake className="w-5 h-5 text-primary" />,
      patient:
        "If your baby is diagnosed with a serious condition that means they are unlikely to survive long after birth, abortion may be available after 12 weeks. This must be confirmed by two specialist doctors.",
      clinician:
        "Section 11 of the Act permits termination where two medical practitioners certify that the foetus has a condition that is likely to lead to death of the foetus before or within 28 days of birth. The condition must be diagnosed by two medical practitioners, at least one of whom must be an obstetrician.",
      ref: "Health (Regulation of Termination of Pregnancy) Act 2018, Section 11",
    },
    {
      title: "Conscientious Objection",
      icon: <ShieldCheck className="w-5 h-5 text-primary" />,
      patient:
        "Doctors and nurses can decline to provide abortion care if it conflicts with their personal beliefs. However, by law, they must refer you to another healthcare provider who can help — they cannot leave you without a referral.",
      clinician:
        "Section 22 of the Act recognises the right to conscientious objection. However, a practitioner who exercises this right must make the necessary arrangements for the transfer of care, including providing a referral to a willing registered medical practitioner, without delay. Failure to refer may constitute professional misconduct.",
      ref: "Health (Regulation of Termination of Pregnancy) Act 2018, Section 22",
    },
    {
      title: "Mandatory 3-Day Waiting Period",
      icon: <Clock className="w-5 h-5 text-primary" />,
      patient:
        "After you request an abortion at your first appointment, your doctor must wait at least 3 clear days before prescribing the medication or performing the procedure. This is a legal requirement, not a decision made by your doctor.",
      clinician:
        "Section 12 of the Act requires that the termination does not take place less than 3 days after certification. The certificate must be made after the woman has indicated in writing her decision to terminate the pregnancy. The waiting period begins from the date of certification, not the date of the initial consultation.",
      ref: "Health (Regulation of Termination of Pregnancy) Act 2018, Section 12(3)",
    },
    {
      title: "Reporting and Notification",
      icon: <Scale className="w-5 h-5 text-primary" />,
      patient:
        "Your doctor is required to send an anonymous report to the Department of Health after providing an abortion. This is a legal requirement but does not include your name — it is statistical reporting only.",
      clinician:
        "Section 20 of the Act requires the registered medical practitioner who performs the termination to notify the Minister for Health within 28 days. The notification must include the method of termination, the gestational age, the circumstances, and where relevant, the grounds. The notification must not include the woman's name.",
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
          <h1 className="text-2xl font-bold mb-1">Legislation &amp; Rights</h1>
          <p className="text-muted-foreground text-sm">
            Health (Regulation of Termination of Pregnancy) Act 2018
          </p>
        </div>
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-8 text-sm text-foreground">
        <p>
          <strong>Note for clinicians:</strong> This summary is for educational purposes. Always refer to the full text
          of the Act and current RCPI / IOG clinical guidelines for clinical decision-making.
        </p>
      </div>

      <div className="space-y-5">
        {sections.map((sec, idx) => (
          <div
            key={idx}
            className="bg-card border border-border rounded-2xl p-5 md:p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
              <div className="bg-primary/10 p-2 rounded-lg">{sec.icon}</div>
              <h2 className="text-lg font-bold">{sec.title}</h2>
            </div>

            <div className="bg-secondary/50 rounded-xl p-4">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                {mode === "patient" ? "What this means for you" : "Clinical & legal context"}
              </h3>
              <p className="text-foreground text-sm leading-relaxed">
                {mode === "patient" ? sec.patient : sec.clinician}
              </p>
            </div>

            {sec.ref && (
              <p className="mt-3 text-xs text-muted-foreground">
                <strong>Source:</strong> {sec.ref}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 bg-primary/5 border border-primary/20 rounded-2xl p-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-foreground mb-1">
            Read the official legislation
          </h3>
          <p className="text-sm text-muted-foreground">
            View the full text of the Act on the Irish Statute Book.
          </p>
        </div>
        <a
          href="https://www.irishstatutebook.ie/eli/2018/act/31/enacted/en/html"
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 bg-background border border-border hover:border-primary text-foreground px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 transition-colors shadow-sm text-sm"
        >
          View Act <ExternalLink className="w-4 h-4 text-primary" />
        </a>
      </div>
    </div>
  );
}
