import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { useAppStore } from "@/store/app-store";
import { UrgentHelpModal } from "./UrgentHelpModal";
import { QuickExit } from "./QuickExit";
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
  FileText,
  ShieldCheck,
  EyeOff,
  Keyboard,
  Trash2,
  Monitor,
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
  const [safetyTipsOpen, setSafetyTipsOpen] = useState(false);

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

              <QuickExit />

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
          <div className="mt-8 pt-8 border-t border-border/50 text-sm flex justify-center flex-wrap gap-6">
            <Link href="/admin" className="hover:text-foreground transition-colors">{t('footer.admin')}</Link>
            <button
              onClick={() => setSafetyTipsOpen(true)}
              className="hover:text-foreground transition-colors flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Stay Safe Online
            </button>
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

      <AnimatePresence>
        {safetyTipsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setSafetyTipsOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-background rounded-2xl shadow-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="bg-green-100 p-2 rounded-xl text-green-700">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-bold text-foreground">Stay Safe Online</h2>
                    <p className="text-xs text-muted-foreground">Protecting your privacy while browsing</p>
                  </div>
                </div>
                <button onClick={() => setSafetyTipsOpen(false)} className="p-2 rounded-xl hover:bg-secondary transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex gap-3">
                  <X className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-rose-800 text-sm mb-1">Quick Exit Button</h3>
                    <p className="text-sm text-rose-700">The red <strong>Exit Site</strong> button in the top right of every page will instantly take you to a fashion website and clear your session data. Click it any time you need to leave quickly.</p>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex gap-3">
                  <Keyboard className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-blue-800 text-sm mb-1">Keyboard Shortcut</h3>
                    <p className="text-sm text-blue-700">Press the <strong>Escape key 3 times quickly</strong> to exit immediately — useful when clicking a button might draw attention.</p>
                  </div>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 flex gap-3">
                  <EyeOff className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-purple-800 text-sm mb-1">Use Private / Incognito Mode</h3>
                    <p className="text-sm text-purple-700 mb-2">Private browsing does not save your history, cookies, or form data when you close the window.</p>
                    <div className="space-y-1 text-xs text-purple-700">
                      <p><strong>Chrome / Edge:</strong> Press <kbd className="bg-white border border-purple-200 rounded px-1">Ctrl</kbd> + <kbd className="bg-white border border-purple-200 rounded px-1">Shift</kbd> + <kbd className="bg-white border border-purple-200 rounded px-1">N</kbd> (Windows) or <kbd className="bg-white border border-purple-200 rounded px-1">⌘</kbd> + <kbd className="bg-white border border-purple-200 rounded px-1">Shift</kbd> + <kbd className="bg-white border border-purple-200 rounded px-1">N</kbd> (Mac)</p>
                      <p><strong>Firefox:</strong> Press <kbd className="bg-white border border-purple-200 rounded px-1">Ctrl</kbd> + <kbd className="bg-white border border-purple-200 rounded px-1">Shift</kbd> + <kbd className="bg-white border border-purple-200 rounded px-1">P</kbd></p>
                      <p><strong>Safari:</strong> Press <kbd className="bg-white border border-purple-200 rounded px-1">⌘</kbd> + <kbd className="bg-white border border-purple-200 rounded px-1">Shift</kbd> + <kbd className="bg-white border border-purple-200 rounded px-1">N</kbd></p>
                      <p><strong>Mobile:</strong> Open your browser menu and look for "Private" or "Incognito" tab option.</p>
                    </div>
                  </div>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
                  <Trash2 className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-amber-800 text-sm mb-1">Clear Your Browser History</h3>
                    <p className="text-sm text-amber-700 mb-2">You can delete browsing history manually if you did not use private mode.</p>
                    <div className="space-y-1 text-xs text-amber-700">
                      <p><strong>Chrome / Edge:</strong> <kbd className="bg-white border border-amber-200 rounded px-1">Ctrl</kbd> + <kbd className="bg-white border border-amber-200 rounded px-1">H</kbd> → "Clear browsing data"</p>
                      <p><strong>Firefox:</strong> <kbd className="bg-white border border-amber-200 rounded px-1">Ctrl</kbd> + <kbd className="bg-white border border-amber-200 rounded px-1">H</kbd> → Right-click → "Forget about this site"</p>
                      <p><strong>Safari:</strong> History menu → "Clear History"</p>
                      <p><strong>iPhone:</strong> Settings → Safari → "Clear History and Website Data"</p>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex gap-3">
                  <Monitor className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-green-800 text-sm mb-1">Use a Safe Device</h3>
                    <p className="text-sm text-green-700">If possible, use a device that is not monitored or shared — a friend's phone, a public library computer, or your own private device. Avoid using a partner's or family member's device that may have tracking apps installed.</p>
                  </div>
                </div>

                <p className="text-xs text-center text-muted-foreground">
                  The Quick Exit button clears your session data from this site. It cannot clear your network-level browsing history (e.g. router logs). For complete privacy, use incognito mode and a trusted device.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
