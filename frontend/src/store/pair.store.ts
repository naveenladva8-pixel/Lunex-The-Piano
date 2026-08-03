import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Pair } from '../types';

interface PairState {
  pair: Pair | null;
  pairCode: string | null;
  daysTogther: number;

  setPair: (pair: Pair | null) => void;
  setPairCode: (code: string | null) => void;
  clearPair: () => void;
}

export const usePairStore = create<PairState>()(
  persist(
    (set) => ({
      pair: null,
      pairCode: null,
      daysTogther: 0,

      setPair: (pair) => {
        let days = 0;
        if (pair?.togetherSince) {
          const since = new Date(pair.togetherSince);
          days = Math.floor((Date.now() - since.getTime()) / (1000 * 60 * 60 * 24));
        }
        set({ pair, daysTogther: days });
      },
      setPairCode: (pairCode) => set({ pairCode }),
      // Only called by the breakup button — never on logout
      clearPair: () => set({ pair: null, pairCode: null, daysTogther: 0 }),
    }),
    {
      name: 'lunex-pair',
      partialize: (state) => ({ pair: state.pair }),
    }
  )
);
