import { useState, type ReactNode } from 'react'

import { Button } from '@schoolar/ui/jk/button'
import { Input, Label } from '@schoolar/ui/jk/input'

export function AuthCard({
  eyebrow,
  title,
  description,
  children,
  footer,
}: {
  eyebrow?: string
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-background shadow-lg shadow-black/5">
      <div className="px-5 pb-2 pt-6 sm:px-7 sm:pt-7">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>
        ) : null}
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-fg-title">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-fg-muted">{description}</p>
      </div>
      <div className="px-5 pb-6 pt-5 sm:px-7 sm:pb-7">{children}</div>
      {footer ? (
        <div className="border-t border-border bg-surface-background px-5 py-4 text-center text-xs text-fg-muted sm:px-7">
          {footer}
        </div>
      ) : null}
    </section>
  )
}

export function AuthField({
  label,
  value,
  onChange,
  onBlur,
  icon,
  errorMessage,
  ...props
}: {
  label: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  icon?: string
  errorMessage?: string
  type?: string
  placeholder?: string
  autoComplete?: string
}) {
  const invalid = Boolean(errorMessage)
  return (
    <div>
      <Label className="mb-2 text-xs text-fg-title">{label}</Label>
      <div className="relative">
        {icon ? (
          <span
            aria-hidden="true"
            className={`iconify ${icon} pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-fg-muted`}
          />
        ) : null}
        <Input
          aria-label={label}
          aria-invalid={invalid}
          value={value}
          onInput={event => onChange(event.currentTarget.value)}
          onBlur={onBlur}
          className={`h-10 w-full ${icon ? 'pl-9' : ''} ${invalid ? 'border-destructive focus:ring-destructive/40' : ''}`}
          {...props}
        />
      </div>
      {errorMessage ? <p className="mt-1.5 text-[11px] text-destructive">{errorMessage}</p> : null}
    </div>
  )
}

export function PasswordField({
  label,
  value,
  onChange,
  onBlur,
  errorMessage,
  placeholder = 'Votre mot de passe',
  autoComplete = 'current-password',
}: {
  label: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  errorMessage?: string
  placeholder?: string
  autoComplete?: string
}) {
  const [visible, setVisible] = useState(false)
  const invalid = Boolean(errorMessage)
  return (
    <div>
      <Label className="mb-2 text-xs text-fg-title">{label}</Label>
      <div className="relative">
        <span
          aria-hidden="true"
          className="iconify ph--lock-key pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-fg-muted"
        />
        <Input
          aria-label={label}
          aria-invalid={invalid}
          type={visible ? 'text' : 'password'}
          value={value}
          onInput={event => onChange(event.currentTarget.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`h-10 w-full px-9 ${invalid ? 'border-destructive focus:ring-destructive/40' : ''}`}
        />
        <Button
          variant="none"
          intent="none"
          size="none"
          onPress={() => setVisible(value => !value)}
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          className="absolute right-3 top-1/2 z-10 -translate-y-1/2 text-fg-muted hover:text-fg-title"
        >
          <span aria-hidden="true" className={`iconify ${visible ? 'ph--eye-slash' : 'ph--eye'}`} />
        </Button>
      </div>
      {errorMessage ? <p className="mt-1.5 text-[11px] text-destructive">{errorMessage}</p> : null}
    </div>
  )
}

export function AuthAlert({
  tone = 'danger',
  children,
}: {
  tone?: 'danger' | 'success' | 'info'
  children: ReactNode
}) {
  const styles =
    tone === 'success'
      ? 'border-success/20 bg-success/8 text-success'
      : tone === 'info'
        ? 'border-info/20 bg-info/8 text-info'
        : 'border-destructive/20 bg-destructive/8 text-destructive'
  return (
    <div
      role="alert"
      className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs leading-5 ${styles}`}
    >
      <span
        aria-hidden="true"
        className={`iconify mt-0.5 shrink-0 ${tone === 'success' ? 'ph--check-circle' : tone === 'info' ? 'ph--info' : 'ph--warning-circle'}`}
      />
      {children}
    </div>
  )
}

export function PasswordStrength({ value }: { value: string }) {
  const score = [
    value.length >= 8,
    /[A-Z]/.test(value),
    /\d/.test(value),
    /[^A-Za-z0-9]/.test(value),
  ].filter(Boolean).length
  const label = score <= 1 ? 'Faible' : score <= 2 ? 'Moyen' : 'Bon'
  const color = score <= 1 ? 'bg-destructive' : score <= 2 ? 'bg-warning' : 'bg-success'
  return (
    <div>
      <div className="grid grid-cols-4 gap-1">
        {[0, 1, 2, 3].map(index => (
          <span key={index} className={`h-1 rounded-full ${index < score ? color : 'bg-muted'}`} />
        ))}
      </div>
      <p className="mt-1.5 text-[10px] text-fg-muted">
        Sécurité : <span className="font-medium text-fg-title">{label}</span>
      </p>
    </div>
  )
}
