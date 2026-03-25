import { useState } from "react";
import { useAppStore } from "@/store/app-store";
import { HelpCircle, ChevronDown, Search } from "lucide-react";
import clsx from "clsx";
import { motion, AnimatePresence } from "framer-motion";
import { useListFaqs } from "@workspace/api-client-react";

export default function Faqs() {
  const { mode, language } = useAppStore();
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const { data: allFaqs, isLoading } = useListFaqs({ mode, lang: language });

  const faqs = (allFaqs ?? []).filter(
    (f) =>
      !search ||
      f.question.toLowerCase().includes(search.toLowerCase()) ||
      f.answer.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <div className="inline-flex bg-primary/10 p-3.5 rounded-full text-primary mb-4">
          <HelpCircle className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold mb-3">Frequently Asked Questions</h1>
        <p className="text-muted-foreground">
          Showing answers for{" "}
          <span className="font-semibold">
            {mode === "patient" ? "patients" : "clinicians"}
          </span>
          . Switch mode in the header to see the other view.
        </p>
      </div>

      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search questions..."
          className="w-full pl-11 pr-4 py-3 rounded-xl border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 bg-card text-foreground transition-all text-sm"
        />
      </div>

      {isLoading && (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-card border border-border rounded-2xl h-16 animate-pulse"
            />
          ))}
        </div>
      )}

      {!isLoading && faqs.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          {search
            ? `No results for "${search}". Try a different search.`
            : "No FAQs available for this mode yet."}
        </div>
      )}

      <div className="space-y-3">
        {faqs.map((faq, i) => (
          <div
            key={faq.id ?? i}
            className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:border-primary/50 transition-colors"
          >
            <button
              onClick={() => setOpenIdx(openIdx === i ? null : i)}
              className="w-full px-5 py-4 text-left flex justify-between items-center bg-transparent"
            >
              <span className="font-semibold text-foreground pr-4 text-sm leading-snug">
                {faq.question}
              </span>
              <ChevronDown
                className={clsx(
                  "w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-300",
                  openIdx === i && "rotate-180 text-primary"
                )}
              />
            </button>
            <AnimatePresence>
              {openIdx === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed border-t border-border pt-3">
                    {faq.answer}
                    {faq.category && (
                      <div className="mt-3">
                        <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-md">
                          {faq.category}
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {faqs.length > 0 && (
        <p className="text-center text-xs text-muted-foreground mt-8">
          Showing {faqs.length} question{faqs.length !== 1 ? "s" : ""} · Sources: HSE, RCPI Clinical
          Guidelines, Health (Regulation of Termination of Pregnancy) Act 2018
        </p>
      )}
    </div>
  );
}
