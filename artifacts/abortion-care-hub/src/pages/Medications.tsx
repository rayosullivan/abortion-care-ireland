import { useListMedications } from "@workspace/api-client-react";
import { useAppStore } from "@/store/app-store";
import { useTranslation } from "react-i18next";
import { Pill, AlertTriangle, Activity, CheckCircle2, Info, Phone, Zap, Layers } from "lucide-react";

export default function Medications() {
  const { t } = useTranslation();
  const { language } = useAppStore();
  const { data: meds, isLoading, isError } = useListMedications({ lang: language });

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-3 flex items-center gap-3">
          <Pill className="w-8 h-8 text-primary" />
          {t('medications.title')}
        </h1>
        <p className="text-muted-foreground">
          {t('medications.subtitle')}
        </p>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-8 flex gap-3">
        <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
        <p className="text-sm text-amber-800">
          <strong>{t('medications.warning')}</strong>
        </p>
      </div>

      {isLoading && (
        <div className="grid md:grid-cols-2 gap-6">
          {[0, 1].map((i) => (
            <div key={i} className="bg-card border border-border rounded-3xl h-64 animate-pulse" />
          ))}
        </div>
      )}

      {isError && (
        <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-4 text-destructive">
          {t('common.error')}
        </div>
      )}

      {meds && meds.length > 0 && (
        <div className="grid md:grid-cols-2 gap-6">
          {meds.map((med, i) => (
            <div
              key={i}
              className="bg-card border border-border rounded-3xl overflow-hidden shadow-lg shadow-black/5"
            >
              <div className="bg-secondary/50 px-6 py-5 border-b border-border flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-foreground">{med.name}</h2>
                  {med.genericName && (
                    <p className="text-xs text-muted-foreground mt-0.5">{med.genericName}</p>
                  )}
                </div>
                <div className="bg-background p-2 rounded-lg text-primary shadow-sm">
                  <Pill className="w-5 h-5" />
                </div>
              </div>

              <div className="p-6 space-y-5">
                {med.what && (
                  <div>
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                      <Activity className="w-3.5 h-3.5 text-primary" /> {t('medications.what')}
                    </h3>
                    <p className="text-sm text-foreground">{med.what}</p>
                  </div>
                )}

                {med.howItWorks && (
                  <div>
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                      <Info className="w-3.5 h-3.5 text-primary" /> {t('medications.how_it_works')}
                    </h3>
                    <p className="text-sm text-foreground">{med.howItWorks}</p>
                  </div>
                )}

                {med.expectedEffects && (
                  <div className="bg-primary/5 rounded-xl p-3.5 border border-primary/10">
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary mb-2">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {t('medications.expected_effects')}
                    </h3>
                    <p className="text-sm text-foreground/90">{med.expectedEffects}</p>
                  </div>
                )}

                {med.sideEffects && (
                  <div>
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-600 mb-2">
                      <Zap className="w-3.5 h-3.5" /> {t('medications.side_effects')}
                    </h3>
                    <p className="text-sm text-foreground/90">{med.sideEffects}</p>
                  </div>
                )}

                {med.interactions && (
                  <div>
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-600 mb-2">
                      <Layers className="w-3.5 h-3.5" /> {t('medications.interactions')}
                    </h3>
                    <p className="text-sm text-foreground/90">{med.interactions}</p>
                  </div>
                )}

                {med.warnings && (
                  <div>
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-destructive mb-2">
                      <AlertTriangle className="w-3.5 h-3.5" /> {t('medications.clinical_warnings')}
                    </h3>
                    <p className="text-sm text-foreground/90">{med.warnings}</p>
                  </div>
                )}

                {med.whenToSeekHelp && (
                  <div className="bg-destructive/5 rounded-xl p-3.5 border border-destructive/10">
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-destructive mb-2">
                      <Phone className="w-3.5 h-3.5" /> {t('medications.when_to_seek_help')}
                    </h3>
                    <p className="text-sm text-foreground/90">{med.whenToSeekHelp}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 bg-secondary/30 rounded-2xl p-5 border border-border">
        <h3 className="font-bold text-base mb-3">{t('urgent.title')}</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <a
            href="tel:112"
            className="flex items-center gap-3 p-3 bg-card rounded-xl border border-border hover:border-destructive transition-colors"
          >
            <div className="bg-destructive/10 p-2 rounded-lg text-destructive">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-sm">{t('urgent.emergency')}: 112 / 999</div>
              <div className="text-xs text-muted-foreground">{t('medications.severe_pain_desc')}</div>
            </div>
          </a>
          <a
            href="tel:1800828010"
            className="flex items-center gap-3 p-3 bg-card rounded-xl border border-border hover:border-primary transition-colors"
          >
            <div className="bg-primary/10 p-2 rounded-lg text-primary">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-sm">{t('contact.my_options')}: {t('contact.my_options_number')}</div>
              <div className="text-xs text-muted-foreground">{t('contact.my_options_hours')}</div>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
