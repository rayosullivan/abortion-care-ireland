import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { useAppStore } from "@/store/app-store";
import { UrgentHelpModal } from "./UrgentHelpModal";
import { 
  HeartPulse, 
  MessageCircle, 
  BookOpen, 
  ShieldAlert, 
  Scale, 
  Pill, 
  HelpCircle,
  Menu,
  X,
  Stethoscope,
  User,
  BookOpenCheck,
  ClipboardList,
  FileText
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇮🇪' },
  { code: 'ga', label: 'Gaeilge', flag: '☘️' },
  { code: 'pl', label: 'Polski', flag: '🇵🇱' },
  { code: 'ro', label: 'Română', flag: '🇷🇴' },
  { code: 'pt', label: 'Português', flag: '🇧🇷' },
  { code: 'uk', label: 'Українська', flag: '🇺🇦' },
];

export function Layout({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [location] = useLocation();
  const { mode, setMode, language, setLanguage, setUrgentHelpOpen, readingLevel, setReadingLevel } = useAppStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const navLinks = [
    { href: '/', label: t('nav.home'), icon: <BookOpen className="w-4 h-4" /> },
    { href: '/chat', label: t('nav.chat'), icon: <MessageCircle className="w-4 h-4" /> },
    { href: '/topics', label: t('nav.topics'), icon: <BookOpen className="w-4 h-4" /> },
    { href: '/redflags', label: t('nav.redflags'), icon: <ShieldAlert className="w-4 h-4" /> },
    { href: '/legislation', label: t('nav.legislation'), icon: <Scale className="w-4 h-4" /> },
    { href: '/medications', label: t('nav.medications'), icon: <Pill className="w-4 h-4" /> },
    { href: '/faqs', label: t('nav.faqs'), icon: <HelpCircle className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary/20">
      <div className="bg-destructive/10 border-b border-destructive/20 text-destructive px-4 py-2 text-sm font-medium flex justify-center items-center gap-2">
        <ShieldAlert className="w-4 h-4" />
        <span>{t('banner.message')}</span>
        <button 
          onClick={() => setUrgentHelpOpen(true)}
          className="underline font-bold hover:text-destructive/80 transition-colors"
        >
          {t('urgent.help')}
        </button>
      </div>

      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="bg-primary/10 p-2 rounded-xl text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                <HeartPulse className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-lg leading-none text-foreground">{t('brand.name')}</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-700 border border-amber-300 px-1.5 py-0.5 rounded-md">Prototype</span>
                </div>
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">{t('brand.tagline')}</span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link 
                  key={link.href} 
                  href={link.href}
                  className={clsx(
                    "px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2",
                    location === link.href 
                      ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  {link.icon}
                  {link.label}
                </Link>
              ))}
              {mode === 'clinician' && (
                <>
                  <Link
                    href="/assessment"
                    className={clsx(
                      "px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 border",
                      location === '/assessment'
                        ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 border-primary"
                        : "text-primary border-primary/30 hover:bg-primary/10 hover:border-primary/60"
                    )}
                  >
                    <ClipboardList className="w-4 h-4" />
                    {t('nav.assessment')}
                  </Link>
                  <Link
                    href="/notification"
                    className={clsx(
                      "px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 border",
                      location === '/notification'
                        ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 border-primary"
                        : "text-primary border-primary/30 hover:bg-primary/10 hover:border-primary/60"
                    )}
                  >
                    <FileText className="w-4 h-4" />
                    {t('nav.notification')}
                  </Link>
                </>
              )}
            </nav>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex bg-secondary p-1 rounded-xl">
                <button
                  onClick={() => setMode('patient')}
                  className={clsx(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all",
                    mode === 'patient' ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <User className="w-3.5 h-3.5" />
                  {t('mode.patient')}
                </button>
                <button
                  onClick={() => setMode('clinician')}
                  className={clsx(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all",
                    mode === 'clinician' ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Stethoscope className="w-3.5 h-3.5" />
                  {t('mode.clinician')}
                </button>
              </div>

              <div className="hidden sm:flex bg-secondary p-1 rounded-xl" title={t('reading_level.toggle_hint', 'Reading level')}>
                <button
                  onClick={() => setReadingLevel('plain')}
                  className={clsx(
                    "px-2 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all",
                    readingLevel === 'plain' ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  )}
                  aria-label={t('reading_level.plain', 'Plain language')}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  {t('reading_level.plain_short', 'Plain')}
                </button>
                <button
                  onClick={() => setReadingLevel('clinical')}
                  className={clsx(
                    "px-2 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all",
                    readingLevel === 'clinical' ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"
                  )}
                  aria-label={t('reading_level.clinical', 'Clinical language')}
                >
                  <BookOpenCheck className="w-3.5 h-3.5" />
                  {t('reading_level.clinical_short', 'Clinical')}
                </button>
              </div>

              <div className="relative">
                <button 
                  onClick={() => setLangMenuOpen(!langMenuOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors text-sm font-medium"
                  aria-label={t('aria.select_language')}
                >
                  {LANGUAGES.find(l => l.code === language)?.flag}
                  <span className="hidden sm:inline">{LANGUAGES.find(l => l.code === language)?.label}</span>
                </button>
                
                <AnimatePresence>
                  {langMenuOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-2 w-48 bg-background border border-border shadow-xl rounded-xl overflow-hidden py-1 z-50"
                    >
                      {LANGUAGES.map(l => (
                        <button
                          key={l.code}
                          onClick={() => { setLanguage(l.code); setLangMenuOpen(false); }}
                          className={clsx(
                            "w-full text-left px-4 py-2 text-sm flex items-center gap-3 transition-colors",
                            language === l.code ? "bg-primary/10 text-primary font-semibold" : "hover:bg-secondary text-foreground"
                          )}
                        >
                          <span className="text-lg">{l.flag}</span>
                          {l.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-xl bg-secondary text-foreground"
                aria-label={t('aria.toggle_menu')}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-border bg-background overflow-hidden"
            >
              <div className="p-4 space-y-2">
                <div className="flex bg-secondary p-1 rounded-xl mb-4">
                  <button
                    onClick={() => setMode('patient')}
                    className={clsx(
                      "flex-1 py-2 rounded-lg text-sm font-semibold flex justify-center items-center gap-2",
                      mode === 'patient' ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"
                    )}
                  >
                    <User className="w-4 h-4" /> {t('mode.patient')}
                  </button>
                  <button
                    onClick={() => setMode('clinician')}
                    className={clsx(
                      "flex-1 py-2 rounded-lg text-sm font-semibold flex justify-center items-center gap-2",
                      mode === 'clinician' ? "bg-background shadow-sm text-primary" : "text-muted-foreground"
                    )}
                  >
                    <Stethoscope className="w-4 h-4" /> {t('mode.clinician')}
                  </button>
                </div>
                {navLinks.map((link) => (
                  <Link 
                    key={link.href} 
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={clsx(
                      "block px-4 py-3 rounded-xl text-base font-medium flex items-center gap-3 transition-colors",
                      location === link.href ? "bg-primary/10 text-primary" : "text-foreground hover:bg-secondary"
                    )}
                  >
                    {link.icon}
                    {link.label}
                  </Link>
                ))}
                {mode === 'clinician' && (
                  <>
                    <Link
                      href="/assessment"
                      onClick={() => setMobileMenuOpen(false)}
                      className={clsx(
                        "block px-4 py-3 rounded-xl text-base font-medium flex items-center gap-3 transition-colors border",
                        location === '/assessment'
                          ? "bg-primary/10 text-primary border-primary/30"
                          : "text-primary border-primary/20 hover:bg-primary/10"
                      )}
                    >
                      <ClipboardList className="w-4 h-4" />
                      {t('nav.assessment')}
                    </Link>
                    <Link
                      href="/notification"
                      onClick={() => setMobileMenuOpen(false)}
                      className={clsx(
                        "block px-4 py-3 rounded-xl text-base font-medium flex items-center gap-3 transition-colors border",
                        location === '/notification'
                          ? "bg-primary/10 text-primary border-primary/30"
                          : "text-primary border-primary/20 hover:bg-primary/10"
                      )}
                    >
                      <FileText className="w-4 h-4" />
                      {t('nav.notification')}
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1 w-full relative">
        {children}
      </main>

      <footer className="bg-muted py-12 border-t border-border mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-muted-foreground">
          <HeartPulse className="w-8 h-8 mx-auto mb-4 text-muted-foreground/50" />
          <p className="mb-4 font-medium text-foreground">{t('brand.full_name')}</p>
          <p className="text-sm max-w-2xl mx-auto">
            {t('footer.disclaimer')}
          </p>
          <div className="mt-8 pt-8 border-t border-border/50 text-sm flex justify-center gap-6">
            <Link href="/admin" className="hover:text-foreground transition-colors">{t('footer.admin')}</Link>
            <span>&copy; {new Date().getFullYear()} {t('footer.copyright')}</span>
          </div>
        </div>
      </footer>

      <button
        onClick={() => setUrgentHelpOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-destructive text-destructive-foreground shadow-2xl shadow-destructive/40 px-6 py-4 rounded-full font-bold flex items-center gap-3 hover:-translate-y-1 hover:shadow-destructive/60 transition-all duration-300"
        aria-label={t('urgent.help')}
      >
        <ShieldAlert className="w-6 h-6 animate-pulse" />
        <span className="hidden sm:inline">{t('urgent.help')}</span>
      </button>

      <UrgentHelpModal />
    </div>
  );
}
