import { useState, type FormEvent } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'

import { Button } from '@schoolar/ui/jk/button'

import {
  AuthAlert,
  AuthCard,
  AuthField,
  PasswordField,
  PasswordStrength,
} from '~/components/auth/AuthCard'
import { registerStaffAccount } from '~/shared/api/session'

type AccessType = 'staff' | 'parent'

export const Route = createFileRoute('/_auth/register')({
  component: RegisterPage,
})

function RegisterPage() {
  const [accessType, setAccessType] = useState<AccessType>('staff')

  return (
    <AuthCard
      eyebrow={accessType === 'staff' ? 'Nouvelle école' : 'Espace parent'}
      title="Créer votre compte"
      description={
        accessType === 'staff'
          ? 'Créez votre compte propriétaire pour inscrire votre école et configurer son espace.'
          : 'Retrouvez les enfants liés à votre numéro, les paiements, reçus et messages de l’école.'
      }
      footer={
        <>
          Déjà un compte ?{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Se connecter
          </Link>
        </>
      }
    >
      <div className="mb-5 grid grid-cols-2 rounded-xl bg-surface-background p-1">
        <AccessButton
          active={accessType === 'staff'}
          icon="ph--buildings"
          onPress={() => setAccessType('staff')}
        >
          École
        </AccessButton>
        <AccessButton
          active={accessType === 'parent'}
          icon="ph--users-three"
          onPress={() => setAccessType('parent')}
        >
          Parent
        </AccessButton>
      </div>
      {accessType === 'staff' ? <StaffRegisterForm /> : <ParentRegisterForm />}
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function staffFieldErrors(fields: {
  name: string
  email: string
  password: string
  confirmation: string
}) {
  const errors: Partial<Record<'name' | 'email' | 'password' | 'confirmation', string>> = {}
  if (!fields.name.trim()) errors.name = 'Renseignez votre nom complet.'
  else if (fields.name.trim().length < 2) errors.name = 'Ce nom est trop court.'
  if (!fields.email.trim()) errors.email = 'Renseignez votre adresse e-mail.'
  else if (!EMAIL_PATTERN.test(fields.email.trim()))
    errors.email = 'Cette adresse e-mail n’est pas valide.'
  if (!fields.password) errors.password = 'Choisissez un mot de passe.'
  else if (fields.password.length < 8)
    errors.password = 'Le mot de passe doit contenir au moins 8 caractères.'
  if (!fields.confirmation) errors.confirmation = 'Confirmez le mot de passe.'
  else if (fields.confirmation !== fields.password)
    errors.confirmation = 'Les deux mots de passe ne correspondent pas.'
  return errors
}

function StaffRegisterForm() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [error, setError] = useState<string | null>(null)
  const mutation = useMutation({
    mutationFn: registerStaffAccount,
    onSuccess: () => void navigate({ to: '/onboarding' }),
    onError: (mutationError: Error) => setError(mutationError.message),
  })

  const errors = staffFieldErrors({ name, email, password, confirmation })
  const touch = (field: string) => setTouched(current => ({ ...current, [field]: true }))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched({ name: true, email: true, password: true, confirmation: true })
    if (Object.keys(errors).length > 0) return
    setError(null)
    mutation.mutate({
      fullName: name.trim(),
      email: email.trim(),
      password,
      passwordConfirmation: confirmation,
    })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <AuthField
        label="Nom complet *"
        value={name}
        onChange={setName}
        onBlur={() => touch('name')}
        errorMessage={touched.name ? errors.name : undefined}
        icon="ph--user"
        placeholder="Votre nom et prénom"
        autoComplete="name"
      />
      <AuthField
        label="Adresse e-mail professionnelle *"
        type="email"
        value={email}
        onChange={setEmail}
        onBlur={() => touch('email')}
        errorMessage={touched.email ? errors.email : undefined}
        icon="ph--envelope"
        placeholder="nom@ecole.cd"
        autoComplete="username"
      />
      <PasswordField
        label="Mot de passe *"
        value={password}
        onChange={setPassword}
        onBlur={() => touch('password')}
        errorMessage={touched.password ? errors.password : undefined}
        placeholder="8 caractères minimum"
        autoComplete="new-password"
      />
      <PasswordStrength value={password} />
      <PasswordField
        label="Confirmer le mot de passe *"
        value={confirmation}
        onChange={setConfirmation}
        onBlur={() => touch('confirmation')}
        errorMessage={touched.confirmation ? errors.confirmation : undefined}
        placeholder="Saisissez-le à nouveau"
        autoComplete="new-password"
      />
      {error ? <AuthAlert>{error}</AuthAlert> : null}
      <Button type="submit" isPending={mutation.isPending} className="h-10 w-full justify-center">
        {mutation.isPending ? 'Création en cours…' : 'Créer mon compte et mon école'}
        {!mutation.isPending ? (
          <span aria-hidden="true" className="iconify ph--arrow-right" />
        ) : null}
      </Button>
      <div className="rounded-xl bg-surface-background p-3 text-[11px] leading-5 text-fg-muted">
        <span aria-hidden="true" className="iconify ph--info mr-1 text-info" />
        L’étape suivante vous permet de créer votre école et de configurer son espace.
      </div>
    </form>
  )
}

function parentFieldErrors(fields: {
  name: string
  phone: string
  password: string
  confirmation: string
}) {
  const errors: Partial<Record<'name' | 'phone' | 'password' | 'confirmation', string>> = {}
  if (!fields.name.trim()) errors.name = 'Renseignez votre nom complet.'
  else if (fields.name.trim().length < 2) errors.name = 'Ce nom est trop court.'
  if (!fields.phone.trim()) errors.phone = 'Renseignez votre numéro de téléphone.'
  if (!fields.password) errors.password = 'Choisissez un mot de passe.'
  else if (fields.password.length < 8)
    errors.password = 'Le mot de passe doit contenir au moins 8 caractères.'
  if (!fields.confirmation) errors.confirmation = 'Confirmez le mot de passe.'
  else if (fields.confirmation !== fields.password)
    errors.confirmation = 'Les deux mots de passe ne correspondent pas.'
  return errors
}

function ParentRegisterForm() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [requestNumber, setRequestNumber] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [error, setError] = useState<string | null>(null)

  const errors = parentFieldErrors({ name, phone, password, confirmation })
  const touch = (field: string) => setTouched(current => ({ ...current, [field]: true }))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched({ name: true, phone: true, password: true, confirmation: true })
    if (Object.keys(errors).length > 0) return
    if (!accepted) {
      setError('Vous devez accepter les conditions d’utilisation.')
      return
    }
    setError(null)
    void navigate({ to: '/verify-email', search: { contact: email || phone } })
  }

  return (
    <>
      <form onSubmit={submit} noValidate className="space-y-4">
        <AuthField
          label="Nom complet *"
          value={name}
          onChange={setName}
          onBlur={() => touch('name')}
          errorMessage={touched.name ? errors.name : undefined}
          icon="ph--user"
          placeholder="Votre nom et prénom"
          autoComplete="name"
        />
        <AuthField
          label="Téléphone *"
          type="tel"
          value={phone}
          onChange={setPhone}
          onBlur={() => touch('phone')}
          errorMessage={touched.phone ? errors.phone : undefined}
          icon="ph--phone"
          placeholder="+243 812 345 678"
          autoComplete="tel"
        />
        <AuthField
          label="Adresse e-mail"
          type="email"
          value={email}
          onChange={setEmail}
          icon="ph--envelope"
          placeholder="Optionnel"
          autoComplete="email"
        />
        <AuthField
          label="Numéro d’une demande récente"
          value={requestNumber}
          onChange={setRequestNumber}
          icon="ph--file-text"
          placeholder="Optionnel · Ex. SS-2026-4821"
        />
        <PasswordField
          label="Mot de passe *"
          value={password}
          onChange={setPassword}
          onBlur={() => touch('password')}
          errorMessage={touched.password ? errors.password : undefined}
          placeholder="8 caractères minimum"
          autoComplete="new-password"
        />
        <PasswordStrength value={password} />
        <PasswordField
          label="Confirmer le mot de passe *"
          value={confirmation}
          onChange={setConfirmation}
          onBlur={() => touch('confirmation')}
          errorMessage={touched.confirmation ? errors.confirmation : undefined}
          placeholder="Saisissez-le à nouveau"
          autoComplete="new-password"
        />
        <label className="flex cursor-pointer items-start gap-2.5 text-[11px] leading-5 text-fg-muted">
          <input
            type="checkbox"
            checked={accepted}
            onChange={event => setAccepted(event.target.checked)}
            className="mt-1 size-4 shrink-0 accent-primary"
          />
          <span>
            J’accepte les conditions d’utilisation et le traitement de mes données pour la gestion
            scolaire de mes enfants.
          </span>
        </label>
        {error ? <AuthAlert>{error}</AuthAlert> : null}
        <Button type="submit" className="h-10 w-full justify-center">
          Créer mon compte parent
          <span aria-hidden="true" className="iconify ph--arrow-right" />
        </Button>
      </form>
      <div className="mt-5 rounded-xl bg-surface-background p-3 text-[11px] leading-5 text-fg-muted">
        <span aria-hidden="true" className="iconify ph--shield-check mr-1 text-success" />
        L’école devra confirmer la liaison avec chaque enfant avant l’affichage de ses informations.
      </div>
    </>
  )
}
