import { useMemo, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Card } from '@schoolar/ui/jk/card'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@schoolar/ui/jk/select'
import {
  Table,
  TableCell,
  TableColumn,
  TableColumns,
  TableRow,
  TableRows,
} from '@schoolar/ui/jk/table'
import { MoneyAmount } from '@schoolar/ui/molecules/money-amount'
import { StatusBadge, type StatusBadgeTone } from '@schoolar/ui/molecules/status-badge'

import { activeCurrencies } from '~/data/currencies'
import {
  classRecovery,
  feePerformance,
  initialReportExports,
  monthlyFinance,
  paymentMethods,
  sectionRecovery,
  type ClassRecoveryRow,
  type ReportExport,
} from '~/data/reports'

type ReportTab = 'overview' | 'payments' | 'overdue' | 'classes' | 'exports'
type SectionFilter = 'all' | ClassRecoveryRow['section']

export function LegacyReportsPage({ initialTab }: { initialTab: ReportTab }) {
  const navigate = useNavigate()
  const tab = initialTab
  const [period, setPeriod] = useState('school_year')
  const [section, setSection] = useState<SectionFilter>('all')
  const [currency, setCurrency] = useState('USD')
  const [exports, setExports] = useState(initialReportExports)

  const filteredClasses = useMemo(
    () => classRecovery.filter(item => section === 'all' || item.section === section),
    [section],
  )

  const createExport = () => {
    setExports(current => [
      {
        id: `exp-${Date.now()}`,
        name: 'Rapport financier personnalisé',
        format: 'Excel',
        period: period === 'school_year' ? '2025—2026' : 'Période sélectionnée',
        createdAt: 'Aujourd’hui · maintenant',
        createdBy: 'Grâce Kabeya',
        status: 'processing',
      },
      ...current,
    ])
    void navigate({ to: '/reports/exports' as never })
  }

  const changeTab = (nextTab: ReportTab) => {
    const routes: Record<ReportTab, string> = {
      overview: '/reports',
      payments: '/reports/payments',
      overdue: '/reports/overdue',
      classes: '/reports/classes',
      exports: '/reports/exports',
    }
    void navigate({ to: routes[nextTab] as never })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-surface-background">
      <ReportToolbar
        period={period}
        section={section}
        currency={currency}
        onPeriodChange={setPeriod}
        onSectionChange={setSection}
        onCurrencyChange={setCurrency}
        onExport={createExport}
      />
      <ReportTabs active={tab} onChange={changeTab} />
      <div className="min-h-0 flex-1 overflow-y-auto p-4 lg:p-6">
        {tab === 'overview' ? <OverviewReport classes={filteredClasses} /> : null}
        {tab === 'payments' ? <PaymentsReport /> : null}
        {tab === 'overdue' ? <OverdueReport /> : null}
        {tab === 'classes' ? <ClassesReport classes={filteredClasses} /> : null}
        {tab === 'exports' ? <ExportsCenter exports={exports} onCreate={createExport} /> : null}
      </div>
    </div>
  )
}

