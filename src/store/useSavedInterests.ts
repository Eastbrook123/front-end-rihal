"use client";

import { create } from "zustand";
import { getSavedInterests, setSavedInterests } from "@/lib/db";

interface SavedInterestsState {
  ids: string[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  toggle: (id: string) => Promise<void>;
  add: (id: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  has: (id: string) => boolean;
}

export const useSavedInterests = create<SavedInterestsState>((set, get) => ({
  ids: [],
  hydrated: false,

  hydrate: async () => {
    const ids = await getSavedInterests();
    set({ ids, hydrated: true });
  },

  toggle: async (id: string) => {
    const { ids } = get();
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    await setSavedInterests(next);
    set({ ids: next });
  },

  add: async (id: string) => {
    const { ids } = get();
    if (ids.includes(id)) return;
    const next = [...ids, id];
    await setSavedInterests(next);
    set({ ids: next });
  },

  remove: async (id: string) => {
    const { ids } = get();
    const next = ids.filter((x) => x !== id);
    await setSavedInterests(next);
    set({ ids: next });
  },

  has: (id: string) => get().ids.includes(id),
}));
