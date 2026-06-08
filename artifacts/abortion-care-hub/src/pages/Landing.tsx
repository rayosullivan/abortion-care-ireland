import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { useAppStore } from "@/store/app-store";
import { ArrowRight, User, Stethoscope, ShieldAlert, HeartPulse, FileText, Scale, Pill, Search, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { PregnancyCalculator } from "@/components/PregnancyCalculator";

export default function Landing() {
  const { t } = useTranslation();
  const { setMode } = useAppStore();
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    navigate(`/faqs?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="w-full">
      <section className="relative overflow-hidden bg-background pt-16 pb-24 lg:pt-24 lg:pb-32">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Soft calming background" 
            className="w-full h-full object-cover opacity-60 dark:opacity-30 mix-blend-multiply"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />
        </div>
        
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-bold mb-6">
              <ShieldAlert className="w-4 h-4" />
              {t('landing.badge')}
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight text-foreground mb-6">
              {t('landing.hero1')} <br className="hidden md:block"/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">
                {t('landing.hero2')}
              </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              {t('landing.subtitle')}
            </p>

            <form onSubmit={handleSearch} className="max-w-xl mx-auto mb-12">
              <div className="flex rounded-2xl border-2 border-border bg-background shadow-lg overflow-hidden focus-within:border-primary transition-colors">
                <Search className="w-5 h-5 text-muted-foreground my-auto ml-4 shrink-0" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('landing.search_placeholder', 'Search topics, FAQs, medications…')}
                  className="flex-1 px-4 py-3 bg-transparent text-foreground placeholder:text-muted-foreground text-sm outline-none"
                  aria-label={t('landing.search_placeholder', 'Search topics, FAQs, medications…')}
                />
                <button
                  type="submit"
                  className="px-5 py-3 bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
                >
                  {t('landing.search_btn', 'Search')}
                </button>
              </div>
            </form>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Link 
                href="/chat"
                onClick={() => setMode('patient')}
                className="block h-full group bg-card p-8 rounded-3xl border-2 border-border hover:border-primary shadow-xl shadow-black/5 hover:shadow-primary/10 transition-all duration-300 text-left"
              >
                <div className="bg-primary/10 w-16 h-16 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                  <User className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-3">{t('landing.patient_title')}</h3>
                <p className="text-muted-foreground mb-6">
                  {t('landing.patient_desc')}
                </p>
                <div className="flex items-center gap-2 text-primary font-bold group-hover:gap-4 transition-all">
                  {t('landing.patient_cta')} <ArrowRight className="w-5 h-5" />
                </div>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <Link 
                href="/chat"
                onClick={() => setMode('clinician')}
                className="block h-full group bg-card p-8 rounded-3xl border-2 border-border hover:border-primary shadow-xl shadow-black/5 hover:shadow-primary/10 transition-all duration-300 text-left"
              >
                <div className="bg-secondary w-16 h-16 rounded-2xl flex items-center justify-center text-secondary-foreground mb-6 group-hover:scale-110 transition-transform">
                  <Stethoscope className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-3">{t('landing.clinician_title')}</h3>
                <p className="text-muted-foreground mb-6">
                  {t('landing.clinician_desc')}
                </p>
                <div className="flex items-center gap-2 text-primary font-bold group-hover:gap-4 transition-all">
                  {t('landing.clinician_cta')} <ArrowRight className="w-5 h-5" />
                </div>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Pregnancy Calculator */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.45 }}
        className="py-12 bg-secondary/20 border-b border-border"
        aria-label="Pregnancy timeline calculator"
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-foreground mb-2">Check your options quickly</h2>
            <p className="text-sm text-muted-foreground max-w-lg mx-auto">
              Enter the first day of your last period to see where you are in the termination timeline and what steps are available.
            </p>
          </div>
          <PregnancyCalculator />
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="py-6 bg-amber-50 dark:bg-amber-950/30 border-y-2 border-amber-200 dark:border-amber-800"
        aria-label={t('landing.legal_notice_aria', 'Legal and safety notice')}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-4 items-start">
          <AlertCircle className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-300 mb-1">
              {t('landing.legal_notice_title', 'Educational information only — not a substitute for medical advice')}
            </p>
            <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
              {t('landing.legal_notice_body', 'This platform provides general educational information about abortion care in Ireland. It does not constitute medical advice, diagnosis, or treatment. Always consult a qualified healthcare professional. In an emergency, call 112 or go to your nearest Emergency Department. If you are in crisis, you can contact My Options at 1800 828 010 (free, confidential).')}
            </p>
          </div>
        </div>
      </motion.section>

      <section className="py-16 bg-secondary/30 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-10">
            <h2 className="text-2xl font-bold mb-4">{t('landing.explore')}</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { key: 'landing.link_redflags', icon: <ShieldAlert/>, href: "/redflags", color: "text-destructive" },
              { key: 'landing.link_legislation', icon: <Scale/>, href: "/legislation", color: "text-primary" },
              { key: 'landing.link_medications', icon: <Pill/>, href: "/medications", color: "text-teal-600" },
              { key: 'landing.link_topics', icon: <FileText/>, href: "/topics", color: "text-accent-foreground" }
            ].map((item) => (
              <Link 
                key={item.href} 
                href={item.href}
                className="bg-card p-6 rounded-2xl border border-border hover:border-primary hover:shadow-lg transition-all flex flex-col items-center text-center group"
              >
                <div className={`${item.color} mb-3 group-hover:scale-110 transition-transform`}>
                  {item.icon}
                </div>
                <span className="font-semibold text-foreground">{t(item.key)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-background">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <HeartPulse className="w-12 h-12 text-muted-foreground/30 mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-6">{t('landing.trust_title')}</h2>
          <p className="text-muted-foreground mb-8">
            {t('landing.trust_desc')}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <span className="px-4 py-2 bg-secondary rounded-lg text-sm font-medium text-secondary-foreground">{t('landing.trust_badge_hse')}</span>
            <span className="px-4 py-2 bg-secondary rounded-lg text-sm font-medium text-secondary-foreground">{t('landing.trust_badge_rcpi')}</span>
            <span className="px-4 py-2 bg-secondary rounded-lg text-sm font-medium text-secondary-foreground">{t('landing.trust_badge_statute')}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
