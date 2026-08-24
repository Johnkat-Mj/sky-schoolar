import type fr from './locales/fr.json'
import type { F5TranslationKey } from './f5'
import type { F6TranslationKey } from './f6'
import type { F7TranslationKey } from './f7'
import type { F8TranslationKey } from './f8'
import type { F9TranslationKey } from './f9'
import type { F10TranslationKey } from './f10'
import type { F11TranslationKey } from './f11'
import type { F12TranslationKey } from './f12'

export type Locale = 'fr' | 'sw' | 'en' | 'ln'

export type TranslationMessages = Record<TranslationKey, string>

export type TranslationKey =
  | keyof typeof fr
  | F5TranslationKey
  | F6TranslationKey
  | F7TranslationKey
  | F8TranslationKey
  | F9TranslationKey
  | F10TranslationKey
  | F11TranslationKey
  | F12TranslationKey

export const locales: Array<{ code: Locale; label: string }> = [
  { code: 'fr', label: 'Français' },
  { code: 'sw', label: 'Swahili' },
  { code: 'en', label: 'English' },
  { code: 'ln', label: 'Lingala' },
]

export const defaultLocale: Locale = 'fr'

export const localeCookieName = 'sky-schoolar.locale'

export function isLocale(value: string | null): value is Locale {
  return value === 'fr' || value === 'sw' || value === 'en' || value === 'ln'
}
