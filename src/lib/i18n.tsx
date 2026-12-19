'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { messages } from './messages';

export const languages = {
  en: 'English',
  'zh-CN': '简体中文',
  ja: '日本語',
} as const;

export type Locale = keyof typeof languages;
export type Translate = (source: string, ...values: (string | number | undefined)[]) => string;

export const defaultLocale: Locale = 'en';
// Preserve the language preference stored by earlier versions.
const preference = 'lego-3d-language';

function toLocale(value: unknown): Locale | undefined {
  return typeof value === 'string' && Object.hasOwn(languages, value) ? value as Locale : undefined;
}

function savedLanguage() {
  try { return toLocale(localStorage.getItem(preference)); }
  catch { return undefined; }
}

function remember(locale: Locale) {
  try { localStorage.setItem(preference, locale); }
  catch { /* URL and session state still work if storage is unavailable. */ }
}

function translator(locale: Locale): Translate {
  return (source, ...values) => {
    const message = locale === 'zh-CN' ? source : messages[source]?.[locale] ?? source;
    return message.replace(/\{(\d+)\}/g, (_, index) => String(values[Number(index)] ?? ''));
  };
}

export function localizedHref(href: string, locale: Locale) {
  const url = new URL(href, 'https://lbricks.local');
  url.searchParams.set('lang', locale);
  return url.pathname + url.search + url.hash;
}

const I18n = createContext<{ locale: Locale; setLocale: (locale: Locale) => void; t: Translate }>({
  locale: defaultLocale,
  setLocale: () => {},
  t: translator(defaultLocale),
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLanguage] = useState<Locale>(defaultLocale);
  useEffect(() => {
    function restore() {
      const requested = toLocale(new URL(location.href).searchParams.get('lang'));
      if (requested) remember(requested);
      setLanguage(requested ?? savedLanguage() ?? defaultLocale);
    }
    restore();
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  const value = useMemo(() => ({
    locale,
    t: translator(locale),
    setLocale(language: Locale) {
      const url = new URL(location.href);
      url.searchParams.set('lang', language);
      window.history.replaceState(null, '', url);
      remember(language);
      setLanguage(language);
    },
  }), [locale]);
  return <I18n.Provider value={value}>{children}</I18n.Provider>;
}

export function useLanguage() {
  return useContext(I18n);
}
