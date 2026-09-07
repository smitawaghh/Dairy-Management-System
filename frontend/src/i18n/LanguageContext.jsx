import { useCallback, useEffect, useMemo, useState } from 'react';
import { LanguageContext } from './LanguageContextObject';
import en from './locales/en';
import hi from './locales/hi';
import mr from './locales/mr';
import gu from './locales/gu';
import bn from './locales/bn';
import ta from './locales/ta';
import te from './locales/te';
import kn from './locales/kn';
import pa from './locales/pa';
import { DEFAULT_LANGUAGE } from './languages';

/* Small hand-rolled i18n — no react-i18next dependency needed for a static
   UI-string dictionary this size. `t(key, vars)` looks up `key` in the
   active locale, falls back to English for anything untranslated, and
   interpolates `{placeholder}` tokens against `vars`. */

const DICTIONARIES = { en, hi, mr, gu, bn, ta, te, kn, pa };
const STORAGE_KEY = 'ks.language';

function readStoredLanguage() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored && DICTIONARIES[stored] ? stored : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

function interpolate(template, vars) {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, key) => (key in vars ? String(vars[key]) : match));
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(readStoredLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((code) => {
    if (!DICTIONARIES[code]) return;
    setLanguageState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* storage unavailable — choice stays session-only */
    }
  }, []);

  const t = useCallback(
    (key, vars) => {
      const dict = DICTIONARIES[language] || DICTIONARIES[DEFAULT_LANGUAGE];
      const template = dict[key] ?? DICTIONARIES[DEFAULT_LANGUAGE][key] ?? key;
      return interpolate(template, vars);
    },
    [language],
  );

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
