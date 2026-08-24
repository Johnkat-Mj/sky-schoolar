import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import {
  defaultLocale,
  localeCookieName,
  locales,
  type Locale,
  type TranslationKey,
  type TranslationMessages,
} from './dictionaries'
import defaultMessages from './locales/fr.json'
import { f5Messages } from './f5'
import { f6Messages } from './f6'
import { f7Messages } from './f7'
import { f8Messages } from './f8'
import { f9Messages } from './f9'
import { f10Messages } from './f10'
import { f11Messages } from './f11'
import { f12Messages } from './f12'

interface I18nContextValue {
  locale: Locale
  locales: typeof locales
  setLocale: (locale: Locale) => void
  t: (key: TranslationKey) => string
  isLoading: boolean
}

const I18nContext = createContext<I18nContextValue | null>(null)

const dictionaryLoaders: Record<Locale, () => Promise<{ default: TranslationMessages }>> = {
  fr: async () => ({
    default: {
      ...(await import('./locales/fr.json')).default,
      ...f5Messages.fr,
      ...f6Messages.fr,
      ...f7Messages.fr,
      ...f8Messages.fr,
      ...f9Messages.fr,
      ...f10Messages.fr,
      ...f11Messages.fr,
      ...f12Messages.fr,
    },
  }),
  sw: async () => ({
    default: {
      ...(await import('./locales/sw.json')).default,
      ...f5Messages.sw,
      ...f6Messages.sw,
      ...f7Messages.sw,
      ...f8Messages.sw,
      ...f9Messages.sw,
      ...f10Messages.sw,
      ...f11Messages.sw,
      ...f12Messages.sw,
    },
  }),
  en: async () => ({
    default: {
      ...(await import('./locales/en.json')).default,
      ...f5Messages.en,
      ...f6Messages.en,
      ...f7Messages.en,
      ...f8Messages.en,
      ...f9Messages.en,
      ...f10Messages.en,
      ...f11Messages.en,
      ...f12Messages.en,
    },
  }),
  ln: async () => ({
    default: {
      ...(await import('./locales/ln.json')).default,
      ...f5Messages.ln,
      ...f6Messages.ln,
      ...f7Messages.ln,
      ...f8Messages.ln,
      ...f9Messages.ln,
      ...f10Messages.ln,
      ...f11Messages.ln,
      ...f12Messages.ln,
    },
  }),
}

const initialDefaultMessages: TranslationMessages = {
  ...defaultMessages,
  ...f5Messages.fr,
  ...f6Messages.fr,
  ...f7Messages.fr,
  ...f8Messages.fr,
  ...f9Messages.fr,
  ...f10Messages.fr,
  ...f11Messages.fr,
  ...f12Messages.fr,
}

const dictionaryCache = new Map<Locale, TranslationMessages>()

export function I18nProvider({
  children,
  initialLocale = defaultLocale,
  initialMessages = initialDefaultMessages,
}: {
  children: ReactNode
  initialLocale?: Locale
  initialMessages?: TranslationMessages
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)
  const [messages, setMessages] = useState<Partial<TranslationMessages>>(initialMessages)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    dictionaryCache.set(initialLocale, initialMessages)
  }, [initialLocale, initialMessages])

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  useEffect(() => {
    let cancelled = false

    async function loadMessages() {
      setIsLoading(true)
      const cached = dictionaryCache.get(locale)
      if (cached) {
        if (!cancelled) {
          setMessages(cached)
          setIsLoading(false)
        }
        return
      }

      const loaded = (await dictionaryLoaders[locale]()).default
      dictionaryCache.set(locale, loaded)
      if (!cancelled) {
        setMessages(loaded)
        setIsLoading(false)
      }
    }

    void loadMessages()

    return () => {
      cancelled = true
    }
  }, [locale])

  const setLocale = (nextLocale: Locale) => {
    setLocaleState(nextLocale)
    window.localStorage.setItem('sky-schoolar.locale', nextLocale)
    document.cookie = `${localeCookieName}=${nextLocale}; path=/; max-age=31536000; samesite=lax`
  }

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      locales,
      setLocale,
      t: key => messages[key] ?? key,
      isLoading,
    }),
    [locale, messages, isLoading],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n must be used inside I18nProvider')
  return context
}