function ReportToolbar({
  period,
  section,
  currency,
  onPeriodChange,
  onSectionChange,
  onCurrencyChange,
  onExport,
}: {
  period: string
  section: SectionFilter
  currency: string
  onPeriodChange: (value: string) => void
  onSectionChange: (value: SectionFilter) => void
  onCurrencyChange: (value: string) => void
  onExport: () => void
}) {
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-border bg-background px-4 py-3 lg:px-6">
      <Select
        aria-label="Choisir la période"
        selectedKey={period}
        onSelectionChange={key => onPeriodChange(String(key))}
      >
        <SelectTrigger size="sm" className="w-44" />
        <SelectContent>
          <SelectItem id="school_year">Année 2025—2026</SelectItem>
          <SelectItem id="trimester_3">3e trimestre</SelectItem>
          <SelectItem id="month">Juillet 2026</SelectItem>
          <SelectItem id="custom">Période personnalisée</SelectItem>
        </SelectContent>
      </Select>
      <Select
        aria-label="Filtrer les rapports par section"
        selectedKey={section}
        onSelectionChange={key => onSectionChange(String(key) as SectionFilter)}
      >
        <SelectTrigger size="sm" className="w-36" />
        <SelectContent>
          <SelectItem id="all">Toutes sections</SelectItem>
          <SelectItem id="Maternelle">Maternelle</SelectItem>
          <SelectItem id="Primaire">Primaire</SelectItem>
          <SelectItem id="Secondaire">Secondaire</SelectItem>
        </SelectContent>
      </Select>
      <Select
        aria-label="Choisir la devise du rapport"
        selectedKey={currency}
        onSelectionChange={key => onCurrencyChange(String(key))}
      >
        <SelectTrigger size="sm" className="w-24" />
        <SelectContent>
          {activeCurrencies.map(currency => (
            <SelectItem key={currency.code} id={currency.code}>
              {currency.code}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <span className="hidden items-center gap-1.5 text-xs text-fg-muted xl:flex">
        <span aria-hidden="true" className="iconify ph--calendar-blank" />
        Données actualisées aujourd’hui à 09:30
      </span>
      <div className="ml-auto flex gap-2">
        <Button variant="outline" intent="gray" size="sm" iconOnly aria-label="Imprimer le rapport">
          <span aria-hidden="true" className="iconify ph--printer" />
        </Button>
        <Button variant="solid" intent="primary" size="sm" className="gap-1.5" onPress={onExport}>
          <span aria-hidden="true" className="iconify ph--download-simple" />
          Exporter
        </Button>
      </div>
    </div>
  )
}

function ReportTabs({
  active,
  onChange,
}: {
  active: ReportTab
  onChange: (tab: ReportTab) => void
}) {
  const tabs: Array<{ id: ReportTab; label: string; icon: string }> = [
    { id: 'overview', label: 'Vue d’ensemble', icon: 'ph--chart-pie-slice' },
    { id: 'payments', label: 'Paiements', icon: 'ph--receipt' },
    { id: 'overdue', label: 'Impayés', icon: 'ph--warning-circle' },
    { id: 'classes', label: 'Par classe', icon: 'ph--users-three' },
    { id: 'exports', label: 'Exports', icon: 'ph--download-simple' },
  ]
  return (
    <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-border bg-background px-4 lg:px-6">
      {tabs.map(tab => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          data-state={active === tab.id ? 'active' : 'inactive'}
          className="flex h-11 min-w-max items-center gap-2 border-b-2 border-transparent px-3 text-xs font-medium text-fg-muted hover:text-fg-title fx-active:border-primary fx-active:text-primary"
        >
          <span aria-hidden="true" className={`iconify ${tab.icon}`} />
          {tab.label}
        </button>
      ))}
    </div>
  )
}

function OverviewReport({ classes }: { classes: ClassRecoveryRow[] }) {
  const billed = monthlyFinance.reduce((sum, item) => sum + item.billed, 0)
  const collected = monthlyFinance.reduce((sum, item) => sum + item.collected, 0)
  const expenses = monthlyFinance.reduce((sum, item) => sum + item.expenses, 0)
  const rate = Math.round((collected / billed) * 100)
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total facturé"
          value={<MoneyAmount amount={billed} currency="USD" />}
          icon="ph--file-text"
          trend="+6,8 %"
          tone="primary"
        />
        <KpiCard
          label="Total encaissé"
          value={<MoneyAmount amount={collected} currency="USD" />}
          icon="ph--money"
          trend="+8,2 %"
          tone="success"
        />
        <KpiCard
          label="Reste à percevoir"
          value={<MoneyAmount amount={billed - collected} currency="USD" />}
          icon="ph--warning-circle"
          trend="-3,1 %"
          tone="warning"
        />
        <KpiCard
          label="Taux de recouvrement"
          value={`${rate} %`}
          icon="ph--chart-line-up"
          trend="+1,4 pt"
          tone="info"
        />
      </div>
      <MethodologyNotice />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(300px,1fr)]">
        <Card size="none" shadow={false} className="rounded-ui p-4 lg:p-5">
          <ChartHeader
            title="Facturation et encaissements"
            description="Évolution mensuelle de l’année scolaire"
            legend
          />
          <RevenueChart />
        </Card>
        <Card size="none" shadow={false} className="rounded-ui p-4 lg:p-5">
          <ChartHeader title="Modes de paiement" description="Répartition des encaissements" />
          <PaymentMethods />
        </Card>
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)]">
        <Card size="none" shadow={false} className="overflow-hidden rounded-ui">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <ChartHeader
              title="Recouvrement par classe"
              description="Classes nécessitant une attention"
            />
            <Button variant="ghost" intent="gray" size="sm">
              Voir tout
            </Button>
          </div>
          <ClassRecoveryTable
            classes={[...classes].sort((a, b) => a.recoveryRate - b.recoveryRate).slice(0, 5)}
            compact
          />
        </Card>
        <Card size="none" shadow={false} className="rounded-ui p-4 lg:p-5">
          <ChartHeader title="Dépenses" description="Total sur la période" />
          <MoneyAmount
            amount={expenses}
            currency="USD"
            className="mt-5 block text-3xl font-semibold text-fg-title"
          />
          <div className="mt-4 space-y-3">
            <ExpenseLine label="Personnel" amount={34600} total={expenses} color="bg-primary" />
            <ExpenseLine label="Fonctionnement" amount={19800} total={expenses} color="bg-info" />
            <ExpenseLine label="Maintenance" amount={11300} total={expenses} color="bg-warning" />
            <ExpenseLine label="Autres" amount={3700} total={expenses} color="bg-muted" />
          </div>
        </Card>
      </div>
    </div>
  )
}

