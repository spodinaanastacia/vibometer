import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { StudentProfile, StudentRating } from '../types/domain';

interface StudentState {
  profile: StudentProfile | null;
  registeredEventIds: string[];
  ratings: StudentRating[];
  activeEventId: string | null;
  theme: 'dark' | 'light';

  setActiveEventId: (eventId: string | null) => void;
  registerStudent: (email: string, newsletterConsent: boolean, eventId: string) => void;
  updateProfile: (data: Partial<Pick<StudentProfile, 'email' | 'firstName' | 'lastName' | 'middleName'>>) => void;
  submitRating: (eventId: string, standId: string, rating: number) => void;
  toggleTheme: () => void;
  logout: () => void;
}

const applyThemeClass = (theme: 'dark' | 'light') => {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.remove('dark', 'light');
    document.documentElement.classList.add(theme);
  }
};

export const useStudentStore = create<StudentState>()(
  persist(
    (set, get) => ({
      profile: null,
      registeredEventIds: [],
      ratings: [],
      activeEventId: null,
      theme: 'dark',

      setActiveEventId: (eventId) => set({ activeEventId: eventId }),

      registerStudent: (email, newsletterConsent, eventId) => {
        const existingProfile = get().profile;
        const profile: StudentProfile = existingProfile
          ? { ...existingProfile, email, newsletterConsent }
          : {
              id: crypto.randomUUID(),
              sessionCode: `${Math.floor(100 + Math.random() * 900)}-X-2026`,
              email,
              emailVerified: false,
              firstName: '',
              lastName: '',
              middleName: '',
              newsletterConsent,
            };

        const registered = new Set(get().registeredEventIds);
        registered.add(eventId);

        set({
          profile,
          registeredEventIds: Array.from(registered),
          activeEventId: eventId,
        });
      },

      updateProfile: (data) => {
        const current = get().profile;
        if (!current) return;
        set({
          profile: {
            ...current,
            ...data,
            email: current.emailVerified ? current.email : (data.email ?? current.email),
          },
        });
      },

      submitRating: (eventId, standId, rating) => {
        const existing = get().ratings.filter(
          (r) => !(r.eventId === eventId && r.standId === standId)
        );
        set({
          ratings: [
            ...existing,
            {
              eventId,
              standId,
              rating,
              createdAt: new Date().toISOString(),
            },
          ],
        });
      },

      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark';
        applyThemeClass(next);
        set({ theme: next });
      },

      logout: () =>
        set({
          profile: null,
          registeredEventIds: [],
          ratings: [],
          activeEventId: null,
        }),
    }),
    {
      name: 'vibometer-student-storage',
      onRehydrateStorage: () => (state) => {
        if (state?.theme) {
          applyThemeClass(state.theme);
        }
      },
    }
  )
);
