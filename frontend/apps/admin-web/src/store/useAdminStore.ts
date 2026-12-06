import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AdminState {
  adminLogin: string | null;
  theme: 'dark' | 'light';

  login: (loginName: string) => void;
  logout: () => void;
  toggleTheme: () => void;
}

const applyThemeClass = (theme: 'dark' | 'light') => {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.remove('dark', 'light');
    document.documentElement.classList.add(theme);
  }
};

export const useAdminStore = create<AdminState>()(
  persist(
    (set, get) => ({
      adminLogin: null,
      theme: 'dark',

      login: (loginName) => set({ adminLogin: loginName }),
      logout: () => set({ adminLogin: null }),

      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark';
        applyThemeClass(next);
        set({ theme: next });
      },
    }),
    {
      name: 'vibometer-admin-storage',
      onRehydrateStorage: () => (state) => {
        if (state?.theme) {
          applyThemeClass(state.theme);
        }
      },
    }
  )
);
