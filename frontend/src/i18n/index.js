import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import hi from './hi.json';
import mr from './mr.json';
import pa from './pa.json';

export const LANG_STORAGE_KEY = 'smartfarm_lang';

export const SUPPORTED_LANGUAGES = [
  { code: 'en', nativeLabel: 'English' },
  { code: 'hi', nativeLabel: 'हिंदी' },
  { code: 'mr', nativeLabel: 'मराठी' },
  { code: 'pa', nativeLabel: 'ਪੰਜਾਬੀ' },
];

const SUPPORTED_CODES = new Set(SUPPORTED_LANGUAGES.map((l) => l.code));

const savedLang = typeof window !== 'undefined'
  ? localStorage.getItem(LANG_STORAGE_KEY)
  : null;

const initialLang = SUPPORTED_CODES.has(savedLang) ? savedLang : 'en';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      hi: { translation: hi },
      mr: { translation: mr },
      pa: { translation: pa },
    },
    lng: initialLang,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export function setAppLanguage(lang) {
  const normalized = SUPPORTED_CODES.has(lang) ? lang : 'en';
  if (typeof window !== 'undefined') {
    localStorage.setItem(LANG_STORAGE_KEY, normalized);
  }
  return i18n.changeLanguage(normalized);
}

export default i18n;
