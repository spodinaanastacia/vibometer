import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { OrganizerSession } from '../types/organizer';

interface OrganizerState {
  session: OrganizerSession | null;
  selectedEventId: string | null;
  theme: 'dark' | 'light';

  setSession: (session: OrganizerSession) => void;
  setSelectedEventId: (eventId: string | null) => void;
  updateCompanyName: (companyName: string) => void;
  toggleTheme: () => void;
  logout: () => void;
}

const applyThemeClass = (theme: 'dark' | 'light') => {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.remove('dark', 'light');
    document.documentElement.classList.add(theme);
  }
};

export const useOrganizerStore = create<OrganizerState>()(
  persist(
    (set, get) => ({
      session: null,
      selectedEventId: null,
      theme: 'dark',

      setSession: (session) => set({ session }),
      setSelectedEventId: (eventId) => set({ selectedEventId: eventId }),
      updateCompanyName: (companyName) => {
        const current = get().session;
        if (!current) return;
        set({ session: { ...current, companyName } });
      },

      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark';
        applyThemeClass(next);
        set({ theme: next });
      },

      logout: () => set({ session: null, selectedEventId: null }),
    }),
    {
      name: 'vibometer-organizer-storage',
      onRehydrateStorage: () => (state) => {
        if (state?.theme) {
          applyThemeClass(state.theme);
        }
      },
    }
  )
);
