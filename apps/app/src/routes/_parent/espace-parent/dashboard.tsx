import { useState, type ReactNode } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Input, Label } from '@schoolar/ui/jk/input'
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '@schoolar/ui/jk/modal'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@schoolar/ui/jk/select'
import { MoneyAmount } from '@schoolar/ui/molecules/money-amount'
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import {
  parentAnnouncements,
  parentChildren,
  parentPayableFees,
  parentPayments,
  parentProfile,
  parentRequests,
  type ParentPayableFee,
  type ParentChild,
} from '~/data/parent-portal'

export const Route = createFileRoute('/_parent/espace-parent/dashboard')({
  component: ParentDashboard,
})

function ParentDashboard() {
  const [notice, setNotice] = useState<string | null>(null)
  const totalBalance = parentChildren.reduce((sum, child) => sum + child.balance, 0)
  const unread = parentAnnouncements.filter(item => item.unread).length

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-2xl bg-primary px-5 py-6 text-white shadow-lg sm:px-7">
        <div className="absolute -right-16 -top-20 size-56 rounded-full bg-white/10" />
        <div className="absolute -bottom-24 right-24 size-48 rounded-full bg-white/5" />
        <div className="relative flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="text-xs font-medium text-white/70">
              Bonjour {parentProfile.name.split(' ')[0]},
            </p>
            <h1 className="mt-1 text-2xl font-semibold">Bienvenue dans votre espace parent</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/75">
              Suivez la scolarité de vos enfants, leurs paiements et vos demandes auprès de l’école.
            </p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
            <p className="text-[10px] font-medium uppercase tracking-wide text-white/60">
              Année scolaire
            </p>
            <p className="mt-1 text-sm font-semibold">2025 — 2026</p>
          </div>
        </div>
      </section>

      {notice ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-success/20 bg-success/10 px-4 py-3 text-xs text-success">
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="iconify ph--check-circle" />
            {notice}
          </span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Fermer le message">
            <span aria-hidden="true" className="iconify ph--x" />
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard
          label="Enfants liés"
          value={String(parentChildren.length)}
          helper="dossiers actifs"
          icon="ph--student"
          tone="primary"
        />
        <SummaryCard
          label="Solde total"
          value={`${totalBalance} $`}
          helper="pour tous les enfants"
          icon="ph--wallet"
          tone={totalBalance ? 'warning' : 'success'}
        />
        <SummaryCard
          label="Nouveaux messages"
          value={String(unread)}
          helper="à consulter"
          icon="ph--chat-circle-text"
          tone="info"
        />
        <SummaryCard
          label="Demandes"
          value={String(parentRequests.length)}
          helper="en cours de traitement"
          icon="ph--files"
          tone="warning"
        />
      </div>

      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-fg-title">Mes enfants</h2>
            <p className="text-xs text-fg-muted">Accédez au suivi scolaire et financier</p>
          </div>
          <Button variant="ghost" intent="gray" size="sm">
            <span aria-hidden="true" className="iconify ph--link" />
            Lier un enfant
          </Button>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {parentChildren.map(child => (
            <ChildCard key={child.id} child={child} onRequested={setNotice} />
          ))}
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <ParentFeesPanel fees={parentPayableFees} onNotice={setNotice} />
        <section className="rounded-2xl border border-border bg-background shadow-sm">
          <div className="flex items-center justify-between border-b border-border p-4 sm:p-5">
            <div>
              <h2 className="text-sm font-semibold text-fg-title">Paiements récents</h2>
              <p className="text-xs text-fg-muted">Les reçus officiels de vos enfants</p>
            </div>
            <Link
              to="/espace-parent/student/$id"
              params={{ id: 'std-001' }}
              className="text-xs font-medium text-primary hover:underline"
            >
              Tous les paiements
            </Link>
          </div>
          <div className="divide-y divide-border">
            {parentPayments.slice(0, 3).map(payment => (
              <div key={payment.id} className="flex items-center gap-3 p-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-success/10 text-success">
                  <span aria-hidden="true" className="iconify ph--receipt" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-fg-title">{payment.label}</p>
                  <p className="text-[11px] text-fg-muted">
                    {payment.childName} · {payment.date}
                  </p>
                </div>
                <div className="text-right">
                  <MoneyAmount
                    amount={payment.amount}
                    currency={payment.currency}
                    className="text-xs font-semibold text-fg-title"
                  />
                  <button type="button" className="mt-0.5 block text-[10px] text-primary">
                    Télécharger
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-2xl border border-border bg-background shadow-sm">
          <div className="flex items-center justify-between border-b border-border p-4 sm:p-5">
            <div>
              <h2 className="text-sm font-semibold text-fg-title">Actualités de l’école</h2>
              <p className="text-xs text-fg-muted">Informations qui vous concernent</p>
            </div>
            {unread ? <StatusBadge tone="danger">{unread} nouvelles</StatusBadge> : null}
          </div>
          <div className="divide-y divide-border">
            {parentAnnouncements.map(item => (
              <article key={item.id} className="relative p-4">
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${item.category === 'finance' ? 'bg-success/10 text-success' : item.category === 'class' ? 'bg-info/10 text-info' : 'bg-primary/10 text-primary'}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`iconify ${item.category === 'finance' ? 'ph--receipt' : item.category === 'class' ? 'ph--users-three' : 'ph--megaphone'}`}
                    />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs font-semibold text-fg-title">{item.title}</h3>
                      {item.unread ? <span className="size-1.5 rounded-full bg-destructive" /> : null}
                    </div>
                    <p className="mt-1 text-[11px] leading-5 text-fg-muted">{item.excerpt}</p>
                    <p className="mt-1 text-[10px] text-fg-muted">{item.date}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section>
        <h2 className="mb-3 text-base font-semibold text-fg-title">Actions rapides</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <QuickAction
            icon="ph--calendar-check"
            title="Voir les horaires"
            description="Cours de la semaine"
            href="/espace-parent/schedules"
          />
          <QuickAction
            icon="ph--chat-circle-text"
            title="Écrire à l’école"
            description="Contacter un titulaire"
            href="/espace-parent/communication"
          />
          <DerogationModal onSubmitted={setNotice} />
          <QuickAction
            icon="ph--download-simple"
            title="Télécharger un reçu"
            description="Dernier paiement"
            href="/espace-parent/student/std-001"
          />
        </div>
      </section>
    </div>
  )
}

function ParentFeesPanel({
  fees,
  onNotice,
}: {
  fees: ParentPayableFee[]
  onNotice: (message: string) => void
}) {
  const payable = fees.filter(fee => fee.status === 'payable' || fee.status === 'partial')
  const total = payable.reduce((sum, fee) => sum + fee.amount - fee.paidAmount, 0)
  return (
    <section className="rounded-2xl border border-border bg-background shadow-sm xl:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4 sm:p-5">
        <div>
          <h2 className="text-sm font-semibold text-fg-title">Frais à payer</h2>
          <p className="text-xs text-fg-muted">
            Les frais bloqués expliquent l’ordre attendu avant paiement.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <MoneyAmount amount={total} currency="USD" className="text-sm font-semibold text-fg-title" />
          <Button
            variant="solid"
            intent="primary"
            size="sm"
            isDisabled={!payable.length}
            onPress={() => onNotice('Demande de paiement en ligne préparée en mock.')}
          >
            <span aria-hidden="true" className="iconify ph--credit-card" />
            Payer
          </Button>
        </div>
      </div>
      <div className="divide-y divide-border">
        {fees.map(fee => (
          <div key={fee.id} className="grid gap-3 p-4 sm:grid-cols-[1fr_auto_auto] sm:items-center">
            <div>
              <p className="text-sm font-semibold text-fg-title">{fee.feeName}</p>
              <p className="text-xs text-fg-muted">
                {fee.childName} · {fee.period} · échéance {fee.dueDate}
              </p>
              {fee.blockReason ? <p className="mt-1 text-xs text-warning">{fee.blockReason}</p> : null}
              {fee.derogationLabel ? <p className="mt-1 text-xs text-info">{fee.derogationLabel}</p> : null}
            </div>
            <StatusBadge
              tone={
                fee.status === 'blocked'
                  ? 'danger'
                  : fee.status === 'covered'
                    ? 'success'
                    : 'warning'
              }
            >
              {fee.status === 'blocked'
                ? 'Bloqué'
                : fee.status === 'covered'
                  ? 'Couvert'
                  : fee.status === 'partial'
                    ? 'Partiel'
                    : 'Payable'}
            </StatusBadge>
            <MoneyAmount
              amount={Math.max(0, fee.amount - fee.paidAmount)}
              currency={fee.currency}
              className="text-sm font-semibold text-fg-title"
            />
          </div>
        ))}
      </div>
    </section>
  )
}

function ChildCard({
  child,
  onRequested,
}: {
  child: ParentChild
  onRequested: (message: string) => void
}) {
  const paidPercent = Math.round((child.completedFees / child.totalFees) * 100)
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
      <div className="flex items-start gap-4 p-4 sm:p-5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-sm font-semibold text-primary">
          {child.initials}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-fg-title">{child.name}</h3>
            <StatusBadge tone="success" dot>
              Actif
            </StatusBadge>
          </div>
          <p className="mt-0.5 text-xs text-fg-muted">
            {child.matricule} · {child.className}
          </p>
        </div>
        <Link
          to="/espace-parent/student/$id"
          params={{ id: child.id }}
          aria-label={`Voir le dossier de ${child.name}`}
          className="flex size-8 items-center justify-center rounded-lg text-fg-muted hover:bg-surface-background hover:text-primary"
        >
          <span aria-hidden="true" className="iconify ph--caret-right" />
        </Link>
      </div>
      <div className="grid grid-cols-3 border-y border-border bg-surface-background text-center">
        <ChildMetric label="Assiduité" value={`${child.attendanceRate} %`} tone="success" />
        <ChildMetric
          label="Solde"
          value={`${child.balance} $`}
          tone={child.balance ? 'warning' : 'success'}
        />
        <ChildMetric label="Frais payés" value={`${paidPercent} %`} tone="primary" />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <p className="text-[10px] text-fg-muted">Prochaine échéance</p>
          <p className="mt-0.5 text-xs font-semibold text-fg-title">
            {child.nextDueAmount
              ? `${child.nextDueAmount} $ · ${child.nextDueDate}`
              : 'Tout est en ordre'}
          </p>
        </div>
        {child.enrollmentStatus === 'reenrollment-open' ? (
          <ReenrollmentModal child={child} onSubmitted={onRequested} />
        ) : (
          <StatusBadge tone="success">
            <span aria-hidden="true" className="iconify ph--check-circle" />À jour
          </StatusBadge>
        )}
      </div>
    </article>
  )
}

function ReenrollmentModal({
  child,
  onSubmitted,
}: {
  child: ParentChild
  onSubmitted: (message: string) => void
}) {
  const [nextClass, setNextClass] = useState(child.nextClassName)
  return (
    <Modal>
      <Button variant="solid" intent="primary" size="sm">
        <span aria-hidden="true" className="iconify ph--arrow-circle-up-right" />
        Réinscrire
      </Button>
      <ModalContent size="md" isBlurred>
        {({ close }) => (
          <>
            <ModalHeader className="border-b border-border">
              <ModalTitle>Réinscrire {child.name}</ModalTitle>
              <ModalDescription>
                Les informations déjà connues sont conservées. L’école validera la classe finale.
              </ModalDescription>
            </ModalHeader>
            <ModalBody className="space-y-4 py-4">
              <div className="rounded-xl border border-border bg-surface-background p-3">
                <p className="text-xs text-fg-muted">Année actuelle</p>
                <p className="mt-1 text-sm font-semibold text-fg-title">
                  2025—2026 · {child.className}
                </p>
              </div>
              <Field label="Classe proposée pour 2026—2027">
                <Select
                  aria-label="Classe demandée"
                  selectedKey={nextClass}
                  onSelectionChange={key => setNextClass(String(key))}
                >
                  <SelectTrigger className="w-full" />
                  <SelectContent>
                    <SelectItem id={child.nextClassName}>
                      {child.nextClassName} · progression recommandée
                    </SelectItem>
                    <SelectItem id={child.className}>
                      {child.className} · redoublement demandé
                    </SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <div className="rounded-lg bg-info/10 p-3 text-xs leading-5 text-info">
                Cette demande prolonge le dossier existant et ne crée pas un nouvel élève.
              </div>
            </ModalBody>
            <ModalFooter className="border-t border-border">
              <Button variant="ghost" intent="gray" size="sm" onPress={close}>
                Annuler
              </Button>
              <Button
                variant="solid"
                intent="primary"
                size="sm"
                onPress={() => {
                  onSubmitted(
                    `Demande de réinscription de ${child.name} envoyée pour ${nextClass}.`,
                  )
                  close()
                }}
              >
                Envoyer la demande
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}

function DerogationModal({ onSubmitted }: { onSubmitted: (message: string) => void }) {
  const [childId, setChildId] = useState(parentChildren[0]?.id ?? '')
  const [date, setDate] = useState('31 juillet 2026')
  const [reason, setReason] = useState('')
  return (
    <Modal>
      <Button
        variant="none"
        size="none"
        className="flex w-full items-start gap-3 rounded-xl border border-border bg-background p-4 text-left shadow-sm hover:border-primary/30 hover:bg-surface-background"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-warning/10 text-warning">
          <span aria-hidden="true" className="iconify ph--calendar-plus" />
        </span>
        <span>
          <span className="block text-xs font-semibold text-fg-title">Demander une dérogation</span>
          <span className="mt-1 block text-[11px] text-fg-muted">Reporter une échéance</span>
        </span>
      </Button>
      <ModalContent size="md" isBlurred>
        {({ close }) => (
          <>
            <ModalHeader className="border-b border-border">
              <ModalTitle>Demander une dérogation</ModalTitle>
              <ModalDescription>
                Expliquez votre situation au service financier. La demande ne modifie pas le solde
                avant validation.
              </ModalDescription>
            </ModalHeader>
            <ModalBody className="space-y-4 py-4">
              <Field label="Enfant concerné">
                <Select
                  aria-label="Enfant concerné par la dérogation"
                  selectedKey={childId}
                  onSelectionChange={key => setChildId(String(key))}
                >
                  <SelectTrigger className="w-full" />
                  <SelectContent>
                    {parentChildren.map(child => (
                      <SelectItem key={child.id} id={child.id}>
                        {child.name} · solde {child.balance} $
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Nouvelle date souhaitée">
                <Input
                  value={date}
                  onChange={event => setDate(event.currentTarget.value)}
                  className="w-full"
                />
              </Field>
              <Field label="Motif de la demande">
                <textarea
                  value={reason}
                  onInput={event => setReason(event.currentTarget.value)}
                  placeholder="Expliquez brièvement votre situation"
                  className="min-h-24 w-full rounded-lg border border-border-input bg-background px-3 py-2 text-sm text-fg outline-none focus:border-primary"
                />
              </Field>
            </ModalBody>
            <ModalFooter className="border-t border-border">
              <Button variant="ghost" intent="gray" size="sm" onPress={close}>
                Annuler
              </Button>
              <Button
                variant="solid"
                intent="primary"
                size="sm"
                isDisabled={!reason.trim()}
                onPress={() => {
                  const child = parentChildren.find(item => item.id === childId)
                  onSubmitted(`Demande de dérogation pour ${child?.name} envoyée jusqu’au ${date}.`)
                  setReason('')
                  close()
                }}
              >
                Envoyer la demande
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}

function SummaryCard({
  label,
  value,
  helper,
  icon,
  tone,
}: {
  label: string
  value: string
  helper: string
  icon: string
  tone: 'primary' | 'success' | 'warning' | 'info'
}) {
  const toneClass =
    tone === 'success'
      ? 'bg-success/10 text-success'
      : tone === 'warning'
        ? 'bg-warning/10 text-warning'
        : tone === 'info'
          ? 'bg-info/10 text-info'
          : 'bg-primary/10 text-primary'
  return (
    <div className="rounded-xl border border-border bg-background p-3 shadow-sm sm:p-4">
      <div className={`flex size-8 items-center justify-center rounded-lg ${toneClass}`}>
        <span aria-hidden="true" className={`iconify ${icon}`} />
      </div>
      <p className="mt-3 text-[10px] font-medium uppercase tracking-wide text-fg-muted">{label}</p>
      <p className="mt-0.5 text-xl font-semibold text-fg-title">{value}</p>
      <p className="text-[10px] text-fg-muted">{helper}</p>
    </div>
  )
}
function ChildMetric({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone: 'primary' | 'success' | 'warning'
}) {
  const color =
    tone === 'success' ? 'text-success' : tone === 'warning' ? 'text-warning' : 'text-primary'
  return (
    <div className="border-r border-border px-2 py-3 last:border-r-0">
      <p className={`text-sm font-semibold ${color}`}>{value}</p>
      <p className="mt-0.5 text-[10px] text-fg-muted">{label}</p>
    </div>
  )
}
function QuickAction({
  icon,
  title,
  description,
  href,
}: {
  icon: string
  title: string
  description: string
  href: string
}) {
  return (
    <Link
      to={href}
      className="flex items-start gap-3 rounded-xl border border-border bg-background p-4 shadow-sm hover:border-primary/30 hover:bg-surface-background"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <span aria-hidden="true" className={`iconify ${icon}`} />
      </span>
      <span>
        <span className="block text-xs font-semibold text-fg-title">{title}</span>
        <span className="mt-1 block text-[11px] text-fg-muted">{description}</span>
      </span>
    </Link>
  )
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 text-xs">{label}</Label>
      {children}
    </div>
  )
}
