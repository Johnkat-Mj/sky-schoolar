import { useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'

import { AuthAlert, AuthCard } from '~/components/auth/AuthCard'

type VerifySearch = { contact?: string }

export const Route = createFileRoute('/_auth/verify-email')({
  validateSearch: (search: Record<string, unknown>): VerifySearch => ({
    contact: typeof search.contact === 'string' ? search.contact : undefined,
  }),
  component: VerifyContactPage,
})

function VerifyContactPage() {
  const { contact } = Route.useSearch()
  const navigate = useNavigate()
  const [resent, setResent] = useState(false)
  const [verified, setVerified] = useState(false)

  return (
    <AuthCard
      eyebrow="Activation du compte"
      title={verified ? 'Compte confirmé' : 'Confirmez vos coordonnées'}
      description={verified ? 'Votre espace parent est prêt. Vous pouvez maintenant poursuivre.' : 'Nous avons envoyé un lien de confirmation pour protéger l’accès à votre espace.'}
      footer={!verified ? <Link to="/login" className="font-semibold text-primary hover:underline">Utiliser un autre compte</Link> : undefined}
    >
      <div className="text-center">
        <span className={`mx-auto flex size-16 items-center justify-center rounded-full text-2xl ${verified ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary'}`}>
          <span aria-hidden="true" className={`iconify ${verified ? 'ph--seal-check' : contact?.includes('@') ? 'ph--envelope-simple-open' : 'ph--chat-circle-dots'}`} />
        </span>
        {!verified ? (
          <>
            <p className="mt-4 text-xs text-fg-muted">Confirmation envoyée à</p>
            <p className="mt-1 text-sm font-semibold text-fg-title">{contact || 'votre adresse ou téléphone'}</p>
            {resent ? <div className="mt-4"><AuthAlert tone="success">Un nouveau message vient d’être envoyé.</AuthAlert></div> : null}
            <div className="mt-6 space-y-3">
              <Button className="w-full justify-center" onPress={() => setVerified(true)}>
                J’ai confirmé mes coordonnées
                <span aria-hidden="true" className="iconify ph--check" />
              </Button>
              <Button variant="ghost" intent="gray" className="w-full justify-center" onPress={() => setResent(true)}>
                Renvoyer le message
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="mt-4 text-sm leading-6 text-fg-muted">Vos coordonnées sont vérifiées. L’école peut maintenant traiter vos demandes de liaison avec les enfants.</p>
            <Button className="mt-6 w-full justify-center" onPress={() => void navigate({ to: '/espace-parent/dashboard' })}>
              Ouvrir mon espace parent
              <span aria-hidden="true" className="iconify ph--arrow-right" />
            </Button>
          </>
        )}
      </div>
    </AuthCard>
  )
}