function PaymentsReport() {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <KpiCard
          label="Paiements"
          value="1 036"
          icon="ph--receipt"
          trend="+84 ce mois"
          tone="primary"
        />
        <KpiCard
          label="Panier moyen"
          value={<MoneyAmount amount={296} currency="USD" />}
          icon="ph--calculator"
          trend="+12 $"
          tone="success"
        />
        <KpiCard
          label="Paiements partiels"
          value="84"
          icon="ph--chart-pie-slice"
          trend="8,1 %"
          tone="warning"
        />
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)]">
        <Card size="none" shadow={false} className="rounded-ui p-5">
          <ChartHeader
            title="Encaissements mensuels"
            description="Comparaison facturé / encaissé"
            legend
          />
          <RevenueChart />
        </Card>
        <Card size="none" shadow={false} className="rounded-ui p-5">
          <ChartHeader title="Modes de paiement" description="Volume et valeur" />
          <PaymentMethods detailed />
        </Card>
      </div>
      <Card size="none" shadow={false} className="overflow-hidden rounded-ui">
        <div className="border-b border-border px-4 py-3">
          <ChartHeader title="Performance par type de frais" description="Montants en USD" />
        </div>
        <FeePerformanceTable />
      </Card>
    </div>
  )
}

function OverdueReport() {
  const totalBalance = feePerformance.reduce((sum, item) => sum + item.balance, 0)
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <KpiCard
          label="Solde impayé"
          value={<MoneyAmount amount={totalBalance} currency="USD" />}
          icon="ph--warning-circle"
          trend="143 dossiers"
          tone="warning"
        />
        <KpiCard
          label="Retard moyen"
          value="37 jours"
          icon="ph--clock"
          trend="+4 jours"
          tone="warning"
        />
        <KpiCard
          label="Sous dérogation"
          value="28"
          icon="ph--calendar-check"
          trend="19,6 %"
          tone="info"
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {sectionRecovery.map(section => (
          <Card key={section.section} size="none" shadow={false} className="rounded-ui p-4">
            <div className="flex items-start justify-between">
              <span>
                <p className="text-sm font-semibold text-fg-title">{section.section}</p>
                <p className="text-xs text-fg-muted">{section.students} élèves</p>
              </span>
              <StatusBadge
                tone={section.rate >= 90 ? 'success' : section.rate >= 87 ? 'warning' : 'danger'}
              >
                {section.rate} %
              </StatusBadge>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full rounded-full ${section.rate >= 90 ? 'bg-success' : section.rate >= 87 ? 'bg-warning' : 'bg-destructive'}`}
                style={{ width: `${section.rate}%` }}
              />
            </div>
            <div className="mt-4 flex justify-between text-xs">
              <span className="text-fg-muted">Solde impayé</span>
              <MoneyAmount
                amount={section.billed - section.collected}
                currency="USD"
                className="font-semibold text-destructive"
              />
            </div>
            <div className="mt-2 flex justify-between text-xs">
              <span className="text-fg-muted">Dossiers</span>
              <strong>{section.overdueCases}</strong>
            </div>
          </Card>
        ))}
      </div>
      <Card size="none" shadow={false} className="overflow-hidden rounded-ui">
        <div className="border-b border-border px-4 py-3">
          <ChartHeader title="Impayés par type de frais" description="Priorités de recouvrement" />
        </div>
        <FeePerformanceTable overdue />
      </Card>
    </div>
  )
}

function ClassesReport({ classes }: { classes: ClassRecoveryRow[] }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <KpiCard
          label="Classes analysées"
          value={String(classes.length)}
          icon="ph--chalkboard-teacher"
          trend="Année active"
          tone="primary"
        />
        <KpiCard
          label="Meilleur taux"
          value={`${Math.max(...classes.map(item => item.recoveryRate))} %`}
          icon="ph--trophy"
          trend="3e Maternelle"
          tone="success"
        />
        <KpiCard
          label="Taux le plus bas"
          value={`${Math.min(...classes.map(item => item.recoveryRate))} %`}
          icon="ph--trend-down"
          trend="À surveiller"
          tone="warning"
        />
      </div>
      <Card size="none" shadow={false} className="overflow-hidden rounded-ui">
        <div className="border-b border-border px-4 py-3">
          <ChartHeader
            title="Recouvrement par classe"
            description="Facturé, encaissé et solde restant"
          />
        </div>
        <ClassRecoveryTable classes={classes} />
      </Card>
    </div>
  )
}

function ExportsCenter({ exports, onCreate }: { exports: ReportExport[]; onCreate: () => void }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 rounded-ui border border-border bg-background p-4 sm:flex-row sm:items-center">
        <span>
          <h2 className="text-sm font-semibold text-fg-title">Centre d’exports</h2>
          <p className="mt-1 text-xs text-fg-muted">
            Générez des rapports PDF, Excel ou CSV à partir des filtres actifs.
          </p>
        </span>
        <Button variant="solid" intent="primary" size="sm" onPress={onCreate}>
          <span aria-hidden="true" className="iconify ph--plus" />
          Nouvel export
        </Button>
      </div>
      <Card size="none" shadow={false} className="overflow-hidden rounded-ui">
        <Table aria-label="Exports de rapports">
          <TableColumns>
            <TableColumn id="name" isRowHeader className="min-w-64">
              Rapport
            </TableColumn>
            <TableColumn id="format">Format</TableColumn>
            <TableColumn id="period" className="min-w-40">
              Période
            </TableColumn>
            <TableColumn id="created" className="min-w-44">
              Créé le
            </TableColumn>
            <TableColumn id="author">Créé par</TableColumn>
            <TableColumn id="size">Taille</TableColumn>
            <TableColumn id="status">Statut</TableColumn>
            <TableColumn id="action" className="w-12" />
          </TableColumns>
          <TableRows items={exports}>
            {item => (
              <TableRow id={item.id}>
                <TableCell>
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`flex size-9 items-center justify-center rounded-lg ${item.format === 'PDF' ? 'bg-destructive/10 text-destructive' : item.format === 'Excel' ? 'bg-success/10 text-success' : 'bg-info/10 text-info'}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`iconify ${item.format === 'PDF' ? 'ph--file-pdf' : item.format === 'Excel' ? 'ph--file-xls' : 'ph--file-csv'}`}
                      />
                    </span>
                    <span className="font-medium text-fg-title">{item.name}</span>
                  </span>
                </TableCell>
                <TableCell>{item.format}</TableCell>
                <TableCell>{item.period}</TableCell>
                <TableCell>{item.createdAt}</TableCell>
                <TableCell>{item.createdBy}</TableCell>
                <TableCell>{item.size ?? '—'}</TableCell>
                <TableCell>
                  <ExportStatus status={item.status} />
                </TableCell>
                <TableCell align="right">
                  <Button
                    variant="ghost"
                    intent="gray"
                    size="sm"
                    iconOnly
                    aria-label={`Télécharger ${item.name}`}
                    isDisabled={item.status !== 'ready'}
                  >
                    <span
                      aria-hidden="true"
                      className={`iconify ${item.status === 'processing' ? 'ph--spinner-gap animate-spin' : 'ph--download-simple'}`}
                    />
                  </Button>
                </TableCell>
              </TableRow>
            )}
          </TableRows>
        </Table>
      </Card>
    </div>
  )
}

