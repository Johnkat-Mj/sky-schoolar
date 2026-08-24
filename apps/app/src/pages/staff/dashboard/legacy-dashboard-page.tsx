import { Button } from '@schoolar/ui/jk/button'
import { Card } from '@schoolar/ui/jk/card'
import { StatusBadge, type StatusBadgeTone } from '@schoolar/ui/molecules/status-badge'
import { cx } from '@schoolar/ui/lib/utils'

import {
  collectionBreakdown,
  dashboardKpis,
  operationalAlerts,
  recentEnrollments,
  recentPayments,
  weeklyCollections,
  type OperationalAlertTone,
} from '~/data/dashboard'

const kpiToneClasses = {
  primary: 'bg-primary/10 text-primary ring-primary/15',
  warning: 'bg-warning/10 text-warning ring-warning/15',
  success: 'bg-success/10 text-success ring-success/15',
  danger: 'bg-destructive/10 text-destructive ring-destructive/15',
}

const paymentStatusTone: Record<string, StatusBadgeTone> = {
  Payé: 'success',
  Partiel: 'warning',
}

const enrollmentStatusTone: Record<string, StatusBadgeTone> = {
  'En attente': 'warning',
  'À vérifier': 'info',
  'Documents': 'danger',
}

export function LegacyDashboardPage({ view }: { view?: 'activity' | 'alerts' }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-background">
      <div className="mx-auto w-full max-w-[1600px] space-y-5 px-3 py-4 sm:px-5 sm:py-5 xl:px-6">
        {!view ? <DashboardOverview /> : null}
        {view === 'activity' ? <DashboardActivity /> : null}
        {view === 'alerts' ? <DashboardAlerts /> : null}
      </div>
    </div>
  )
}

function DashboardOverview() {
  return (
    <>
      <WelcomeHeader />
      <section
        aria-label="Indicateurs principaux"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {dashboardKpis.map(kpi => (
          <Card key={kpi.id} shadow={false} className="overflow-hidden p-0">
            <div className="flex items-start gap-3 p-4">
              <span
                className={cx(
                  'flex size-10 shrink-0 items-center justify-center rounded-ui ring-1 ring-inset',
                  kpiToneClasses[kpi.tone],
                )}
              >
                <span aria-hidden="true" className={cx('iconify text-lg', kpi.icon)} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-fg-muted">{kpi.label}</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-fg-title">
                  {kpi.value}
                </p>
              </div>
              <span className="rounded-ui bg-surface-background px-2 py-1 text-[11px] font-semibold text-fg-muted">
                {kpi.trend}
              </span>
            </div>
            <div className="border-t border-border bg-surface-background/60 px-4 py-2.5 text-xs text-fg-muted">
              {kpi.helper}
            </div>
          </Card>
        ))}
      </section>
      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.8fr)]">
        <CollectionsChart />
        <CollectionProgress />
      </section>
      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.85fr)]">
        <RecentPayments />
        <RecentEnrollments />
      </section>
    </>
  )
}

function DashboardActivity() {
  return (
    <>
      <DashboardViewHeader
        eyebrow="Suivi opérationnel"
        title="Activité récente"
        description="Les derniers paiements et dossiers enregistrés dans l’établissement."
      />
      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.85fr)]">
        <RecentPayments />
        <RecentEnrollments />
      </section>
    </>
  )
}

const alertToneClasses: Record<OperationalAlertTone, string> = {
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-destructive/10 text-destructive',
  info: 'bg-info/10 text-info',
  success: 'bg-success/10 text-success',
}

function DashboardAlerts() {
  return (
    <>
      <DashboardViewHeader
        eyebrow="Points d’attention"
        title="Alertes"
        description="Les situations qui nécessitent une vérification ou une action de votre équipe."
      />
      <section aria-label="Alertes actives" className="grid gap-3 lg:grid-cols-3">
        {operationalAlerts.map(alert => (
          <Card key={alert.id} shadow={false} className="flex gap-3 p-4">
            <span
              className={cx(
                'flex size-10 shrink-0 items-center justify-center rounded-ui',
                alertToneClasses[alert.tone],
              )}
            >
              <span aria-hidden="true" className={cx('iconify text-lg', alert.icon)} />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-fg-title">{alert.title}</h3>
              <p className="mt-1 text-xs leading-5 text-fg-muted">{alert.description}</p>
              <a
                href={alert.href}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary"
              >
                {alert.actionLabel}
                <span aria-hidden="true" className="iconify ph--caret-right" />
              </a>
            </div>
          </Card>
        ))}
      </section>
      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.8fr)]">
        <CollectionProgress />
        <RecentEnrollments />
      </section>
    </>
  )
}

function DashboardViewHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <header>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">{eyebrow}</p>
      <h2 className="mt-1 text-xl font-semibold tracking-tight text-fg-title sm:text-2xl">
        {title}
      </h2>
      <p className="mt-1 text-sm text-fg-muted">{description}</p>
    </header>
  )
}

function WelcomeHeader() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
          Lundi 13 juillet 2026
        </p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight text-fg-title sm:text-2xl">
          Bonjour Grâce, voici l’essentiel.
        </h2>
        <p className="mt-1 text-sm text-fg-muted">
          Les encaissements progressent et 7 dossiers nécessitent une action aujourd’hui.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" intent="gray" size="sm" className="gap-2">
          <span aria-hidden="true" className="iconify ph--download-simple" />
          <span className="hidden sm:inline">Exporter le résumé</span>
          <span className="sm:hidden">Exporter</span>
        </Button>
        <Button variant="solid" intent="primary" size="sm" className="gap-2">
          <span aria-hidden="true" className="iconify ph--receipt" />
          Nouveau paiement
        </Button>
      </div>
    </div>
  )
}

function SectionHeading({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h3 className="text-sm font-semibold text-fg-title">{title}</h3>
        <p className="mt-0.5 text-xs text-fg-muted">{description}</p>
      </div>
      {action}
    </div>
  )
}

