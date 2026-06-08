import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import i18n from '@/i18n/config';

type AppMode = 'patient' | 'clinician';

interface AppState {
  mode: AppMode;
  language: string;
  urgentHelpOpen: boolean;
  setMode: (mode: AppMode) => void;
  setLanguage: (lang: string) => void;
  setUrgentHelpOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      mode: 'patient',
      language: i18n.language || 'en',
      urgentHelpOpen: false,
      setMode: (mode) => set({ mode }),
      setLanguage: (lang) => {
        i18n.changeLanguage(lang);
        set({ language: lang });
      },
      setUrgentHelpOpen: (open) => set({ urgentHelpOpen: open }),
    }),
    {
      name: 'abortion-hub-storage',
      partialize: (state) => ({ mode: state.mode, language: state.language }),
    }
  )
);
