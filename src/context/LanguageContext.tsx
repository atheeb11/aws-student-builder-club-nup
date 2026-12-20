"use client";

import React, {
  createContext,
  useCallback,
  useEffect,
  useContext,
  useSyncExternalStore,
} from "react";
import { readPreference, savePreference } from "@/lib/preferences";
import { Language } from "@/types/club";
import { translations } from "@/data/translations";

const LANG_STORAGE_KEY = "aws_sbc_lang";
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === LANG_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): Language {
  const saved = readPreference(LANG_STORAGE_KEY);
  return saved === "id" ? "id" : "en";
}

function getServerSnapshot(): Language {
  return "en";
}

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (typeof translations)[Language];
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  useEffect(() => { document.documentElement.lang = language; }, [language]);

  const setLanguage = useCallback((lang: Language) => {
    savePreference(LANG_STORAGE_KEY, lang);
    listeners.forEach((l) => l());
  }, []);

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t: translations[language],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
