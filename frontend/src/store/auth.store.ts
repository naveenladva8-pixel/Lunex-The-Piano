import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '../types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isPianoUnlocked: boolean;
  melodySetupComplete: boolean;

  setUser: (user: User) => void;
  setTokens: (access: string, refresh: string) => void;
  setAuthenticated: (val: boolean) => void;
  setPianoUnlocked: (val: boolean) => void;
  setMelodySetupComplete: (val: boolean) => void;
  updateUser: (updates: Partial<User>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isPianoUnlocked: false,
      melodySetupComplete: false,

      setUser: (user) => set({ user }),
      setTokens: (accessToken, refreshToken) => set({ accessToken, refreshToken }),
      setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
      setPianoUnlocked: (isPianoUnlocked) => set({ isPianoUnlocked }),
      setMelodySetupComplete: (melodySetupComplete) => set({ melodySetupComplete }),
      updateUser: (updates) =>
        set((state) => ({ user: state.user ? { ...state.user, ...updates } : null })),
      logout: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          isPianoUnlocked: false, // reset in-memory only; pair is separate
        }),
    }),
    {
      name: 'lunex-auth',
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
        // isPianoUnlocked intentionally NOT persisted — every app open requires piano unlock
        user: state.user,
        melodySetupComplete: state.melodySetupComplete,
      }),
    }
  )
);
