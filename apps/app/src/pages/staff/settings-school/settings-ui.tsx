import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Input, Label } from '@schoolar/ui/jk/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@schoolar/ui/jk/select'
import { Switch, SwitchIndicator } from '@schoolar/ui/jk/switch'
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import { ReceiptPreview } from '~/components/settings/ReceiptPreview'
import type {
  FinanceSettings,
  FinancialAccountSetting,
  ReceiptSettings,
  SchoolBrandingSettings,
  SchoolIdentitySettings,
} from '~/entities/school-settings/types'
import type { SchoolCurrencySetting } from '~/entities/currency/types'
import { PaletteGrid } from '~/entities/school-settings/palette-grid'
import { useI18n } from '~/i18n'
import { useTheme } from '~/lib/theme-context'

export type SchoolSettingsSection = 'identity' | 'branding' | 'currencies' | 'receipts' | 'finance'

export function SchoolSettingsPageFrame({
  active,
  dirty,
  notice,
  error,
  isSaving,
  canSave,
  onSave,
  onCloseNotice,
  children,
}: {
  active: SchoolSettingsSection
  dirty: boolean
  notice: string | null
  error?: string | null
  isSaving?: boolean
  canSave?: boolean
  onSave: () => void
  onCloseNotice: () => void
  children: ReactNode
}) {
  const { t } = useI18n()
  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <SettingsTabs active={active} />

      {notice ? (
        <div className="mx-4 mt-3 flex items-center justify-between gap-3 rounded-lg border border-success/20 bg-success/10 px-3 py-2 text-xs text-success lg:mx-6">
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="iconify ph--check-circle" />
            {notice}
          </span>
          <button
            type="button"
            onClick={onCloseNotice}
            aria-label={t('school.settings.frame.closeNotice')}
          >
            <span aria-hidden="true" className="iconify ph--x" />
          </button>
        </div>
      ) : null}

      {error ? (
        <div className="mx-4 mt-3 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-xs text-destructive lg:mx-6">
          {error}
        </div>
      ) : null}

      <div className="min-h-0 flex-1 overflow-auto p-4 lg:p-6">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </div>
      <footer className="flex items-center justify-end border-t border-border bg-background px-4 py-3 lg:px-6">
        <Button
          variant="solid"
          intent="primary"
          size="sm"
          isDisabled={!dirty || isSaving || canSave === false}
          onPress={onSave}
        >
          {isSaving ? t('school.settings.frame.saving') : t('school.settings.frame.saveChanges')}
        </Button>
      </footer>
    </section>
  )
}

