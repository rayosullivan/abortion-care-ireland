import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export function triggerExit(): void {
  try {
    localStorage.clear();
    sessionStorage.clear();
    const cookies = document.cookie.split(";");
    for (const cookie of cookies) {
      const eqPos = cookie.indexOf("=");
      const name = eqPos > -1 ? cookie.substring(0, eqPos).trim() : cookie.trim();
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
    }
  } catch {
  }
  const base = import.meta.env.BASE_URL;
  window.location.replace(base + "lookbook");
}

export function QuickExit() {
  const escapeCountRef = useRef(0);
  const escapeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        escapeCountRef.current += 1;
        if (escapeTimerRef.current) clearTimeout(escapeTimerRef.current);

        if (escapeCountRef.current >= 3) {
          escapeCountRef.current = 0;
          triggerExit();
        } else {
          escapeTimerRef.current = setTimeout(() => {
            escapeCountRef.current = 0;
          }, 1500);
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (escapeTimerRef.current) clearTimeout(escapeTimerRef.current);
    };
  }, []);

  return (
    <button
      onClick={triggerExit}
      aria-label="Quickly leave this site"
      title="Quickly leave this website (or press Escape 3 times)"
      className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-xs font-bold rounded-lg transition-all duration-150 shadow-sm shadow-rose-400/40 shrink-0 select-none"
    >
      <X className="w-3.5 h-3.5" />
      Exit Site
    </button>
  );
}
