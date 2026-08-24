import { useState, type FormEvent } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Input } from '@schoolar/ui/jk/input'

import { AuthAlert, AuthCard } from '~/components/auth/AuthCard'

export const Route = createFileRoute('/_auth/two-factor-challenge')({
  component: TwoFactorChallenge,
})

function TwoFactorChallenge() {
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [recoveryMode, setRecoveryMode] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const expectedLength = recoveryMode ? 8 : 6
    if (code.replace(/\s/g, '').length < expectedLength) {
      setError(
        recoveryMode
          ? 'Saisissez un code de récupération complet.'
          : 'Le code doit contenir 6 chiffres.',
      )
      return
    }
    setError(null)
    void navigate({ to: '/login' })
  }

  return (
    <AuthCard
      eyebrow="Double authentification"
      title="Vérifiez votre identité"
      description={
        recoveryMode
          ? 'Utilisez l’un des codes de récupération enregistrés lors de l’activation.'
          : 'Saisissez le code à 6 chiffres généré par votre application d’authentification.'
      }
      footer={
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Annuler et se déconnecter
        </Link>
      }
    >
      <div className="mb-5 flex items-start gap-3 rounded-xl bg-primary/8 p-3 text-xs leading-5 text-fg-muted">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <span
            aria-hidden="true"
            className={`iconify ${recoveryMode ? 'ph--key' : 'ph--device-mobile'}`}
          />
        </span>
        <span>
          {recoveryMode
            ? 'Chaque code de récupération ne peut être utilisé qu’une fois.'
            : 'Ouvrez Google Authenticator, Microsoft Authenticator ou votre application habituelle.'}
        </span>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <Input
          aria-label={recoveryMode ? 'Code de récupération' : 'Code de vérification'}
          value={code}
          onInput={event =>
            setCode(
              event.currentTarget.value
                .toUpperCase()
                .replace(recoveryMode ? /[^A-Z0-9-]/g : /\D/g, '')
                .slice(0, recoveryMode ? 10 : 6),
            )
          }
          inputMode={recoveryMode ? 'text' : 'numeric'}
          autoComplete="one-time-code"
          placeholder={recoveryMode ? 'XXXX-XXXX' : '000000'}
          className="h-14 w-full text-center font-mono text-2xl tracking-[0.35em]"
        />
        {error ? <AuthAlert>{error}</AuthAlert> : null}
        <Button type="submit" className="h-10 w-full justify-center">
          Vérifier et continuer
          <span aria-hidden="true" className="iconify ph--arrow-right" />
        </Button>
      </form>
      <Button
        variant="ghost"
        intent="gray"
        size="sm"
        className="mx-auto mt-4 flex"
        onPress={() => {
          setRecoveryMode(value => !value)
          setCode('')
          setError(null)
        }}
      >
        {recoveryMode
          ? 'Utiliser l’application d’authentification'
          : 'Utiliser un code de récupération'}
      </Button>
    </AuthCard>
  )
}
