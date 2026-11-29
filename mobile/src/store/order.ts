// The customer's order list. It is saved on the device and shown at the counter: there is no payment.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { BY_ID } from '@/data/menu';

export type Line = { key: string; id: string; extras: string[]; qty: number; t: number };

const keyOf = (id: string, extras: string[]) => (extras.length ? `${id}|${[...extras].sort().join(',')}` : id);

export const linePrice = (l: Line) => (BY_ID[l.id]?.price ?? 0) + l.extras.reduce((s, x) => s + (BY_ID[x]?.price ?? 0), 0);

/**
 * Saved orders can outlive menu changes. Drop anything no longer on the menu (or no longer priced)
 * and merge lines that end up identical, so stale data never breaks the app.
 */
export function sanitize(raw: unknown): Line[] {
  if (!Array.isArray(raw)) return [];
  const out: Line[] = [];
  for (const l of raw as Partial<Line>[]) {
    const item = l && typeof l.id === 'string' ? BY_ID[l.id] : undefined;
    const qty = Math.floor(Number(l?.qty));
    if (!item || item.price == null || !(qty >= 1)) continue;
    const extras = item.extras && Array.isArray(l.extras)
      ? l.extras.filter(x => BY_ID[x]?.cat === 'sides' && BY_ID[x].price != null)
      : [];
    const key = keyOf(item.id, extras);
    const same = out.find(o => o.key === key);
    if (same) same.qty += qty;
    else out.push({ key, id: item.id, extras, qty, t: Number(l.t) || Date.now() });
  }
  return out;
}

type OrderState = {
  lines: Line[];
  add: (id: string, extras?: string[], qty?: number) => void;
  /** +1 / −1 on an item from the menu. −1 removes from the plain line first, then the newest. */
  changeItem: (id: string, delta: 1 | -1) => void;
  changeLine: (key: string, delta: 1 | -1) => void;
  clear: () => void;
};

export const useOrder = create<OrderState>()(
  persist(
    (set, get) => ({
      lines: [],
      add: (id, extras = [], qty = 1) => {
        const key = keyOf(id, extras);
        const lines = get().lines.map(l => (l.key === key ? { ...l, qty: l.qty + qty } : l));
        if (!lines.some(l => l.key === key)) lines.push({ key, id, extras: [...extras], qty, t: Date.now() });
        set({ lines });
      },
      changeItem: (id, delta) => {
        if (delta > 0) return get().add(id);
        const mine = get().lines.filter(l => l.id === id).sort((a, b) => b.t - a.t);
        const target = mine.find(l => !l.extras.length) ?? mine[0];
        if (target) get().changeLine(target.key, -1);
      },
      changeLine: (key, delta) =>
        set({ lines: get().lines.map(l => (l.key === key ? { ...l, qty: l.qty + delta } : l)).filter(l => l.qty > 0) }),
      clear: () => set({ lines: [] }),
    }),
    {
      name: 'f52-order',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: s => ({ lines: s.lines }),
      merge: (persisted, current) => ({ ...current, lines: sanitize((persisted as { lines?: unknown })?.lines) }),
    },
  ),
);

export const selectCount = (s: OrderState) => s.lines.reduce((n, l) => n + l.qty, 0);
export const selectTotal = (s: OrderState) => s.lines.reduce((n, l) => n + linePrice(l) * l.qty, 0);
export const selectQtyOf = (id: string) => (s: OrderState) => s.lines.reduce((n, l) => n + (l.id === id ? l.qty : 0), 0);
