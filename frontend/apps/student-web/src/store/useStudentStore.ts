import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { StudentProfile, StudentRating } from '../types/domain';

interface StudentState {
  profile: StudentProfile | null;
  eventRegistrations: Record<string, string>;
  ratings: StudentRating[];
  activeEventId: string | null;
  theme: 'dark' | 'light';

  setActiveEventId: (eventId: string | null) => void;
  setBackendAuth: (params: {
    studentId: string;
    eventStudentId: string;
    email: string;
    newsletterConsent: boolean;
    eventId: string;
  }) => void;
  setDirectProfile: (data: {
    id: string;
    email: string;
    emailVerified: boolean;
    firstName?: string;
    lastName?: string;
    middleName?: string;
    newsletterConsent: boolean;
  }) => void;
  updateProfile: (data: Partial<Pick<StudentProfile, 'email' | 'firstName' | 'lastName' | 'middleName'>>) => void;
  submitRating: (eventId: string, standId: string, rating: number) => void;
  syncRatingsFromBackend: (eventId: string, items: { standId: string; rating: number }[]) => void;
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
      eventRegistrations: {},
      ratings: [],
      activeEventId: null,
      theme: 'dark',

      setActiveEventId: (eventId) => set({ activeEventId: eventId }),

      setBackendAuth: ({ studentId, eventStudentId, email, newsletterConsent, eventId }) => {
        const existingProfile = get().profile;
        const shortCode = `${studentId.slice(0, 4).toUpperCase()}-2026`;

        const profile: StudentProfile = existingProfile
          ? { ...existingProfile, id: studentId, email, newsletterConsent }
          : {
              id: studentId,
              sessionCode: shortCode,
              email,
              emailVerified: false,
              firstName: '',
              lastName: '',
              middleName: '',
              newsletterConsent,
            };

        set({
          profile,
          eventRegistrations: {
            ...get().eventRegistrations,
            [eventId]: eventStudentId,
          },
          activeEventId: eventId,
        });
      },

      setDirectProfile: (data) => {
        const shortCode = `${data.id.slice(0, 4).toUpperCase()}-2026`;
        set({
          profile: {
            id: data.id,
            sessionCode: shortCode,
            email: data.email,
            emailVerified: data.emailVerified,
            firstName: data.firstName ?? '',
            lastName: data.lastName ?? '',
            middleName: data.middleName ?? '',
            newsletterConsent: data.newsletterConsent,
          },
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

      syncRatingsFromBackend: (eventId, items) => {
        const otherEventsRatings = get().ratings.filter((r) => r.eventId !== eventId);
        const synced = items.map((item) => ({
          eventId,
          standId: item.standId,
          rating: item.rating,
          createdAt: new Date().toISOString(),
        }));
        set({ ratings: [...otherEventsRatings, ...synced] });
      },

      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark';
        applyThemeClass(next);
        set({ theme: next });
      },

      logout: () =>
        set({
          profile: null,
          eventRegistrations: {},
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
