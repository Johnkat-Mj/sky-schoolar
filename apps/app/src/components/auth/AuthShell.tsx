import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'

/**
 * Shared chrome for every screen that happens before a user has a working
 * dashboard: login/register/forgot-password, and the school onboarding
 * wizard. Deliberately never wraps the dashboard shell (sidebar, header,
 * command palette) — those only make sense once a school is configured.
 */
export function AuthShell({
  children,
  contentClassName = 'w-full max-w-md',
}: {
  children: ReactNode
  contentClassName?: string
}) {
  return (
    <div className="min-h-screen bg-surface-background lg:grid lg:grid-cols-[minmax(360px,0.82fr)_1.18fr]">
      <aside className="relative hidden overflow-hidden bg-primary p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="absolute -right-24 -top-32 size-96 rounded-full border border-white/10 bg-white/5" />
        <div className="absolute -bottom-40 -left-24 size-[420px] rounded-full border border-white/10 bg-black/5" />
        <Link to="/" className="relative flex items-center gap-3 text-xl font-semibold">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white text-primary shadow-lg">
            <span aria-hidden="true" className="iconify ph--graduation-cap text-xl" />
          </span>
          Sky Scholar
        </Link>
        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-white/80">
            <span aria-hidden="true" className="iconify ph--shield-check" />
            Espace sécurisé de votre école
          </span>
          <h2 className="mt-6 text-3xl font-semibold leading-tight xl:text-4xl">
            Toute la gestion scolaire, au même endroit.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-white/70">
            Personnel et parents disposent chacun d’un accès adapté, sécurisé et utilisable sur
            téléphone comme sur ordinateur.
          </p>
          <div className="mt-8 grid max-w-md grid-cols-3 gap-3">
            <TrustItem icon="ph--lock-key" label="Accès protégé" />
            <TrustItem icon="ph--devices" label="Multi-appareil" />
            <TrustItem icon="ph--cloud-check" label="Données à jour" />
          </div>
        </div>
        <p className="relative text-xs text-white/50">
          © {new Date().getFullYear()} Sky Scholar · Données scolaires protégées
        </p>
      </aside>

      <main className="flex min-h-screen flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-background px-4 sm:px-7 lg:border-0 lg:bg-transparent">
          <Link to="/" className="flex items-center gap-2 font-semibold text-fg-title lg:hidden">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-white">
              <span aria-hidden="true" className="iconify ph--graduation-cap" />
            </span>
            Sky Scholar
          </Link>
        </header>
        <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8 sm:py-12">
          <div className={contentClassName}>{children}</div>
        </div>
      </main>
    </div>
  )
}

function TrustItem({ icon, label }: { icon: string; label: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/8 p-3">
      <span aria-hidden="true" className={`iconify ${icon} text-lg text-white/90`} />
      <p className="mt-2 text-[11px] leading-4 text-white/65">{label}</p>
    </div>
  )
}
