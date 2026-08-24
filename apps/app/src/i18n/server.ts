import { createServerFn } from '@tanstack/react-start'

import {
  defaultLocale,
  isLocale,
  localeCookieName,
  type Locale,
  type TranslationMessages,
} from './dictionaries'
import { f5Messages } from './f5'
import { f6Messages } from './f6'
import { f7Messages } from './f7'
import { f8Messages } from './f8'
import { f9Messages } from './f9'
import { f10Messages } from './f10'
import { f11Messages } from './f11'
import { f12Messages } from './f12'
import {
  isColorMode,
  isPaletteId,
  isRadiusScale,
  modeStorageKey,
  paletteStorageKey,
  radiusStorageKey,
} from '~/lib/theme-context'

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

export async function loadDictionary(locale: Locale): Promise<TranslationMessages> {
  return (await dictionaryLoaders[locale]()).default
}

export const loadInitialI18n = createServerFn({ method: 'GET' }).handler(async () => {
  const { getCookie } = await import('@tanstack/react-start/server')
  const savedLocale = getCookie(localeCookieName) ?? null
  const savedMode = getCookie(modeStorageKey) ?? null
  const savedPalette = getCookie(paletteStorageKey) ?? null
  const savedRadius = getCookie(radiusStorageKey) ?? null
  const locale = isLocale(savedLocale) ? savedLocale : defaultLocale

  return {
    locale,
    messages: await loadDictionary(locale),
    theme: {
      mode: isColorMode(savedMode) ? savedMode : 'light',
      palette: isPaletteId(savedPalette) ? savedPalette : 'default',
      radius: isRadiusScale(savedRadius) ? savedRadius : 'soft',
    },
  }
})
