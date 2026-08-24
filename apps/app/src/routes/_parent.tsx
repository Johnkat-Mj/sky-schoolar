import { Outlet, createFileRoute } from '@tanstack/react-router'

// Pathless layout racine pour le portail "parent" (/espace-parent/...).
// La plupart des pages enfants vivent sous /espace-parent/* — voir `_parent/parent.tsx`
// et `_parent/parent/*.tsx`. Ce layout fournit le shell commun (sidebar, header)
// pour la partie parentconnectée.
export const Route = createFileRoute('/_parent')({
  // Plus tard : beforeLoad vérifie auth + rôle parent.
  component: ParentLayoutComponent,
})

function ParentLayoutComponent() {
  return (
    <div className="min-h-screen bg-surface-background">
      <Outlet />
    </div>
  )
}