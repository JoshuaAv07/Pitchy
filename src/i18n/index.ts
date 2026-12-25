import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import type { LocaleCode } from '../music/notes.ts'
import { messages } from './messages.ts'

export const LOCALES: LocaleCode[] = ['en', 'es', 'fr']

export function detectLocale(): LocaleCode {
  const language = navigator.language.slice(0, 2)
  if (language === 'es' || language === 'fr' || language === 'en') {
    return language
  }
  return 'en'
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: messages.en },
    es: { translation: messages.es },
    fr: { translation: messages.fr },
  },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export default i18n
