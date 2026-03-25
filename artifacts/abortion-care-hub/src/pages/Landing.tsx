import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { useAppStore } from "@/store/app-store";
import { ArrowRight, User, Stethoscope, ShieldAlert, HeartPulse, FileText, Search, Scale, Pill } from "lucide-react";
import { motion } from "framer-motion";

export default function Landing() {
  const { t } = useTranslation();
  const { setMode } = useAppStore();

  return (
    <div className="w-full">
      {/* Hero Section */}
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
              Safe, confidential, and educational
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight text-foreground mb-6">
              Clear information on <br className="hidden md:block"/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">
                abortion care in Ireland.
              </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-12">
              An educational platform grounded in official HSE and RCPI guidelines. 
              Find answers about the law, procedures, medications, and when to seek urgent help.
            </p>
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
                <h3 className="text-2xl font-bold text-foreground mb-3">I am a patient</h3>
                <p className="text-muted-foreground mb-6">
                  Get clear, step-by-step information about your options, the 3-day wait, and what to expect during and after an abortion.
                </p>
                <div className="flex items-center gap-2 text-primary font-bold group-hover:gap-4 transition-all">
                  Talk to assistant <ArrowRight className="w-5 h-5" />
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
                <h3 className="text-2xl font-bold text-foreground mb-3">I am a clinician</h3>
                <p className="text-muted-foreground mb-6">
                  Quick reference for legislation, certification pathways, complication management, and medication guidelines.
                </p>
                <div className="flex items-center gap-2 text-primary font-bold group-hover:gap-4 transition-all">
                  Access references <ArrowRight className="w-5 h-5" />
                </div>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Search / Quick Links */}
      <section className="py-16 bg-secondary/30 border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-10">
            <h2 className="text-2xl font-bold mb-4">Explore educational topics</h2>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Search for 'bleeding', 'cost', 'waiting period'..." 
                className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 bg-card text-foreground transition-all shadow-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { title: "Red Flag Checker", icon: <ShieldAlert/>, href: "/redflags", color: "text-destructive" },
              { title: "Legislation", icon: <Scale/>, href: "/legislation", color: "text-primary" },
              { title: "Medications", icon: <Pill/>, href: "/medications", color: "text-teal-600" },
              { title: "All Topics", icon: <FileText/>, href: "/topics", color: "text-accent-foreground" }
            ].map((item, i) => (
              <Link 
                key={i} 
                href={item.href}
                className="bg-card p-6 rounded-2xl border border-border hover:border-primary hover:shadow-lg transition-all flex flex-col items-center text-center group"
              >
                <div className={`${item.color} mb-3 group-hover:scale-110 transition-transform`}>
                  {item.icon}
                </div>
                <span className="font-semibold text-foreground">{item.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 bg-background">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <HeartPulse className="w-12 h-12 text-muted-foreground/30 mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-6">Information sourced from official Irish guidance</h2>
          <p className="text-muted-foreground mb-8">
            Our knowledge base is strictly limited to verified, published documents including the Health (Regulation of Termination of Pregnancy) Act 2018, HSE My Options publications, and the RCPI National Clinical Guidelines.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <span className="px-4 py-2 bg-secondary rounded-lg text-sm font-medium text-secondary-foreground">HSE My Options</span>
            <span className="px-4 py-2 bg-secondary rounded-lg text-sm font-medium text-secondary-foreground">RCPI Clinical Guidelines</span>
            <span className="px-4 py-2 bg-secondary rounded-lg text-sm font-medium text-secondary-foreground">Irish Statute Book</span>
          </div>
        </div>
      </section>
    </div>
  );
}
