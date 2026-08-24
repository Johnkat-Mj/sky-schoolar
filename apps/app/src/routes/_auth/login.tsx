import { useState, type FormEvent } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'

import { Button } from '@schoolar/ui/jk/button'

import { AuthAlert, AuthCard, AuthField, PasswordField } from '~/components/auth/AuthCard'
import { fetchSchools, loginWithCredentials } from '~/shared/api/session'
import { resolveLoginDestination } from '~/shared/auth/resolve-login-destination'

type AccessType = 'staff' | 'parent'

export const Route = createFileRoute('/_auth/login')({
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
  const [accessType, setAccessType] = useState<AccessType>('staff')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const loginMutation = useMutation({
    mutationFn: loginWithCredentials,
    onSuccess: async user => {
      const schools = await fetchSchools()
      const destination = resolveLoginDestination(schools, user.defaultSchoolId)
      if (destination.kind === 'onboarding') await navigate({ to: '/onboarding' })
      else await navigate({ to: '/$school/dashboard', params: { school: destination.slug } })
    },
    onError: () => {
      setError('Impossible de vous connecter. Vérifiez vos identifiants.')
    },
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!identifier.trim() || !password) {
      setError('Renseignez votre identifiant et votre mot de passe.')
      return
    }
    if (password.length < 6) {
      setError('Le mot de passe saisi est trop court.')
      return
    }
    setError(null)
    loginMutation.mutate({ email: identifier.trim(), password })
  }

  const switchAccess = (type: AccessType) => {
    setAccessType(type)
    setIdentifier('')
    setPassword('')
    setError(null)
  }

  return (
    <AuthCard
      eyebrow="Connexion sécurisée"
      title="Bienvenue"
      description="Choisissez votre espace, puis saisissez vos informations d’accès."
      footer={
        accessType === 'parent' ? (
          <>
            Pas encore de compte ?{' '}
            <Link to="/register" className="font-semibold text-primary hover:underline">
              Créer mon espace parent
            </Link>
          </>
        ) : (
          <>Votre accès est créé par l’administrateur de l’école.</>
        )
      }
    >
      <div className="mb-5 grid grid-cols-2 rounded-xl bg-surface-background p-1">
        <AccessButton
          active={accessType === 'staff'}
          icon="ph--identification-card"
          onPress={() => switchAccess('staff')}
        >
          Personnel
        </AccessButton>
        <AccessButton
          active={accessType === 'parent'}
          icon="ph--users-three"
          onPress={() => switchAccess('parent')}
        >
          Parent
        </AccessButton>
      </div>

      <form onSubmit={submit} className="space-y-4">
        {accessType === 'staff' ? (
          <AuthField
            label="Adresse e-mail professionnelle"
            type="email"
            value={identifier}
            onChange={setIdentifier}
            icon="ph--envelope"
            placeholder="nom@ecole.cd"
            autoComplete="username"
          />
        ) : (
          <AuthField
            label="Téléphone ou adresse e-mail"
            value={identifier}
            onChange={setIdentifier}
            icon="ph--phone"
            placeholder="+243 812 345 678"
            autoComplete="username"
          />
        )}
        <div>
          <div className="mb-2 flex items-center justify-end">
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-primary hover:underline"
            >
              Mot de passe oublié ?
            </Link>
          </div>
          <PasswordField label="Mot de passe" value={password} onChange={setPassword} />
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-fg-muted">
          <input
            type="checkbox"
            checked={remember}
            onChange={event => setRemember(event.target.checked)}
            className="size-4 rounded accent-primary"
          />
          Rester connecté sur cet appareil
        </label>
        {error ? <AuthAlert>{error}</AuthAlert> : null}
        <Button
          type="submit"
          isPending={loginMutation.isPending}
          className="h-10 w-full justify-center"
        >
          {loginMutation.isPending
            ? 'Connexion en cours…'
            : `Accéder à l’espace ${accessType === 'staff' ? 'personnel' : 'parent'}`}
          {!loginMutation.isPending ? (
            <span aria-hidden="true" className="iconify ph--arrow-right" />
          ) : null}
        </Button>
      </form>

      {accessType === 'parent' ? (
        <div className="mt-5 flex items-start gap-2 rounded-xl bg-info/8 px-3 py-2.5 text-[11px] leading-5 text-fg-muted">
          <span aria-hidden="true" className="iconify ph--info mt-0.5 shrink-0 text-info" />
          Vous pouvez inscrire un enfant sans compte. Le compte parent sert au suivi scolaire, aux
          reçus et aux messages.
        </div>
      ) : null}
    </AuthCard>
  )
}

function AccessButton({
  active,
  icon,
  onPress,
  children,
}: {
  active: boolean
  icon: string
  onPress: () => void
  children: string
}) {
  return (
    <Button
      variant="none"
      intent="none"
      size="none"
      onPress={onPress}
      className={`flex h-9 items-center justify-center gap-2 rounded-lg text-xs font-semibold transition ${active ? 'bg-background text-primary shadow-sm ring-1 ring-border' : 'text-fg-muted hover:text-fg-title'}`}
    >
      <span aria-hidden="true" className={`iconify ${icon}`} />
      {children}
    </Button>
  )
}
