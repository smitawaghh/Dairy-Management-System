import { useContext } from 'react';
import { LanguageContext } from '../i18n/LanguageContextObject';

/* Replaces: src/hooks/useTranslation.js */

export default function useTranslation() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useTranslation must be used within a LanguageProvider');
  return ctx;
}
