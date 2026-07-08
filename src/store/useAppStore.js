import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAppStore = create(
  persist(
    (set) => ({
      user: null,
      sidebarCollapsed: false,
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
    }),
    { name: 'app-store', partialize: (s) => ({ user: s.user }) }
  )
);

export default useAppStore;
