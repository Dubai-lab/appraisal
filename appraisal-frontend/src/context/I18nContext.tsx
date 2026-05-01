/**
 * I18nContext
 * Global internationalization context for the application
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import enTranslations from '../locales/en.json';
import rwTranslations from '../locales/rw.json';
import frTranslations from '../locales/fr.json';
import swTranslations from '../locales/sw.json';

type LanguageCode = 'en' | 'rw' | 'fr' | 'sw';

const translations: Record<LanguageCode, typeof enTranslations> = {
  en: enTranslations,
  rw: rwTranslations,
  fr: frTranslations,
  sw: swTranslations,
};

interface I18nContextType {
  language: LanguageCode;
  changeLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export const useI18n = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};

interface I18nProviderProps {
  children: React.ReactNode;
}

export const I18nProvider: React.FC<I18nProviderProps> = ({ children }) => {
  const [language, setLanguage] = useState<LanguageCode>('en');

  // Load language preference from localStorage on mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem('userLanguage') as LanguageCode | null;
    if (savedLanguage && translations[savedLanguage]) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLanguage(savedLanguage);
    }
  }, []);

  // Change language and persist to localStorage
  const changeLanguage = (lang: LanguageCode) => {
    if (translations[lang]) {
      setLanguage(lang);
      localStorage.setItem('userLanguage', lang);
    }
  };

  // Get translation text by key (e.g., "profile.title" or "settings.language")
  const t = (key: string): string => {
    const keys = key.split('.');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let value: any = translations[language];

    for (const k of keys) {
      if (value && typeof value === 'object') {
        value = value[k];
      } else {
        // Fallback to English if translation not found
        value = translations.en;
        for (const fallbackK of keys) {
          if (value && typeof value === 'object') {
            value = value[fallbackK];
          } else {
            return key; // Return key itself if not found
          }
        }
        return value as string;
      }
    }

    return value as string;
  };

  const value: I18nContextType = {
    language,
    changeLanguage,
    t,
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};