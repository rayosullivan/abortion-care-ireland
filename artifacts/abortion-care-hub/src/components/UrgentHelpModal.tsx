import { useAppStore } from "@/store/app-store";
import { useTranslation } from "react-i18next";
import { AlertCircle, Phone, X, HeartPulse, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect } from "react";

export function UrgentHelpModal() {
  const { urgentHelpOpen, setUrgentHelpOpen } = useAppStore();
  const { t } = useTranslation();

  useEffect(() => {
    if (urgentHelpOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [urgentHelpOpen]);

  return (
    <AnimatePresence>
      {urgentHelpOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setUrgentHelpOpen(false)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-md w-full bg-background md:rounded-2xl rounded-t-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="urgent-modal-title"
          >
            <div className="bg-destructive text-destructive-foreground p-6 relative">
              <button 
                onClick={() => setUrgentHelpOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-black/20 transition-colors"
                aria-label={t('urgent.close')}
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-3 mb-2">
                <AlertCircle className="w-8 h-8" />
                <h2 id="urgent-modal-title" className="text-2xl font-bold">{t('urgent.title')}</h2>
              </div>
              <p className="text-destructive-foreground/90 font-medium">
                {t('urgent.desc')}
              </p>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 bg-background">
              <a href="tel:112" className="flex items-start gap-4 p-4 rounded-xl border-2 border-destructive/20 hover:border-destructive hover:bg-destructive/5 transition-all group">
                <div className="bg-destructive/10 p-3 rounded-full text-destructive group-hover:scale-110 transition-transform">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground">{t('urgent.emergency')}</h3>
                  <p className="text-muted-foreground">{t('urgent.call_112')}</p>
                </div>
              </a>

              <a href="tel:1800828010" className="flex items-start gap-4 p-4 rounded-xl border border-border hover:border-primary hover:bg-primary/5 transition-all group">
                <div className="bg-primary/10 p-3 rounded-full text-primary group-hover:scale-110 transition-transform">
                  <HeartPulse className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground">{t('urgent.my_options_name')}</h3>
                  <p className="text-muted-foreground">{t('urgent.my_options')}</p>
                </div>
              </a>

              <a href="tel:116123" className="flex items-start gap-4 p-4 rounded-xl border border-border hover:border-primary hover:bg-primary/5 transition-all group">
                <div className="bg-primary/10 p-3 rounded-full text-primary group-hover:scale-110 transition-transform">
                  <HeartPulse className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground">{t('urgent.samaritans_name')}</h3>
                  <p className="text-muted-foreground">{t('urgent.samaritans')}</p>
                </div>
              </a>

              <a href="tel:1800341900" className="flex items-start gap-4 p-4 rounded-xl border border-border hover:border-primary hover:bg-primary/5 transition-all group">
                <div className="bg-primary/10 p-3 rounded-full text-primary group-hover:scale-110 transition-transform">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground">{t('urgent.womens_aid_name')}</h3>
                  <p className="text-muted-foreground">{t('urgent.womens_aid')}</p>
                </div>
              </a>
            </div>
            
            <div className="p-4 bg-muted/50 border-t border-border text-center">
              <button
                onClick={() => setUrgentHelpOpen(false)}
                className="w-full py-3 rounded-xl font-semibold bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
              >
                {t('urgent.close')}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
