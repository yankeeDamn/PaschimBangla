"use client";

import { useCallback, useEffect, useState } from "react";

export type WorkspaceLanguage = "en" | "bn";
const STORAGE_KEY = "banglatrack-language";
const EVENT_NAME = "banglatrack:language";

function readPreference(): WorkspaceLanguage {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "bn" ? "bn" : "en";
  } catch {
    return "en";
  }
}

export function useLanguagePreference() {
  const [language, setLanguage] = useState<WorkspaceLanguage>("en");

  useEffect(() => {
    const sync = (event?: Event) => {
      const detail = (event as CustomEvent<WorkspaceLanguage> | undefined)?.detail;
      const next = detail === "bn" || detail === "en" ? detail : readPreference();
      setLanguage(next);
      document.documentElement.lang = next;
    };
    sync();
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const changeLanguage = useCallback((next: WorkspaceLanguage) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The current page still switches if browser storage is unavailable.
    }
    document.documentElement.lang = next;
    setLanguage(next);
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
  }, []);

  return { language, changeLanguage };
}

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { language, changeLanguage } = useLanguagePreference();
  return (
    <div className="bt-language-toggle" role="group" aria-label="Display language / প্রদর্শনের ভাষা">
      <button type="button" onClick={() => changeLanguage("en")} aria-pressed={language === "en"}>{compact ? "EN" : "English"}</button>
      <button type="button" onClick={() => changeLanguage("bn")} aria-pressed={language === "bn"}>{compact ? "বাং" : "বাংলা"}</button>
    </div>
  );
}

export function BilingualText({ en, bn }: { en: string; bn: string }) {
  const { language } = useLanguagePreference();
  return <>{language === "bn" ? bn : en}</>;
}
