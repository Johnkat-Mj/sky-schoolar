import type { ReactNode } from 'react'
import { Card } from '@schoolar/ui/jk/card'
import { Label } from '@schoolar/ui/jk/input'
import { useI18n } from '~/i18n'

export function FinancePageShell({
  title,
  description,
  action,
  children,
}: {
  title: string
  description: string
  action?: ReactNode
  children: ReactNode
}) {
  const { t } = useI18n()
  return (
    <section className="min-h-0 flex-1 overflow-auto bg-background">
      <header className="border-b border-border bg-surface-background px-4 py-5 lg:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">
              {t('finance.eyebrow')}
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-fg-title">{title}</h1>
            <p className="mt-1 max-w-2xl text-sm text-fg-muted">{description}</p>
          </div>
          {action}
        </div>
      </header>
      <div className="mx-auto max-w-7xl p-4 lg:p-6">{children}</div>
    </section>
  )
}

export function QueryMessage({ kind }: { kind: 'loading' | 'error' | 'empty' }) {
  const { t } = useI18n()
  return <Card className="p-8 text-center text-sm text-fg-muted">{t(`finance.${kind}`)}</Card>
}

export function FormField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  )
}
