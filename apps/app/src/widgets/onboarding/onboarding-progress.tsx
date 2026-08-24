import { onboardingCompletion } from '~/entities/onboarding/mappers'
import type { OnboardingState, OnboardingStep } from '~/entities/onboarding/types'
import { useI18n } from '~/i18n'

const steps: OnboardingStep[] = [
  'school-profile',
  'branding',
  'school-year',
  'academic-structure',
  'operations',
  'team',
  'summary',
]

export function OnboardingProgress({ state }: { state: OnboardingState }) {
  const { t } = useI18n()
  const completion = onboardingCompletion(state)
  const currentIndex = steps.indexOf(state.currentStep)

  return (
    <div>
      <ol className="flex items-center">
        {steps.map((step, index) => {
          const done = state.completedSteps.includes(step)
          const active = state.currentStep === step
          return (
            <li key={step} className="flex flex-1 items-center last:flex-none">
              <span
                title={t(`onboarding.step.${step}` as never)}
                className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  done
                    ? 'bg-success text-white'
                    : active
                      ? 'bg-primary text-white'
                      : 'bg-surface-secondary text-fg-muted'
                }`}
              >
                {done ? <span aria-hidden="true" className="iconify ph--check" /> : index + 1}
              </span>
              {index < steps.length - 1 ? (
                <span
                  className={`mx-1.5 h-0.5 flex-1 rounded-full ${done ? 'bg-success' : 'bg-surface-secondary'}`}
                />
              ) : null}
            </li>
          )
        })}
      </ol>
      <div className="mt-3 flex items-center justify-between text-xs">
        <span className="font-medium text-fg-title">
          {t(`onboarding.step.${state.currentStep}` as never)}
        </span>
        <span className="text-fg-muted">
          {t('onboarding.progress')} · {currentIndex + 1}/{steps.length} ·{' '}
          <span className="font-mono font-semibold text-primary">
            {Math.round(completion * 100)}%
          </span>
        </span>
      </div>
    </div>
  )
}
