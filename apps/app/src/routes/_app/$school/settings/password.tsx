import { useState, type FormEvent } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'

import { AuthAlert, PasswordField, PasswordStrength } from '~/components/auth/AuthCard'

export const Route = createFileRoute('/_app/$school/settings/password')({
  component: PasswordSettings,
})

function PasswordSettings() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setSaved(false)
    if (!currentPassword || !newPassword || !confirmation) {
      setError('Complétez les trois champs.')
      return
    }
    if (newPassword.length < 8) {
      setError('Le nouveau mot de passe doit contenir au moins 8 caractères.')
      return
    }
    if (newPassword !== confirmation) {
      setError('La confirmation ne correspond pas au nouveau mot de passe.')
      return
    }
    if (newPassword === currentPassword) {
      setError('Choisissez un mot de passe différent de l’ancien.')
      return
    }
    setError(null)
    setSaved(true)
    setCurrentPassword('')
    setNewPassword('')
    setConfirmation('')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Sécurité du compte</p>
        <h1 className="mt-1 text-2xl font-semibold text-fg-title">Mot de passe</h1>
        <p className="mt-1 text-sm text-fg-muted">Modifiez votre mot de passe et protégez l’accès à votre espace.</p>
      </header>

      {saved ? <AuthAlert tone="success">Votre mot de passe a été mis à jour. Les autres sessions seront déconnectées.</AuthAlert> : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_250px]">
        <form onSubmit={submit} className="space-y-5 rounded-2xl border border-border bg-background p-5 shadow-sm sm:p-6">
          <PasswordField label="Mot de passe actuel" value={currentPassword} onChange={setCurrentPassword} />
          <div className="border-t border-border pt-5">
            <PasswordField label="Nouveau mot de passe" value={newPassword} onChange={setNewPassword} placeholder="8 caractères minimum" autoComplete="new-password" />
            <div className="mt-2"><PasswordStrength value={newPassword} /></div>
          </div>
          <PasswordField label="Confirmer le nouveau mot de passe" value={confirmation} onChange={setConfirmation} placeholder="Saisissez-le à nouveau" autoComplete="new-password" />
          {error ? <AuthAlert>{error}</AuthAlert> : null}
          <div className="flex justify-end">
            <Button type="submit">
              Mettre à jour
              <span aria-hidden="true" className="iconify ph--check" />
            </Button>
          </div>
        </form>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-background p-5 shadow-sm">
            <span className="flex size-10 items-center justify-center rounded-xl bg-success/10 text-success">
              <span aria-hidden="true" className="iconify ph--shield-check" />
            </span>
            <h2 className="mt-4 text-sm font-semibold text-fg-title">Bonnes pratiques</h2>
            <ul className="mt-3 space-y-2 text-xs leading-5 text-fg-muted">
              <li>• Au moins 8 caractères</li>
              <li>• Une majuscule et un chiffre</li>
              <li>• Un symbole spécial</li>
              <li>• Aucun nom ou téléphone</li>
            </ul>
          </div>
          <div className="rounded-2xl bg-primary p-5 text-white">
            <span aria-hidden="true" className="iconify ph--devices text-xl" />
            <h2 className="mt-3 text-sm font-semibold">Sessions actives</h2>
            <p className="mt-1 text-xs leading-5 text-white/70">2 appareils utilisent actuellement votre compte.</p>
            <button type="button" className="mt-3 text-xs font-semibold text-white underline underline-offset-4">Gérer les appareils</button>
          </div>
        </aside>
      </div>
    </div>
  )
}
