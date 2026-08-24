import { useState, type FormEvent } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'

import { AuthAlert, AuthCard, AuthField } from '~/components/auth/AuthCard'

export const Route = createFileRoute('/_auth/forgot-password')({
  component: ForgotPasswordPage,
})

function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState('')
  const [sentTo, setSentTo] = useState('')
  const [error, setError] = useState<string | null>(null)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!identifier.trim()) {
      setError('Saisissez votre adresse e-mail ou votre numéro de téléphone.')
      return
    }
    setError(null)
    setSentTo(identifier.trim())
  }

  if (sentTo) {
    return (
      <AuthCard
        eyebrow="Récupération du compte"
        title="Consultez vos messages"
        description="Si un compte correspond à ces informations, vous recevrez un lien ou un code de réinitialisation."
        footer={<Link to="/login" className="font-semibold text-primary hover:underline">Retour à la connexion</Link>}
      >
        <div className="text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-success/10 text-2xl text-success">
            <span aria-hidden="true" className="iconify ph--paper-plane-tilt" />
          </span>
          <p className="mt-4 text-xs text-fg-muted">Instructions envoyées à</p>
          <p className="mt-1 text-sm font-semibold text-fg-title">{sentTo}</p>
          <AuthAlert tone="info">
            Pour votre sécurité, le message reste identique même si aucun compte ne correspond à l’identifiant.
          </AuthAlert>
          <Button variant="outline" intent="gray" className="mt-5 w-full justify-center" onPress={() => setSentTo('')}>
            Utiliser un autre identifiant
          </Button>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      eyebrow="Récupération du compte"
      title="Mot de passe oublié ?"
      description="Nous vous enverrons les instructions permettant de retrouver l’accès à votre compte."
      footer={<Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"><span aria-hidden="true" className="iconify ph--arrow-left" /> Retour à la connexion</Link>}
    >
      <form onSubmit={submit} className="space-y-4">
        <AuthField label="E-mail ou téléphone" value={identifier} onChange={setIdentifier} icon="ph--at" placeholder="nom@ecole.cd ou +243…" autoComplete="username" />
        {error ? <AuthAlert>{error}</AuthAlert> : null}
        <Button type="submit" className="h-10 w-full justify-center">
          Envoyer les instructions
          <span aria-hidden="true" className="iconify ph--arrow-right" />
        </Button>
      </form>
    </AuthCard>
  )
}
