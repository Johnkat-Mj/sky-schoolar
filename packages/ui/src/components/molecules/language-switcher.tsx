'use client'

import { DropdownIcon } from '../jk/dropdown'
import { Select, SelectContent, SelectItem, SelectLabel, SelectTrigger } from '../jk/select'

export interface LanguageOption {
  code: string
  label: string
}

interface LanguageSwitcherProps {
  locale: string
  languages: LanguageOption[]
  onLocaleChange?: (locale: string) => void
}

const languageFlags: Record<string, string> = {
  fr: '🇫🇷',
  en: '🇺🇸',
  sw: '🇹🇿',
  ln: '🇨🇩',
}

export function LanguageSwitcher({ locale, languages, onLocaleChange }: LanguageSwitcherProps) {
  const activeLanguage = languages.find(language => language.code === locale) ?? languages[0]
  const activeFlag = languageFlags[activeLanguage?.code ?? locale] ?? '🌐'

  return (
    <Select
      aria-label="Langue de l’interface"
      selectedKey={locale}
      onSelectionChange={key => {
        if (key) onLocaleChange?.(String(key))
      }}
    >
      <SelectTrigger
        variant="unstyled"
        size="none"
        className="inline-flex size-9 items-center justify-center rounded-ui text-lg outline-hidden transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span aria-hidden="true" className="leading-none">
          {activeFlag}
        </span>
        <span className="sr-only">{activeLanguage?.label ?? 'Langue'}</span>
      </SelectTrigger>
      <SelectContent popover={{ placement: 'bottom end' }} className="min-w-48">
        {languages.map(language => (
          <SelectItem key={language.code} id={language.code} textValue={language.label}>
            <DropdownIcon>
              <span aria-hidden="true" className="text-base leading-none">
                {languageFlags[language.code] ?? '🌐'}
              </span>
            </DropdownIcon>
            <SelectLabel>{language.label}</SelectLabel>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