function SettingsTabs({ active }: { active: SchoolSettingsSection }) {
  const { t } = useI18n()
  const tabs: Array<{ id: SchoolSettingsSection; label: string; icon: string; href: string }> = [
    {
      id: 'identity',
      label: t('school.settings.tabs.identity'),
      icon: 'ph--identification-card',
      href: '/settings',
    },
    {
      id: 'branding',
      label: t('school.settings.tabs.branding'),
      icon: 'ph--paint-brush',
      href: '/settings/branding',
    },
    {
      id: 'currencies',
      label: t('school.settings.tabs.currencies'),
      icon: 'ph--currency-circle-dollar',
      href: '/settings/currencies',
    },
    {
      id: 'receipts',
      label: t('school.settings.tabs.receipts'),
      icon: 'ph--receipt',
      href: '/settings/receipts',
    },
    {
      id: 'finance',
      label: t('school.settings.tabs.finance'),
      icon: 'ph--wallet',
      href: '/settings/finance',
    },
  ]
  return (
    <div className="flex items-center gap-1 overflow-x-auto border-b border-border px-4 pt-2 lg:px-6">
      {tabs.map(item => (
        <Link
          key={item.id}
          to={item.href}
          className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-medium transition-colors ${active === item.id ? 'border-primary text-primary' : 'border-transparent text-fg-muted hover:text-fg-title'}`}
        >
          <span aria-hidden="true" className={`iconify ${item.icon}`} />
          {item.label}
        </Link>
      ))}
    </div>
  )
}

export function IdentitySettings({
  value,
  onChange,
}: {
  value: SchoolIdentitySettings
  onChange: <K extends keyof SchoolIdentitySettings>(
    key: K,
    value: SchoolIdentitySettings[K],
  ) => void
}) {
  const { t } = useI18n()
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <SettingsSection
          title={t('school.settings.identity.official.title')}
          description={t('school.settings.identity.official.description')}
          icon="ph--buildings"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('school.settings.identity.name')}>
              <Input
                value={value.name}
                onChange={event => onChange('name', event.currentTarget.value)}
                className="w-full"
              />
            </Field>
            <Field label={t('school.settings.identity.legalName')}>
              <Input
                value={value.legalName}
                onChange={event => onChange('legalName', event.currentTarget.value)}
                className="w-full"
              />
            </Field>
            <Field label={t('school.settings.identity.code')}>
              <Input
                value={value.code}
                onChange={event => onChange('code', event.currentTarget.value)}
                className="w-full"
              />
            </Field>
            <Field label={t('school.settings.identity.registrationNumber')}>
              <Input
                value={value.registrationNumber}
                onChange={event => onChange('registrationNumber', event.currentTarget.value)}
                className="w-full"
              />
            </Field>
          </div>
        </SettingsSection>
        <SettingsSection
          title={t('school.settings.identity.contact.title')}
          description={t('school.settings.identity.contact.description')}
          icon="ph--address-book"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('school.settings.identity.email')}>
              <Input
                type="email"
                value={value.email}
                onChange={event => onChange('email', event.currentTarget.value)}
                className="w-full"
              />
            </Field>
            <Field label={t('school.settings.identity.website')}>
              <Input
                value={value.website}
                onChange={event => onChange('website', event.currentTarget.value)}
                className="w-full"
              />
            </Field>
            <Field label={t('school.settings.identity.phone')}>
              <Input
                value={value.phone}
                onChange={event => onChange('phone', event.currentTarget.value)}
                className="w-full"
              />
            </Field>
            <Field label={t('school.settings.identity.secondaryPhone')}>
              <Input
                value={value.secondaryPhone}
                onChange={event => onChange('secondaryPhone', event.currentTarget.value)}
                className="w-full"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label={t('school.settings.identity.address')}>
                <Input
                  value={value.address}
                  onChange={event => onChange('address', event.currentTarget.value)}
                  className="w-full"
                />
              </Field>
            </div>
            <Field label={t('school.settings.identity.city')}>
              <Input
                value={value.city}
                onChange={event => onChange('city', event.currentTarget.value)}
                className="w-full"
              />
            </Field>
            <Field label={t('school.settings.identity.province')}>
              <Input
                value={value.province}
                onChange={event => onChange('province', event.currentTarget.value)}
                className="w-full"
              />
            </Field>
          </div>
        </SettingsSection>
        <SettingsSection
          title={t('school.settings.identity.regional.title')}
          description={t('school.settings.identity.regional.description')}
          icon="ph--globe-hemisphere-west"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={t('school.settings.identity.country')}>
              <Input
                value={value.country}
                onChange={event => onChange('country', event.currentTarget.value)}
                className="w-full"
              />
            </Field>
            <Field label={t('school.settings.identity.timezone')}>
              <Select
                aria-label={t('school.settings.identity.timezone')}
                value={value.timezone}
                onChange={key => onChange('timezone', String(key))}
              >
                <SelectTrigger className="w-full" />
                <SelectContent>
                  <SelectItem id="Africa/Lubumbashi">Africa/Lubumbashi</SelectItem>
                  <SelectItem id="Africa/Kinshasa">Africa/Kinshasa</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label={t('school.settings.identity.language')}>
              <Select
                aria-label={t('school.settings.identity.languageAria')}
                value={value.defaultLocale}
                onChange={key =>
                  onChange('defaultLocale', String(key) as SchoolIdentitySettings['defaultLocale'])
                }
              >
                <SelectTrigger className="w-full" />
                <SelectContent>
                  <SelectItem id="fr">{t('school.settings.language.fr')}</SelectItem>
                  <SelectItem id="sw">Swahili</SelectItem>
                  <SelectItem id="en">English</SelectItem>
                  <SelectItem id="ln">Lingala</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
        </SettingsSection>
      </div>
      <aside className="space-y-4">
        <SchoolCardPreview value={value} />
        <div className="rounded-xl border border-info/20 bg-info/10 p-4">
          <h3 className="flex items-center gap-2 text-xs font-semibold text-info">
            <span aria-hidden="true" className="iconify ph--info" />
            {t('school.settings.identity.isolation.title')}
          </h3>
          <p className="mt-2 text-xs leading-5 text-fg-muted">
            {t('school.settings.identity.isolation.description')}
          </p>
        </div>
      </aside>
    </div>
  )
}

export function BrandingSettings({
  value,
  onChange,
}: {
  value: SchoolBrandingSettings
  onChange: <K extends keyof SchoolBrandingSettings>(
    key: K,
    value: SchoolBrandingSettings[K],
  ) => void
}) {
  const { t } = useI18n()
  const { setRadius } = useTheme()
  const applyRadius = (radius: SchoolBrandingSettings['radius']) => {
    onChange('radius', radius)
    setRadius(radius)
  }
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
      <div className="space-y-4">
        <SettingsSection
          title={t('school.settings.branding.logo.title')}
          description={t('school.settings.branding.logo.description')}
          icon="ph--image"
        >
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex size-20 items-center justify-center rounded-2xl bg-primary text-xl font-bold text-white shadow-sm">
              CS
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-fg-title">
                {t('school.settings.branding.logo.main')}
              </p>
              <p className="mt-1 text-xs text-fg-muted">
                {t('school.settings.branding.logo.help')}
              </p>
              <div className="mt-3 flex gap-2">
                <Button variant="outline" intent="gray" size="sm">
                  <span aria-hidden="true" className="iconify ph--upload-simple" />
                  {t('school.settings.branding.logo.replace')}
                </Button>
                <Button variant="ghost" intent="gray" size="sm">
                  {t('school.settings.branding.logo.delete')}
                </Button>
              </div>
            </div>
          </div>
        </SettingsSection>
        <SettingsSection
          title={t('school.settings.branding.palette.title')}
          description={t('school.settings.branding.palette.description')}
          icon="ph--paint-brush"
        >
          <PaletteGrid
            value={value.paletteId}
            onChange={paletteId => onChange('paletteId', paletteId)}
          />
        </SettingsSection>
        <SettingsSection
          title={t('school.settings.branding.style.title')}
          description={t('school.settings.branding.style.description')}
          icon="ph--sliders-horizontal"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('school.settings.branding.font')}>
              <Select
                aria-label={t('school.settings.branding.fontAria')}
                value={value.fontFamily}
                onChange={key => onChange('fontFamily', String(key))}
              >
                <SelectTrigger className="w-full" />
                <SelectContent>
                  <SelectItem id="Inter">Inter</SelectItem>
                  <SelectItem id="Manrope">Manrope</SelectItem>
                  <SelectItem id="Source Sans 3">Source Sans 3</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label={t('school.settings.branding.radius')}>
              <Select
                aria-label={t('school.settings.branding.radiusAria')}
                value={value.radius}
                onChange={key => applyRadius(String(key) as SchoolBrandingSettings['radius'])}
              >
                <SelectTrigger className="w-full" />
                <SelectContent>
                  <SelectItem id="none">{t('appearance.radius.none')}</SelectItem>
                  <SelectItem id="compact">{t('appearance.radius.compact')}</SelectItem>
                  <SelectItem id="soft">{t('appearance.radius.soft')}</SelectItem>
                  <SelectItem id="rounded">{t('appearance.radius.rounded')}</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
        </SettingsSection>
        <SettingsSection
          title={t('school.settings.branding.domain.title')}
          description={t('school.settings.branding.domain.description')}
          icon="ph--link"
        >
          <Field label={t('school.settings.branding.domain.custom')}>
            <div className="flex gap-2">
              <Input
                value={value.domain}
                onChange={event => onChange('domain', event.currentTarget.value)}
                className="min-w-0 flex-1"
              />
              <StatusBadge tone={value.domainStatus === 'verified' ? 'success' : 'warning'} dot>
                {value.domainStatus === 'verified'
                  ? t('school.settings.branding.domain.verified')
                  : t('school.settings.branding.domain.pending')}
              </StatusBadge>
            </div>
          </Field>
          <div className="mt-4">
            <Field label={t('school.settings.branding.welcome')}>
              <Input
                value={value.portalWelcome}
                onChange={event => onChange('portalWelcome', event.currentTarget.value)}
                className="w-full"
              />
            </Field>
          </div>
        </SettingsSection>
      </div>
      <BrandPreview value={value} />
    </div>
  )
}

export function CurrencySettings({
  currencies,
  onChange,
  onDirty,
}: {
  currencies: SchoolCurrencySetting[]
  onChange: (currencies: SchoolCurrencySetting[]) => void
  onDirty: () => void
}) {
  const { t } = useI18n()
  const update = (code: SchoolCurrencySetting['code'], patch: Partial<SchoolCurrencySetting>) => {
    onChange(currencies.map(item => (item.code === code ? { ...item, ...patch } : item)))
    onDirty()
  }
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-info/20 bg-info/10 p-4">
        <h2 className="text-sm font-semibold text-fg-title">
          {t('school.settings.currencies.baseTitle')}
        </h2>
        <p className="mt-1 text-xs leading-5 text-fg-muted">
          {t('school.settings.currencies.baseDescription')}
        </p>
      </div>
      <div className="grid gap-3">
        {currencies.map(currency => (
          <article
            key={currency.code}
            className="rounded-xl border border-border bg-background p-4"
          >
            <div className="flex flex-wrap items-start gap-4">
              <span
                className={`flex size-11 items-center justify-center rounded-xl text-sm font-bold ${currency.enabled ? 'bg-primary/10 text-primary' : 'bg-muted text-fg-muted'}`}
              >
                {currency.symbol}
              </span>
              <div className="min-w-44 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-semibold text-fg-title">{currency.name}</h2>
                  <StatusBadge tone="neutral">{currency.code}</StatusBadge>
                  {currency.isBase ? (
                    <StatusBadge tone="info">
                      {t('school.settings.currencies.baseBadge')}
                    </StatusBadge>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-fg-muted">
                  {currency.isBase
                    ? t('school.settings.currencies.referenceRate')
                    : t('school.settings.currencies.lastUpdated').replace(
                        '{date}',
                        currency.lastUpdated,
                      )}
                </p>
              </div>
              <SettingSwitch
                checked={currency.enabled}
                disabled={currency.isBase}
                label={`${currency.enabled ? t('school.settings.common.disable') : t('school.settings.common.enable')} ${currency.code}`}
                onChange={checked => update(currency.code, { enabled: checked })}
              />
            </div>
            {currency.enabled && !currency.isBase ? (
              <div className="mt-4 grid gap-4 border-t border-border pt-4 sm:grid-cols-[1fr_180px_160px]">
                <div className="rounded-lg bg-surface-background px-3 py-2.5 text-xs text-fg-muted">
                  1 USD ={' '}
                  <strong className="text-fg-title">
                    {currency.code === 'CDF'
                      ? `${currency.rateToBase} CDF`
                      : `${currency.rateToBase} EUR`}
                  </strong>
                </div>
                <Field label={t('school.settings.currencies.currentRate')}>
                  <Input
                    type="number"
                    value={String(currency.rateToBase)}
                    onChange={event =>
                      update(currency.code, { rateToBase: Number(event.currentTarget.value) })
                    }
                    className="w-full"
                  />
                </Field>
                <Field label={t('school.settings.currencies.decimals')}>
                  <Select
                    aria-label={`${t('school.settings.currencies.decimals')} ${currency.code}`}
                    value={String(currency.decimals)}
                    onChange={key => update(currency.code, { decimals: Number(key) })}
                  >
                    <SelectTrigger className="w-full" />
                    <SelectContent>
                      <SelectItem id="0">{t('school.settings.currencies.noDecimals')}</SelectItem>
                      <SelectItem id="2">{t('school.settings.currencies.twoDecimals')}</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
            ) : null}
          </article>
        ))}
      </div>
      <SettingsSection
        title={t('school.settings.currencies.rules.title')}
        description={t('school.settings.currencies.rules.description')}
        icon="ph--arrows-left-right"
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <RuleCard
            icon="ph--database"
            title={t('school.settings.currencies.rules.original.title')}
            description={t('school.settings.currencies.rules.original.description')}
          />
          <RuleCard
            icon="ph--calculator"
            title={t('school.settings.currencies.rules.locked.title')}
            description={t('school.settings.currencies.rules.locked.description')}
          />
          <RuleCard
            icon="ph--chart-line-up"
            title={t('school.settings.currencies.rules.reports.title')}
            description={t('school.settings.currencies.rules.reports.description')}
          />
        </div>
      </SettingsSection>
    </div>
  )
}

export function ReceiptSettingsView({
  receipt,
  branding,
  identity,
  onChange,
}: {
  receipt: ReceiptSettings
  branding: SchoolBrandingSettings
  identity: SchoolIdentitySettings
  onChange: <K extends keyof ReceiptSettings>(key: K, value: ReceiptSettings[K]) => void
}) {
  const { t } = useI18n()
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_420px]">
      <div className="space-y-4">
        <SettingsSection
          title={t('school.settings.receipts.format.title')}
          description={t('school.settings.receipts.format.description')}
          icon="ph--receipt"
        >
          <ChoiceGroup
            label={t('school.settings.receipts.format.label')}
            value={receipt.format}
            options={[
              { id: 'compact', label: t('school.settings.receipts.format.compact') },
              { id: 'a5', label: 'A5' },
              { id: 'a4', label: 'A4' },
            ]}
            onChange={id => {
              onChange('format', id as ReceiptSettings['format'])
              onChange('paperWidth', id === 'compact' ? '80mm' : (id as 'a5' | 'a4'))
            }}
          />
          <div className="mt-4">
            <ChoiceGroup
              label={t('school.settings.receipts.style.label')}
              value={receipt.style}
              options={[
                { id: 'classic', label: t('school.settings.receipts.style.classic') },
                { id: 'modern', label: t('school.settings.receipts.style.modern') },
                { id: 'minimal', label: t('school.settings.receipts.style.minimal') },
              ]}
              onChange={id => onChange('style', id as ReceiptSettings['style'])}
            />
          </div>
        </SettingsSection>
        <SettingsSection
          title={t('school.settings.receipts.numbering.title')}
          description={t('school.settings.receipts.numbering.description')}
          icon="ph--hash"
        >
          <div className="grid gap-4 sm:grid-cols-[130px_1fr]">
            <Field label={t('school.settings.receipts.prefix')}>
              <Input
                value={receipt.prefix}
                onChange={event => onChange('prefix', event.currentTarget.value.toUpperCase())}
                className="w-full"
              />
            </Field>
            <Field label={t('school.settings.receipts.numberPattern')}>
              <Input
                value={receipt.numberPattern}
                onChange={event => onChange('numberPattern', event.currentTarget.value)}
                className="w-full font-mono text-xs"
              />
            </Field>
          </div>
          <div className="mt-3 rounded-lg bg-surface-background p-3 text-xs">
            <span className="text-fg-muted">{t('school.settings.receipts.nextNumber')}</span>{' '}
            <strong className="font-mono text-fg-title">
              {receipt.prefix}-2026-CSL-LUB1-{String(receipt.nextNumber).padStart(6, '0')}
            </strong>
          </div>
        </SettingsSection>
        <SettingsSection
          title={t('school.settings.receipts.content.title')}
          description={t('school.settings.receipts.content.description')}
          icon="ph--text-align-left"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <ToggleRow
              label={t('school.settings.receipts.showLogo')}
              description={t('school.settings.receipts.showLogoHelp')}
              checked={receipt.showLogo}
              onChange={checked => onChange('showLogo', checked)}
            />
            <ToggleRow
              label={t('school.settings.receipts.showCashier')}
              description={t('school.settings.receipts.showCashierHelp')}
              checked={receipt.showCashier}
              onChange={checked => onChange('showCashier', checked)}
            />
            <ToggleRow
              label={t('school.settings.receipts.showBalance')}
              description={t('school.settings.receipts.showBalanceHelp')}
              checked={receipt.showBalance}
              onChange={checked => onChange('showBalance', checked)}
            />
            <ToggleRow
              label={t('school.settings.receipts.showQr')}
              description={t('school.settings.receipts.showQrHelp')}
              checked={receipt.showQr}
              onChange={checked => onChange('showQr', checked)}
            />
          </div>
          {receipt.showQr ? (
            <div className="mt-4">
              <ChoiceGroup
                label={t('school.settings.receipts.qrPosition')}
                value={receipt.qrPosition}
                options={[
                  { id: 'right', label: t('school.settings.receipts.qrRight') },
                  { id: 'bottom', label: t('school.settings.receipts.qrBottom') },
                ]}
                onChange={id => onChange('qrPosition', id as ReceiptSettings['qrPosition'])}
              />
            </div>
          ) : null}
        </SettingsSection>
        <SettingsSection
          title={t('school.settings.receipts.customText.title')}
          description={t('school.settings.receipts.customText.description')}
          icon="ph--quotes"
        >
          <Field label={t('school.settings.receipts.headerMessage')}>
            <Input
              value={receipt.header}
              onChange={event => onChange('header', event.currentTarget.value)}
              className="w-full"
            />
          </Field>
          <div className="mt-4">
            <Field label={t('school.settings.receipts.footerMessage')}>
              <Input
                value={receipt.footer}
                onChange={event => onChange('footer', event.currentTarget.value)}
                className="w-full"
              />
            </Field>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label={t('school.settings.receipts.copies')}>
              <Select
                aria-label={t('school.settings.receipts.copiesAria')}
                value={String(receipt.duplicateCopies)}
                onChange={key => onChange('duplicateCopies', Number(key))}
              >
                <SelectTrigger className="w-full" />
                <SelectContent>
                  <SelectItem id="1">{t('school.settings.receipts.oneCopy')}</SelectItem>
                  <SelectItem id="2">{t('school.settings.receipts.twoCopies')}</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label={t('school.settings.receipts.paper')}>
              <Select
                aria-label={t('school.settings.receipts.paperAria')}
                value={receipt.paperWidth}
                onChange={key =>
                  onChange('paperWidth', String(key) as ReceiptSettings['paperWidth'])
                }
              >
                <SelectTrigger className="w-full" />
                <SelectContent>
                  <SelectItem id="80mm">{t('school.settings.receipts.paperThermal')}</SelectItem>
                  <SelectItem id="a5">A5</SelectItem>
                  <SelectItem id="a4">A4</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
        </SettingsSection>
      </div>
      <ReceiptPreview receipt={receipt} branding={branding} identity={identity} />
    </div>
  )
}

export function FinanceSettingsView({
  finance,
  accounts,
  canManageAccounts,
  onChange,
  onAccountsChange,
  onDirty,
}: {
  finance: FinanceSettings
  accounts: FinancialAccountSetting[]
  canManageAccounts: boolean
  onChange: <K extends keyof FinanceSettings>(key: K, value: FinanceSettings[K]) => void
  onAccountsChange: (accounts: FinancialAccountSetting[]) => void
  onDirty: () => void
}) {
  const { t } = useI18n()
  const icon: Record<FinancialAccountSetting['kind'], string> = {
    cash: 'ph--cash-register',
    bank: 'ph--bank',
    mobile: 'ph--device-mobile',
  }
  const setDefault = (id: string) => {
    onAccountsChange(accounts.map(account => ({ ...account, isDefault: account.id === id })))
    onChange('defaultAccountId', id)
    onDirty()
  }
  const toggleMethod = (method: FinanceSettings['acceptedMethods'][number]) => {
    const exists = finance.acceptedMethods.includes(method)
    if (exists && finance.acceptedMethods.length === 1) return
    onChange(
      'acceptedMethods',
      exists
        ? finance.acceptedMethods.filter(item => item !== method)
        : [...finance.acceptedMethods, method],
    )
  }
  return (
    <div className="space-y-4">
      <SettingsSection
        title={t('school.settings.finance.accounts.title')}
        description={t('school.settings.finance.accounts.description')}
        icon="ph--wallet"
      >
        <div className="space-y-2">
          {accounts.map(account => (
            <div
              key={account.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface-background p-3"
            >
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <span aria-hidden="true" className={`iconify ${icon[account.kind]}`} />
              </span>
              <div className="min-w-48 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-fg-title">{account.name}</p>
                  {account.isDefault ? (
                    <StatusBadge tone="info">{t('school.settings.finance.default')}</StatusBadge>
                  ) : null}
                </div>
                <p className="text-[11px] text-fg-muted">
                  {account.reference} · {account.currency}
                </p>
              </div>
              {!account.isDefault && canManageAccounts ? (
                <Button
                  variant="ghost"
                  intent="gray"
                  size="sm"
                  onPress={() => setDefault(account.id)}
                >
                  {t('school.settings.finance.setDefault')}
                </Button>
              ) : null}
              <SettingSwitch
                checked={account.enabled}
                disabled={account.isDefault || !canManageAccounts}
                label={`${account.enabled ? t('school.settings.common.disable') : t('school.settings.common.enable')} ${account.name}`}
                onChange={checked => {
                  onAccountsChange(
                    accounts.map(item =>
                      item.id === account.id ? { ...item, enabled: checked } : item,
                    ),
                  )
                  onDirty()
                }}
              />
            </div>
          ))}
        </div>
      </SettingsSection>
      <div className="grid gap-4 lg:grid-cols-2">
        <SettingsSection
          title={t('school.settings.finance.collectionRules.title')}
          description={t('school.settings.finance.collectionRules.description')}
          icon="ph--shield-check"
        >
          <div className="space-y-3">
            <ToggleRow
              label={t('school.settings.finance.multiCurrency')}
              description={t('school.settings.finance.multiCurrencyHelp')}
              checked={finance.allowMultiCurrency}
              onChange={checked => onChange('allowMultiCurrency', checked)}
            />
            <ToggleRow
              label={t('school.settings.finance.partialPayments')}
              description={t('school.settings.finance.partialPaymentsHelp')}
              checked={finance.allowPartialPayments}
              onChange={checked => onChange('allowPartialPayments', checked)}
            />
            <ToggleRow
              label={t('school.settings.finance.requiredReference')}
              description={t('school.settings.finance.requiredReferenceHelp')}
              checked={finance.requirePaymentReference}
              onChange={checked => onChange('requirePaymentReference', checked)}
            />
            <ToggleRow
              label={t('school.settings.finance.autoAllocate')}
              description={t('school.settings.finance.autoAllocateHelp')}
              checked={finance.autoAllocateOldest}
              onChange={checked => onChange('autoAllocateOldest', checked)}
            />
          </div>
        </SettingsSection>
        <SettingsSection
          title={t('school.settings.finance.cashClose.title')}
          description={t('school.settings.finance.cashClose.description')}
          icon="ph--lock-key"
        >
          <div className="space-y-3">
            <ToggleRow
              label={t('school.settings.finance.dayClose')}
              description={t('school.settings.finance.dayCloseHelp')}
              checked={finance.dayCloseRequired}
              onChange={checked => onChange('dayCloseRequired', checked)}
            />
            <Field label={t('school.settings.finance.cashRounding')}>
              <Select
                aria-label={t('school.settings.finance.cashRoundingAria')}
                value={finance.cashRounding}
                onChange={key =>
                  onChange('cashRounding', String(key) as FinanceSettings['cashRounding'])
                }
              >
                <SelectTrigger className="w-full" />
                <SelectContent>
                  <SelectItem id="none">{t('school.settings.finance.noRounding')}</SelectItem>
                  <SelectItem id="50-cdf">{t('school.settings.finance.round50')}</SelectItem>
                  <SelectItem id="100-cdf">{t('school.settings.finance.round100')}</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
        </SettingsSection>
      </div>
      <SettingsSection
        title={t('school.settings.finance.methods.title')}
        description={t('school.settings.finance.methods.description')}
        icon="ph--credit-card"
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <MethodCard
            icon="ph--money"
            label={t('school.settings.finance.method.cash')}
            checked={finance.acceptedMethods.includes('cash')}
            onChange={() => toggleMethod('cash')}
          />
          <MethodCard
            icon="ph--bank"
            label={t('school.settings.finance.method.bank')}
            checked={finance.acceptedMethods.includes('bank')}
            onChange={() => toggleMethod('bank')}
          />
          <MethodCard
            icon="ph--device-mobile"
            label={t('school.settings.finance.method.mobile')}
            checked={finance.acceptedMethods.includes('mobile')}
            onChange={() => toggleMethod('mobile')}
          />
        </div>
      </SettingsSection>
      <div className="rounded-xl border border-warning/20 bg-warning/10 p-4">
        <h3 className="flex items-center gap-2 text-xs font-semibold text-warning">
          <span aria-hidden="true" className="iconify ph--warning" />
          {t('school.settings.finance.integrity.title')}
        </h3>
        <p className="mt-2 text-xs leading-5 text-fg-muted">
          {t('school.settings.finance.integrity.description')}
        </p>
      </div>
    </div>
  )
}

function SettingsSection({
  title,
  description,
  icon,
  children,
}: {
  title: string
  description: string
  icon: string
  children: ReactNode
}) {
  return (
    <section className="rounded-ui border border-border bg-background">
      <header className="flex items-start gap-3 border-b border-border p-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-background text-fg-muted">
          <span aria-hidden="true" className={`iconify ${icon}`} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-fg-title">{title}</h2>
          <p className="mt-0.5 text-xs text-fg-muted">{description}</p>
        </div>
      </header>
      <div className="p-4">{children}</div>
    </section>
  )
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 text-xs">{label}</Label>
      {children}
    </div>
  )
}
function SettingSwitch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  disabled?: boolean
}) {
  return (
    <Switch
      composeAll
      size="sm"
      isSelected={checked}
      isDisabled={disabled}
      aria-label={label}
      onChange={onChange}
      className="inline-flex shrink-0 items-center"
    >
      <SwitchIndicator size="sm" />
      <span className="sr-only">{label}</span>
    </Switch>
  )
}
function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface-background p-3">
      <div>
        <p className="text-xs font-semibold text-fg-title">{label}</p>
        <p className="mt-0.5 text-[11px] text-fg-muted">{description}</p>
      </div>
      <SettingSwitch checked={checked} onChange={onChange} label={label} />
    </div>
  )
}
function ChoiceGroup({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: Array<{ id: string; label: string }>
  onChange: (id: string) => void
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium text-fg-muted">{label}</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {options.map(option => (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            data-state={value === option.id ? 'active' : 'inactive'}
            className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-fg-muted hover:border-primary/30 fx-active:border-primary fx-active:bg-primary/5 fx-active:text-primary"
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}
function SchoolCardPreview({ value }: { value: SchoolIdentitySettings }) {
  const { t } = useI18n()
  return (
    <div className="rounded-xl border border-border bg-background p-4 shadow-sm">
      <p className="text-[10px] font-medium uppercase tracking-wide text-fg-muted">
        {t('school.settings.identity.cardTitle')}
      </p>
      <div className="mt-3 flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white">
          CS
        </span>
        <div>
          <h3 className="text-sm font-semibold text-fg-title">{value.name}</h3>
          <p className="text-[11px] text-fg-muted">{value.code}</p>
        </div>
      </div>
      <div className="mt-4 space-y-2 border-t border-border pt-3 text-xs">
        <InfoLine icon="ph--map-pin" value={`${value.address}, ${value.city}`} />
        <InfoLine icon="ph--phone" value={value.phone} />
        <InfoLine icon="ph--envelope" value={value.email} />
        <InfoLine icon="ph--globe" value={value.website} />
      </div>
    </div>
  )
}
function BrandPreview({ value }: { value: SchoolBrandingSettings }) {
  const { t } = useI18n()
  return (
    <aside className="sticky top-4">
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-fg-title">
          {t('school.settings.branding.preview.title')}
        </h2>
        <p className="text-xs text-fg-muted">{t('school.settings.branding.preview.subtitle')}</p>
      </div>
      <div
        className={`overflow-hidden border border-border bg-background shadow-lg ${value.radius === 'none' ? 'rounded-none' : value.radius === 'compact' ? 'rounded-md' : value.radius === 'soft' ? 'rounded-2xl' : 'rounded-[28px]'}`}
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <span
              className="flex size-8 items-center justify-center rounded-lg text-xs font-bold text-white"
              style={{ backgroundColor: value.primaryColor }}
            >
              CS
            </span>
            <span className="text-xs font-semibold text-fg-title">La Lumière</span>
          </div>
          <span className="flex size-7 items-center justify-center rounded-full bg-muted text-[10px] text-fg-muted">
            CK
          </span>
        </div>
        <div
          className="p-5"
          style={{
            background: `linear-gradient(135deg, ${value.primaryColor}12, ${value.accentColor}15)`,
          }}
        >
          <p className="text-xs text-fg-muted">{t('school.settings.branding.preview.greeting')}</p>
          <h3 className="mt-1 text-lg font-semibold text-fg-title">{value.portalWelcome}</h3>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-border bg-background p-3">
              <p className="text-[10px] text-fg-muted">
                {t('school.settings.branding.preview.balance')}
              </p>
              <p className="mt-1 text-base font-semibold" style={{ color: value.primaryColor }}>
                75,00 $
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background p-3">
              <p className="text-[10px] text-fg-muted">
                {t('school.settings.branding.preview.nextDue')}
              </p>
              <p className="mt-1 text-xs font-semibold text-fg-title">
                {t('school.settings.branding.preview.nextDueDate')}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="mt-4 w-full rounded-lg px-3 py-2 text-xs font-semibold text-white"
            style={{ backgroundColor: value.primaryColor }}
          >
            {t('school.settings.branding.preview.viewPayments')}
          </button>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-lg border border-border bg-surface-background px-3 py-2 text-xs">
        <span aria-hidden="true" className="iconify ph--globe text-success" />
        <span className="min-w-0 flex-1 truncate text-fg-muted">https://{value.domain}</span>
        <StatusBadge tone="success">{t('school.settings.branding.preview.active')}</StatusBadge>
      </div>
    </aside>
  )
}
function RuleCard({
  icon,
  title,
  description,
}: {
  icon: string
  title: string
  description: string
}) {
  return (
    <div className="rounded-lg border border-border bg-surface-background p-3">
      <span className={`iconify ${icon} text-primary`} aria-hidden="true" />
      <p className="mt-2 text-xs font-semibold text-fg-title">{title}</p>
      <p className="mt-1 text-[11px] leading-5 text-fg-muted">{description}</p>
    </div>
  )
}
function MethodCard({
  icon,
  label,
  checked,
  onChange,
}: {
  icon: string
  label: string
  checked: boolean
  onChange: () => void
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      data-state={checked ? 'active' : 'inactive'}
      className="flex items-center gap-3 rounded-xl border border-border bg-surface-background p-3 text-left fx-active:border-primary/40 fx-active:bg-primary/5"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-background text-fg-muted fx-active:bg-primary/10 fx-active:text-primary">
        <span aria-hidden="true" className={`iconify ${icon}`} />
      </span>
      <span className="flex-1 text-xs font-semibold text-fg-title">{label}</span>
      <span
        aria-hidden="true"
        className={`iconify ${checked ? 'ph--check-circle-fill text-primary' : 'ph--circle text-fg-muted'}`}
      />
    </button>
  )
}
function InfoLine({ icon, value }: { icon: string; value: string }) {
  return (
    <p className="flex items-start gap-2 text-fg-muted">
      <span aria-hidden="true" className={`iconify ${icon} mt-0.5 shrink-0`} />
      <span>{value}</span>
    </p>
  )
}
