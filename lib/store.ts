"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Locale, ThemeMode } from "./types";

type User = {
  email: string;
  name: string;
  role: string;
};

type AppState = {
  user: User | null;
  locale: Locale;
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  setUser: (user: User | null) => void;
  setLocale: (locale: Locale) => void;
  setTheme: (theme: ThemeMode) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      locale: "ru",
      theme: "light",
      sidebarCollapsed: false,
      setUser: (user) => set({ user }),
      setLocale: (locale) => set({ locale }),
      setTheme: (theme) => set({ theme }),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
    }),
    { name: "energy-analytics-state" },
  ),
);
