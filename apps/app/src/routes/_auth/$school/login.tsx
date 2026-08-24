import { useState, type FormEvent } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'

import { Button } from '@schoolar/ui/jk/button'

import { AuthAlert, AuthCard, AuthField, PasswordField } from '~/components/auth/AuthCard'
import { fetchSchools, loginWithCredentials } from '~/shared/api/session'

export const Route = createFileRoute('/_auth/$school/login')({
  component: SchoolLoginPage,
})

function SchoolLoginPage() {
  const { school } = Route.useParams()
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const loginMutation = useMutation({
    mutationFn: loginWithCredentials,
    onSuccess: async () => {
      const schools = await fetchSchools()
      const target = schools.find(item => item.slug === school)
      if (!target) {
        setError('Vous n’avez pas accès à cette école.')
        return
      }
      await navigate({ to: '/$school/dashboard', params: { school } })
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

  return (
    <AuthCard
      eyebrow="Connexion sécurisée"
      title="Bienvenue"
      description="Connectez-vous à l’espace de votre école."
      footer={<>Votre accès est créé par l’administrateur de l’école.</>}
    >
      <form onSubmit={submit} className="space-y-4">
        <AuthField
          label="Adresse e-mail professionnelle"
          type="email"
          value={identifier}
          onChange={setIdentifier}
          icon="ph--envelope"
          placeholder="nom@ecole.cd"
          autoComplete="username"
        />
        <PasswordField label="Mot de passe" value={password} onChange={setPassword} />
        {error ? <AuthAlert>{error}</AuthAlert> : null}
        <Button
          type="submit"
          isPending={loginMutation.isPending}
          className="h-10 w-full justify-center"
        >
          {loginMutation.isPending ? 'Connexion en cours…' : 'Accéder à l’espace personnel'}
          {!loginMutation.isPending ? (
            <span aria-hidden="true" className="iconify ph--arrow-right" />
          ) : null}
        </Button>
      </form>
    </AuthCard>
  )
}
