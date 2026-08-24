import { useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { MoneyAmount } from '@schoolar/ui/molecules/money-amount'
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import { parentChildren, parentPayments, parentRequests } from '~/data/parent-portal'

export const Route = createFileRoute('/_parent/espace-parent/student/$id')({
  component: ParentStudentPage,
})

type StudentTab = 'overview' | 'finance' | 'history' | 'documents'

function ParentStudentPage() {
  const { id } = Route.useParams()
  const [tab, setTab] = useState<StudentTab>('overview')
  const child = parentChildren.find(item => item.id === id) ?? parentChildren[0]
  if (!child) return null
  const payments = parentPayments.filter(payment => payment.childId === child.id)
  const requests = parentRequests.filter(request => request.childId === child.id)
  const paidPercent = Math.round((child.completedFees / child.totalFees) * 100)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/espace-parent/dashboard"
            className="flex size-9 items-center justify-center rounded-lg border border-border bg-background text-fg-muted hover:text-primary"
            aria-label="Retour à l’accueil"
          >
            <span aria-hidden="true" className="iconify ph--arrow-left" />
          </Link>
          <div>
            <p className="text-xs text-fg-muted">Dossier de l’enfant</p>
            <h1 className="text-xl font-semibold text-fg-title">{child.name}</h1>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" intent="gray" size="sm">
            <span aria-hidden="true" className="iconify ph--download-simple" />
            Attestation
          </Button>
          <Button variant="solid" intent="primary" size="sm">
            <span aria-hidden="true" className="iconify ph--chat-circle-text" />
            Contacter l’école
          </Button>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
        <div className="relative bg-primary p-5 text-white sm:p-6">
          <div className="absolute right-0 top-0 size-40 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex flex-wrap items-start gap-4">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-white/15 text-lg font-semibold backdrop-blur">
              {child.initials}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold">{child.name}</h2>
                <span className="rounded-full bg-white/15 px-2 py-1 text-[10px] font-medium">
                  Élève actif
                </span>
              </div>
              <p className="mt-1 text-xs text-white/75">
                {child.matricule} · {child.className} · {child.section}
              </p>
              <p className="mt-2 text-[11px] text-white/65">Titulaire : {child.teacherName}</p>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-3 text-right">
              <p className="text-[10px] text-white/60">Année scolaire</p>
              <p className="mt-1 text-sm font-semibold">2025—2026</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4">
          <ProfileMetric label="Assiduité" value={`${child.attendanceRate} %`} tone="success" />
          <ProfileMetric
            label="Solde"
            value={`${child.balance} $`}
            tone={child.balance ? 'warning' : 'success'}
          />
          <ProfileMetric
            label="Frais réglés"
            value={`${child.completedFees}/${child.totalFees}`}
            tone="primary"
          />
          <ProfileMetric label="Prochaine classe" value={child.nextClassName} tone="info" />
        </div>
      </section>

      <div className="flex gap-1 overflow-x-auto border-b border-border">
        <Tab active={tab === 'overview'} onClick={() => setTab('overview')}>
          Vue d’ensemble
        </Tab>
        <Tab active={tab === 'finance'} onClick={() => setTab('finance')}>
          Finances{' '}
          <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px]">
            {payments.length}
          </span>
        </Tab>
        <Tab active={tab === 'history'} onClick={() => setTab('history')}>
          Parcours scolaire
        </Tab>
        <Tab active={tab === 'documents'} onClick={() => setTab('documents')}>
          Documents
        </Tab>
      </div>

      {tab === 'overview' ? (
        <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            <PortalSection title="Situation actuelle" icon="ph--student">
              <div className="grid gap-3 sm:grid-cols-2">
                <InfoCard
                  label="Classe"
                  value={child.className}
                  helper={child.section}
                  icon="ph--chalkboard-teacher"
                />
                <InfoCard
                  label="Titulaire"
                  value={child.teacherName}
                  helper={child.teacherPhone}
                  icon="ph--user-circle"
                />
                <InfoCard
                  label="Date de naissance"
                  value={child.birthDate}
                  helper="Dossier vérifié"
                  icon="ph--cake"
                />
                <InfoCard
                  label="Matricule"
                  value={child.matricule}
                  helper="Identifiant permanent"
                  icon="ph--identification-card"
                />
              </div>
            </PortalSection>
            <PortalSection title="Progression des frais" icon="ph--chart-donut">
              <div className="flex items-center gap-4">
                <div
                  className="relative flex size-20 shrink-0 items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(var(--color-primary) ${paidPercent}%, var(--color-bg-muted) 0)`,
                  }}
                >
                  <div className="flex size-14 items-center justify-center rounded-full bg-background text-sm font-semibold text-fg-title">
                    {paidPercent}%
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-fg-title">
                    {child.completedFees} frais réglés sur {child.totalFees}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-fg-muted">
                    {child.balance
                      ? `Il reste ${child.balance} USD à payer pour l’année en cours.`
                      : 'Tous les frais enregistrés sont réglés.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('finance')}
                    className="mt-2 text-xs font-medium text-primary"
                  >
                    Voir le détail financier →
                  </button>
                </div>
              </div>
            </PortalSection>
          </div>
          <div className="space-y-4">
            <PortalSection title="Prochaine échéance" icon="ph--calendar-check">
              <div
                className={`rounded-xl p-4 ${child.nextDueAmount ? 'bg-warning/10' : 'bg-success/10'}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-fg-muted">{child.nextDueDate}</p>
                    <MoneyAmount
                      amount={child.nextDueAmount}
                      currency="USD"
                      className="mt-1 block text-2xl font-semibold text-fg-title"
                    />
                  </div>
                  <span
                    className={`flex size-9 items-center justify-center rounded-lg ${child.nextDueAmount ? 'bg-warning/15 text-warning' : 'bg-success/15 text-success'}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`iconify ${child.nextDueAmount ? 'ph--clock' : 'ph--check-circle'}`}
                    />
                  </span>
                </div>
                {child.nextDueAmount ? (
                  <Button
                    variant="solid"
                    intent="primary"
                    size="sm"
                    className="mt-4 w-full justify-center"
                  >
                    Voir les modalités
                  </Button>
                ) : null}
              </div>
            </PortalSection>
            <PortalSection title="Demandes en cours" icon="ph--files">
              {requests.length ? (
                requests.map(request => (
                  <div
                    key={request.id}
                    className="rounded-xl border border-border bg-surface-background p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-fg-title">{request.type}</p>
                      <StatusBadge tone="warning" dot>
                        En attente
                      </StatusBadge>
                    </div>
                    <p className="mt-2 text-[11px] leading-5 text-fg-muted">{request.detail}</p>
                    <p className="mt-1 text-[10px] text-fg-muted">
                      Envoyée le {request.submittedAt}
                    </p>
                  </div>
                ))
              ) : (
                <p className="py-4 text-center text-xs text-fg-muted">Aucune demande en cours.</p>
              )}
            </PortalSection>
          </div>
        </div>
      ) : null}

      {tab === 'finance' ? (
        <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
          <PortalSection title="Historique des paiements" icon="ph--receipt">
            <div className="divide-y divide-border">
              {payments.map(payment => (
                <div
                  key={payment.id}
                  className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <span className="flex size-9 items-center justify-center rounded-lg bg-success/10 text-success">
                    <span aria-hidden="true" className="iconify ph--check-circle" />
                  </span>
                  <div className="min-w-52 flex-1">
                    <p className="text-xs font-semibold text-fg-title">{payment.label}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-fg-muted">
                      {payment.receiptNumber}
                    </p>
                    <p className="text-[10px] text-fg-muted">
                      {payment.date} · {payment.method}
                    </p>
                  </div>
                  <div className="text-right">
                    <MoneyAmount
                      amount={payment.amount}
                      currency={payment.currency}
                      className="text-sm font-semibold text-fg-title"
                    />
                    <button
                      type="button"
                      className="mt-1 flex items-center gap-1 text-[10px] font-medium text-primary"
                    >
                      <span aria-hidden="true" className="iconify ph--download-simple" />
                      Télécharger le reçu
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </PortalSection>
          <div className="space-y-4">
            <PortalSection title="Résumé" icon="ph--wallet">
              <div className="space-y-2 text-xs">
                <FinanceRow label="Frais affectés" value="420,00 $" />
                <FinanceRow label="Total payé" value={`${420 - child.balance},00 $`} success />
                <FinanceRow
                  label="Solde restant"
                  value={`${child.balance},00 $`}
                  danger={child.balance > 0}
                />
              </div>
            </PortalSection>
            <div className="rounded-xl border border-info/20 bg-info/10 p-4">
              <h3 className="text-xs font-semibold text-info">Besoin d’un délai ?</h3>
              <p className="mt-1 text-[11px] leading-5 text-fg-muted">
                Une dérogation peut reporter une échéance après validation du service financier.
              </p>
              <Button variant="outline" intent="gray" size="sm" className="mt-3">
                Demander une dérogation
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {tab === 'history' ? (
        <PortalSection title="Parcours scolaire" icon="ph--clock-counter-clockwise">
          <div className="space-y-0">
            <HistoryItem year="2025—2026" className={child.className} result="En cours" current />
            <HistoryItem
              year="2024—2025"
              className={child.id === 'std-001' ? '3e Maternelle' : '2e Maternelle'}
              result="Admis(e)"
            />
            <HistoryItem
              year="2023—2024"
              className={child.id === 'std-001' ? '2e Maternelle' : '1re Maternelle'}
              result="Admis(e)"
            />
          </div>
        </PortalSection>
      ) : null}

      {tab === 'documents' ? (
        <PortalSection title="Documents disponibles" icon="ph--folder-open">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <DocumentCard
              title="Attestation de fréquentation"
              meta="Année 2025—2026"
              icon="ph--certificate"
            />
            <DocumentCard title="Dernier bulletin" meta="2e trimestre · PDF" icon="ph--file-text" />
            <DocumentCard
              title="Fiche d’inscription"
              meta="Mise à jour le 2 sept. 2025"
              icon="ph--identification-badge"
            />
          </div>
        </PortalSection>
      ) : null}
    </div>
  )
}

function PortalSection({
  title,
  icon,
  children,
}: {
  title: string
  icon: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-border bg-background shadow-sm">
      <header className="flex items-center gap-2 border-b border-border p-4">
        <span aria-hidden="true" className={`iconify ${icon} text-primary`} />
        <h2 className="text-sm font-semibold text-fg-title">{title}</h2>
      </header>
      <div className="p-4">{children}</div>
    </section>
  )
}
function ProfileMetric({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone: 'primary' | 'success' | 'warning' | 'info'
}) {
  const color =
    tone === 'success'
      ? 'text-success'
      : tone === 'warning'
        ? 'text-warning'
        : tone === 'info'
          ? 'text-info'
          : 'text-primary'
  return (
    <div className="border-b border-r border-border bg-surface-background px-3 py-3 text-center last:border-r-0 sm:border-b-0">
      <p className={`truncate text-sm font-semibold ${color}`}>{value}</p>
      <p className="mt-0.5 text-[10px] text-fg-muted">{label}</p>
    </div>
  )
}
function Tab({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-medium ${active ? 'border-primary text-primary' : 'border-transparent text-fg-muted hover:text-fg-title'}`}
    >
      {children}
    </button>
  )
}
function InfoCard({
  label,
  value,
  helper,
  icon,
}: {
  label: string
  value: string
  helper: string
  icon: string
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-surface-background p-3">
      <span className="flex size-8 items-center justify-center rounded-lg bg-background text-fg-muted">
        <span aria-hidden="true" className={`iconify ${icon}`} />
      </span>
      <div>
        <p className="text-[10px] uppercase tracking-wide text-fg-muted">{label}</p>
        <p className="mt-0.5 text-xs font-semibold text-fg-title">{value}</p>
        <p className="mt-0.5 text-[10px] text-fg-muted">{helper}</p>
      </div>
    </div>
  )
}
function FinanceRow({
  label,
  value,
  success,
  danger,
}: {
  label: string
  value: string
  success?: boolean
  danger?: boolean
}) {
  return (
    <div className="flex items-center justify-between border-b border-border py-2 last:border-0">
      <span className="text-fg-muted">{label}</span>
      <span
        className={`font-semibold ${success ? 'text-success' : danger ? 'text-destructive' : 'text-fg-title'}`}
      >
        {value}
      </span>
    </div>
  )
}
function HistoryItem({
  year,
  className,
  result,
  current,
}: {
  year: string
  className: string
  result: string
  current?: boolean
}) {
  return (
    <div className="relative flex gap-4 pb-5 last:pb-0">
      <div className="relative">
        <span
          className={`relative z-10 mt-1.5 block size-3 rounded-full border-2 border-bg ${current ? 'bg-primary ring-4 ring-primary/10' : 'bg-success'}`}
        />
        {!current ? null : (
          <span className="absolute left-[5px] top-4 h-[calc(100%+8px)] w-px bg-border" />
        )}
      </div>
      <div className="flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-fg-title">{className}</p>
          <StatusBadge tone={current ? 'info' : 'success'}>{result}</StatusBadge>
        </div>
        <p className="mt-0.5 text-[11px] text-fg-muted">{year} · Complexe Scolaire La Lumière</p>
      </div>
    </div>
  )
}
function DocumentCard({ title, meta, icon }: { title: string; meta: string; icon: string }) {
  return (
    <button
      type="button"
      className="flex items-center gap-3 rounded-xl border border-border bg-surface-background p-3 text-left hover:border-primary/30"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <span aria-hidden="true" className={`iconify ${icon}`} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs font-semibold text-fg-title">{title}</span>
        <span className="block text-[10px] text-fg-muted">{meta}</span>
      </span>
      <span aria-hidden="true" className="iconify ph--download-simple text-fg-muted" />
    </button>
  )
}