function CollectionsChart() {
  return (
    <Card shadow={false} className="p-4 sm:p-5">
      <SectionHeading
        title="Encaissements de la semaine"
        description="Montants consolidés en devise de base (USD)"
        action={
          <Button variant="ghost" intent="gray" size="sm" className="gap-1.5">
            Cette semaine
            <span aria-hidden="true" className="iconify ph--caret-down" />
          </Button>
        }
      />
      <div
        className="mt-6 grid h-52 grid-cols-7 items-end gap-2 sm:gap-4"
        aria-label="Graphique des encaissements journaliers"
      >
        {weeklyCollections.map((item, index) => (
          <div
            key={item.day}
            className="group flex h-full min-w-0 flex-col items-center justify-end gap-2"
          >
            <span className="invisible rounded-ui bg-fg-title px-1.5 py-1 text-[10px] font-medium whitespace-nowrap text-background shadow-sm group-hover:visible group-focus-within:visible">
              {item.amount}
            </span>
            <div className="flex h-36 w-full max-w-12 items-end rounded-ui bg-surface-background p-1 ring-1 ring-inset ring-border">
              <div
                className={cx(
                  'w-full rounded-ui transition-all duration-300',
                  index === weeklyCollections.length - 1
                    ? 'bg-primary'
                    : 'bg-primary/35 group-hover:bg-primary/55',
                )}
                style={{ height: `${item.value}%` }}
              />
            </div>
            <span
              className={cx(
                'text-[11px] font-medium',
                index === weeklyCollections.length - 1 ? 'text-primary' : 'text-fg-muted',
              )}
            >
              {item.day}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 text-xs text-fg-muted">
        <span>
          <strong className="font-semibold text-fg-title">47 360 $</strong> encaissés
        </span>
        <span>
          <strong className="font-semibold text-success">+9,2 %</strong> vs semaine passée
        </span>
        <span className="ml-auto flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-primary" /> Données à jour
        </span>
      </div>
    </Card>
  )
}

function CollectionProgress() {
  return (
    <Card shadow={false} className="p-4 sm:p-5">
      <SectionHeading title="Objectif de recouvrement" description="Année scolaire 2025—2026" />
      <div className="inner-radius mt-5 bg-primary px-4 py-4 text-white">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs text-white/70">Taux global</p>
            <p className="mt-1 text-3xl font-semibold">68,4 %</p>
          </div>
          <span className="rounded-ui bg-white/12 px-2.5 py-1.5 text-xs font-medium">
            +4,6 pts ce mois
          </span>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20">
          <div className="h-full w-[68.4%] rounded-full bg-white" />
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-white/70">
          <span>92 420 $ perçus</span>
          <span>135 200 $ attendus</span>
        </div>
      </div>
      <div className="mt-5 space-y-4">
        {collectionBreakdown.map(item => (
          <div key={item.label}>
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="font-medium text-fg-title">{item.label}</span>
              <span className="tabular-nums text-fg-muted">{item.amount}</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className={cx('h-full rounded-full', item.color)}
                style={{ width: `${item.percent}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}

function RecentPayments() {
  return (
    <Card shadow={false} className="overflow-hidden p-0">
      <div className="p-4 sm:p-5">
        <SectionHeading
          title="Paiements récents"
          description="Derniers encaissements enregistrés aujourd’hui"
          action={
            <Button variant="ghost" intent="gray" size="sm">
              Voir tout
            </Button>
          }
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[660px] border-separate border-spacing-0 text-left text-sm">
          <thead className="bg-surface-background text-[11px] font-semibold uppercase tracking-[0.06em] text-fg-muted">
            <tr>
              <th className="border-b border-border px-5 py-2.5">Élève</th>
              <th className="border-b border-l border-border px-3 py-2.5">Reçu</th>
              <th className="border-b border-l border-border px-3 py-2.5">Mode</th>
              <th className="border-b border-l border-border px-3 py-2.5 text-right">Montant</th>
              <th className="border-b border-l border-border px-5 py-2.5 text-right">Statut</th>
            </tr>
          </thead>
          <tbody>
            {recentPayments.map(payment => (
              <tr
                key={payment.id}
                className="group transition-colors hover:bg-surface-background/70"
              >
                <td className="border-b border-border px-5 py-3 group-last:border-b-0">
                  <div className="flex items-center gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary ring-1 ring-inset ring-primary/15">
                      {payment.student
                        .split(' ')
                        .map(part => part[0])
                        .join('')
                        .slice(0, 2)}
                    </span>
                    <span>
                      <span className="block font-medium text-fg-title">{payment.student}</span>
                      <span className="block text-xs text-fg-muted">{payment.className}</span>
                    </span>
                  </div>
                </td>
                <td className="border-b border-l border-border px-3 py-3 group-last:border-b-0">
                  <span className="font-mono text-xs text-fg">{payment.id}</span>
                  <span className="block text-[11px] text-fg-muted">{payment.time}</span>
                </td>
                <td className="border-b border-l border-border px-3 py-3 text-xs text-fg-muted group-last:border-b-0">
                  {payment.method}
                </td>
                <td className="border-b border-l border-border px-3 py-3 text-right font-semibold tabular-nums text-fg-title group-last:border-b-0">
                  {payment.amount}
                </td>
                <td className="border-b border-l border-border px-5 py-3 text-right group-last:border-b-0">
                  <StatusBadge tone={paymentStatusTone[payment.status]}>
                    {payment.status}
                  </StatusBadge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

function RecentEnrollments() {
  return (
    <Card shadow={false} className="p-4 sm:p-5">
      <SectionHeading
        title="Dossiers à examiner"
        description="Inscriptions récemment soumises"
        action={
          <span className="flex size-7 items-center justify-center rounded-full bg-warning/10 text-xs font-semibold text-warning">
            7
          </span>
        }
      />
      <div className="mt-4 divide-y divide-border">
        {recentEnrollments.map(enrollment => (
          <button
            key={enrollment.id}
            type="button"
            className="flex w-full items-start gap-3 py-3.5 text-left transition-colors hover:bg-surface-background focus-visible:outline-2 focus-visible:primary"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-ui bg-surface-background text-fg-muted ring-1 ring-border">
              <span aria-hidden="true" className="iconify ph--file-text" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-start justify-between gap-2">
                <span className="truncate text-sm font-semibold text-fg-title">
                  {enrollment.student}
                </span>
                <StatusBadge tone={enrollmentStatusTone[enrollment.status]}>
                  {enrollment.status}
                </StatusBadge>
              </span>
              <span className="mt-0.5 block truncate text-xs text-fg-muted">
                {enrollment.requestType} · {enrollment.className}
              </span>
              <span className="mt-1 block text-[11px] text-fg-muted">
                {enrollment.id} · {enrollment.submittedAt}
              </span>
            </span>
          </button>
        ))}
      </div>
      <Button
        variant="outline"
        intent="gray"
        size="sm"
        className="mt-4 w-full justify-center gap-2"
      >
        Ouvrir la file des inscriptions
        <span aria-hidden="true" className="iconify ph--arrow-right" />
      </Button>
    </Card>
  )
}
