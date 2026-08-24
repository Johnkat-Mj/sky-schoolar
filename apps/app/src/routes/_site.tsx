import { Link, Outlet, createFileRoute, useParams } from '@tanstack/react-router'

export const Route = createFileRoute('/_site')({
  component: SiteLayoutComponent,
})

function SiteLayoutComponent() {
  const { school } = useParams({ strict: false })
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2 text-lg font-semibold text-fg-title sm:text-xl"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm text-white">
              <span aria-hidden="true" className="iconify ph--graduation-cap" />
            </span>
            Sky Scholar
          </Link>
          <nav className="flex items-center gap-2 text-sm text-fg-muted sm:gap-4">
            {school ? (
              <Link
                to="/$school/inscription"
                params={{ school }}
                className="rounded-lg border border-primary/20 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/5 sm:px-4"
              >
                S’inscrire
              </Link>
            ) : null}
            <Link
              to="/login"
              aria-label="Espace parent"
              className="flex size-9 items-center justify-center rounded-lg bg-primary text-white sm:size-auto sm:px-4 sm:py-2"
            >
              <span aria-hidden="true" className="iconify ph--user sm:hidden" />
              <span className="hidden text-xs font-semibold sm:inline">Espace parent</span>
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-border py-6 text-center text-sm text-fg-muted">
        © {new Date().getFullYear()} Sky Scholar
      </footer>
    </div>
  )
}