function RevenueChart() {
  const max = Math.max(...monthlyFinance.map(item => item.billed))
  return (
    <div className="mt-6">
      <div className="flex h-56 items-end gap-2 sm:gap-3">
        {monthlyFinance.map(item => (
          <div key={item.month} className="flex h-full min-w-0 flex-1 flex-col justify-end">
            <div className="group relative flex flex-1 items-end justify-center gap-0.5">
              <div
                className="w-2/5 rounded-t bg-primary/20 transition-colors group-hover:bg-primary/30"
                style={{ height: `${(item.billed / max) * 100}%` }}
                title={`Facturé ${item.billed} USD`}
              />
              <div
                className="w-2/5 rounded-t bg-primary transition-opacity group-hover:opacity-80"
                style={{ height: `${(item.collected / max) * 100}%` }}
                title={`Encaissé ${item.collected} USD`}
              />
            </div>
            <span className="mt-2 text-center text-[10px] text-fg-muted">{item.month}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
function PaymentMethods({ detailed = false }: { detailed?: boolean }) {
  return (
    <div className="mt-5 space-y-4">
      {paymentMethods.map(item => (
        <div key={item.method}>
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2">
              <span className={`size-2 rounded-full ${item.color}`} />
              <span className="font-medium text-fg-title">{item.method}</span>
            </span>
            <span className="text-right">
              <MoneyAmount
                amount={item.amount}
                currency="USD"
                className="font-semibold text-fg-title"
              />
              {detailed ? <span className="ml-2 text-fg-muted">{item.count} paiements</span> : null}
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full ${item.color}`}
              style={{ width: `${item.percentage}%` }}
            />
          </div>
          <p className="mt-1 text-right text-[10px] text-fg-muted">{item.percentage} %</p>
        </div>
      ))}
    </div>
  )
}
function ClassRecoveryTable({
  classes,
  compact = false,
}: {
  classes: ClassRecoveryRow[]
  compact?: boolean
}) {
  return (
    <Table aria-label="Recouvrement par classe">
      <TableColumns>
        <TableColumn id="class" isRowHeader className="min-w-48">
          Classe
        </TableColumn>
        {!compact ? (
          <TableColumn id="students" align="right">
            Élèves
          </TableColumn>
        ) : null}
        <TableColumn id="billed" align="right">
          Facturé
        </TableColumn>
        <TableColumn id="collected" align="right">
          Encaissé
        </TableColumn>
        {!compact ? (
          <TableColumn id="balance" align="right">
            Solde
          </TableColumn>
        ) : null}
        <TableColumn id="rate" className="min-w-40">
          Recouvrement
        </TableColumn>
        <TableColumn id="trend">Évolution</TableColumn>
      </TableColumns>
      <TableRows items={classes}>
        {item => (
          <TableRow id={item.id}>
            <TableCell>
              <span className="font-medium text-fg-title">{item.className}</span>
              <span className="block text-xs text-fg-muted">{item.section}</span>
            </TableCell>
            {!compact ? <TableCell align="right">{item.students}</TableCell> : null}
            <TableCell align="right">
              <MoneyAmount amount={item.billed} currency="USD" />
            </TableCell>
            <TableCell align="right">
              <MoneyAmount amount={item.collected} currency="USD" className="text-success" />
            </TableCell>
            {!compact ? (
              <TableCell align="right">
                <MoneyAmount
                  amount={item.overdue}
                  currency="USD"
                  className="font-semibold text-destructive"
                />
              </TableCell>
            ) : null}
            <TableCell>
              <div className="flex items-center gap-2">
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <span
                    className={`block h-full rounded-full ${item.recoveryRate >= 90 ? 'bg-success' : item.recoveryRate >= 87 ? 'bg-warning' : 'bg-destructive'}`}
                    style={{ width: `${item.recoveryRate}%` }}
                  />
                </span>
                <strong className="w-8 text-right text-xs">{item.recoveryRate}%</strong>
              </div>
            </TableCell>
            <TableCell>
              <span
                className={`flex items-center gap-1 text-xs font-medium ${item.trend >= 0 ? 'text-success' : 'text-destructive'}`}
              >
                <span
                  aria-hidden="true"
                  className={`iconify ${item.trend >= 0 ? 'ph--trend-up' : 'ph--trend-down'}`}
                />
                {item.trend > 0 ? '+' : ''}
                {item.trend}%
              </span>
            </TableCell>
          </TableRow>
        )}
      </TableRows>
    </Table>
  )
}
function FeePerformanceTable({ overdue = false }: { overdue?: boolean }) {
  return (
    <Table aria-label={overdue ? 'Impayés par type de frais' : 'Performance des frais'}>
      <TableColumns>
        <TableColumn id="fee" isRowHeader className="min-w-56">
          Frais
        </TableColumn>
        <TableColumn id="category">Catégorie</TableColumn>
        <TableColumn id="billed" align="right">
          Facturé
        </TableColumn>
        <TableColumn id="collected" align="right">
          Encaissé
        </TableColumn>
        <TableColumn id="balance" align="right">
          Solde
        </TableColumn>
        <TableColumn id="rate" className="min-w-40">
          Taux
        </TableColumn>
      </TableColumns>
      <TableRows
        items={[...feePerformance].sort((a, b) =>
          overdue ? b.balance - a.balance : b.recoveryRate - a.recoveryRate,
        )}
      >
        {item => (
          <TableRow id={item.id}>
            <TableCell>
              <span className="font-medium text-fg-title">{item.feeName}</span>
            </TableCell>
            <TableCell>{item.category}</TableCell>
            <TableCell align="right">
              <MoneyAmount amount={item.billed} currency="USD" />
            </TableCell>
            <TableCell align="right">
              <MoneyAmount amount={item.collected} currency="USD" className="text-success" />
            </TableCell>
            <TableCell align="right">
              <MoneyAmount
                amount={item.balance}
                currency="USD"
                className="font-semibold text-destructive"
              />
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <span
                    className={`block h-full rounded-full ${item.recoveryRate >= 90 ? 'bg-success' : item.recoveryRate >= 85 ? 'bg-warning' : 'bg-destructive'}`}
                    style={{ width: `${item.recoveryRate}%` }}
                  />
                </span>
                <strong className="text-xs">{item.recoveryRate}%</strong>
              </div>
            </TableCell>
          </TableRow>
        )}
      </TableRows>
    </Table>
  )
}

function KpiCard({
  label,
  value,
  icon,
  trend,
  tone,
}: {
  label: string
  value: React.ReactNode
  icon: string
  trend: string
  tone: 'primary' | 'success' | 'warning' | 'info'
}) {
  const colors = {
    primary: 'bg-primary/10 text-primary',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    info: 'bg-info/10 text-info',
  }
  return (
    <Card size="none" shadow={false} className="rounded-ui p-4">
      <div className="flex items-start justify-between">
        <span className={`flex size-9 items-center justify-center rounded-xl ${colors[tone]}`}>
          <span aria-hidden="true" className={`iconify ${icon} text-lg`} />
        </span>
        <StatusBadge tone={tone === 'primary' ? 'info' : tone}>{trend}</StatusBadge>
      </div>
      <p className="mt-4 text-xs text-fg-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-fg-title">{value}</p>
    </Card>
  )
}
function ChartHeader({
  title,
  description,
  legend = false,
}: {
  title: string
  description: string
  legend?: boolean
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2">
      <span>
        <h2 className="text-sm font-semibold text-fg-title">{title}</h2>
        <p className="mt-0.5 text-xs text-fg-muted">{description}</p>
      </span>
      {legend ? (
        <span className="flex gap-3 text-[10px] text-fg-muted">
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-sm bg-primary/20" />
            Facturé
          </span>
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-sm bg-primary" />
            Encaissé
          </span>
        </span>
      ) : null}
    </div>
  )
}
function MethodologyNotice() {
  return (
    <div className="flex items-start gap-2 rounded-ui border border-info/20 bg-info/5 px-3 py-2.5 text-xs text-info">
      <span aria-hidden="true" className="iconify ph--info mt-0.5 shrink-0" />
      <p>
        <strong>Méthode de calcul :</strong> les montants facturés proviennent des affectations
        actives et excluent les mouvements annulés. Les réductions sont affichées séparément jusqu’à
        validation de leur intégration comptable complète.
      </p>
    </div>
  )
}
function ExpenseLine({
  label,
  amount,
  total,
  color,
}: {
  label: string
  amount: number
  total: number
  color: string
}) {
  const percent = Math.round((amount / total) * 100)
  return (
    <div>
      <div className="flex justify-between text-xs">
        <span className="text-fg-muted">{label}</span>
        <MoneyAmount amount={amount} currency="USD" className="font-medium text-fg-title" />
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
function ExportStatus({ status }: { status: ReportExport['status'] }) {
  const config: Record<
    ReportExport['status'],
    { label: string; tone: StatusBadgeTone; icon: string }
  > = {
    ready: { label: 'Prêt', tone: 'success', icon: 'ph--check-circle' },
    processing: { label: 'Génération', tone: 'warning', icon: 'ph--spinner-gap animate-spin' },
    failed: { label: 'Échec', tone: 'danger', icon: 'ph--warning-circle' },
  }
  const item = config[status]
  return (
    <StatusBadge tone={item.tone}>
      <span aria-hidden="true" className={`iconify ${item.icon}`} />
      {item.label}
    </StatusBadge>
  )
}
