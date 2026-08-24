import type { ReactNode } from 'react'
import { OnboardingProgress } from './onboarding-progress'
import type { OnboardingState } from '~/entities/onboarding/types'
import { useI18n } from '~/i18n'

export function OnboardingShell({
  state,
  title,
  description,
  children,
}: {
  state: OnboardingState
  title: string
  description: string
  children: ReactNode
}) {
  const { t } = useI18n()
  return (
    <div className="mx-auto w-full max-w-2xl">
      <OnboardingProgress state={state} />
      <header className="mb-6 mt-8">
        <p className="mb-1 text-xs font-bold uppercase tracking-[0.22em] text-primary">
          {t('onboarding.eyebrow')}
        </p>
        <h1 className="font-serif text-2xl font-semibold text-fg-title sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-fg-muted">{description}</p>
      </header>
      <section className="rounded-ui border border-border bg-surface p-5 shadow-sm sm:p-7">
        {children}
      </section>
    </div>
  )
}
