import { brandingPalettes } from '@schoolar/shared'
import { useI18n, type TranslationKey } from '~/i18n'

export function PaletteGrid({
  value,
  onChange,
}: {
  value: string | null
  onChange: (paletteId: string) => void
}) {
  const { t } = useI18n()

  return (
    <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
      {brandingPalettes.map(palette => (
        <button
          key={palette.id}
          type="button"
          onClick={() => onChange(palette.id)}
          className={`relative flex min-h-24 flex-col justify-between rounded-lg border bg-surface-background p-3 text-left transition-colors hover:border-primary/50 ${
            value === palette.id ? 'border-primary ring-2 ring-primary/20' : 'border-border'
          }`}
        >
          {value === palette.id ? (
            <span className="absolute right-2 top-2 flex size-5 items-center justify-center rounded-full bg-primary text-white">
              <span aria-hidden="true" className="iconify ph--check text-xs" />
            </span>
          ) : null}
          <div className="flex gap-1.5">
            <span
              className="size-6 rounded-full ring-1 ring-border/60"
              style={{ backgroundColor: palette.primaryColor }}
            />
            <span
              className="size-6 rounded-full ring-1 ring-border/60"
              style={{ backgroundColor: palette.accentColor }}
            />
          </div>
          <div>
            <p className="text-xs font-semibold text-fg-title">
              {t(`school.settings.branding.palette.items.${palette.id}.name` as TranslationKey)}
            </p>
            <p className="mt-0.5 text-[11px] leading-4 text-fg-muted">
              {t(
                `school.settings.branding.palette.items.${palette.id}.description` as TranslationKey,
              )}
            </p>
          </div>
        </button>
      ))}
    </div>
  )
}
