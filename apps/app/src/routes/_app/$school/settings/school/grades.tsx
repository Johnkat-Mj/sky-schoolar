import { useState, type ReactNode } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Input } from '@schoolar/ui/jk/input'

export const Route = createFileRoute('/_app/$school/settings/school/grades')({
  component: SchoolGradesSettingsPage,
})

function SettingsSection({
  title,
  description,
  icon,
  children,
}: {
  title: string
  description: string
  icon: string
  children: ReactNode
}) {
  return (
    <section className="rounded-ui border border-border bg-background">
      <header className="flex items-start gap-3 border-b border-border p-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-background text-fg-muted">
          <span aria-hidden="true" className={`iconify ${icon}`} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-fg-title">{title}</h2>
          <p className="mt-0.5 text-xs text-fg-muted">{description}</p>
        </div>
      </header>
      <div className="p-4">{children}</div>
    </section>
  )
}

type GradesTab = 'bareme' | 'coefficients' | 'appreciations'

interface GradingRow {
  letter: string
  min: number
  max: number
}

interface SubjectCoefficient {
  id: string
  name: string
  coefficient: number
}

interface AppreciationRow {
  label: string
  min: number
  max: number
}

function SchoolGradesSettingsPage() {
  const [activeTab, setActiveTab] = useState<GradesTab>('bareme')

  const [gradingScale, setGradingScale] = useState<GradingRow[]>([
    { letter: 'A', min: 16, max: 20 },
    { letter: 'B', min: 14, max: 15.99 },
    { letter: 'C', min: 12, max: 13.99 },
    { letter: 'D', min: 10, max: 11.99 },
    { letter: 'E', min: 8, max: 9.99 },
    { letter: 'F', min: 0, max: 7.99 },
  ])

  const [coefficients, setCoefficients] = useState<SubjectCoefficient[]>([
    { id: 'math', name: 'Mathématiques', coefficient: 4 },
    { id: 'francais', name: 'Français', coefficient: 4 },
    { id: 'physique', name: 'Physique-Chimie', coefficient: 3 },
    { id: 'svt', name: 'SVT', coefficient: 3 },
    { id: 'histoire', name: 'Histoire-Géographie', coefficient: 2 },
    { id: 'anglais', name: 'Anglais', coefficient: 2 },
    { id: 'informatique', name: 'Informatique', coefficient: 2 },
    { id: 'eps', name: 'EPS', coefficient: 1 },
    { id: 'art', name: 'Arts plastiques', coefficient: 1 },
  ])

  const [appreciations, setAppreciations] = useState<AppreciationRow[]>([
    { label: 'Très bien', min: 16, max: 20 },
    { label: 'Bien', min: 14, max: 15.99 },
    { label: 'Assez bien', min: 12, max: 13.99 },
    { label: 'Passable', min: 10, max: 11.99 },
    { label: 'Insuffisant', min: 8, max: 9.99 },
    { label: 'Mal', min: 0, max: 7.99 },
  ])

  const updateCoefficient = (id: string, value: number) => {
    setCoefficients(current =>
      current.map(item =>
        item.id === id ? { ...item, coefficient: Math.max(1, Math.min(10, value)) } : item,
      ),
    )
  }

  const updateGradingMin = (index: number, value: number) => {
    setGradingScale(current =>
      current.map((row, i) => (i === index ? { ...row, min: value } : row)),
    )
  }

  const updateAppreciationMin = (index: number, value: number) => {
    setAppreciations(current =>
      current.map((row, i) => (i === index ? { ...row, min: value } : row)),
    )
  }

  const tabs: Array<{ id: GradesTab; label: string; icon: string }> = [
    { id: 'bareme', label: 'Barème', icon: 'ph--number-circle-one' },
    { id: 'coefficients', label: 'Coefficients', icon: 'ph--percent' },
    { id: 'appreciations', label: 'Appréciations', icon: 'ph--star' },
  ]

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <div className="flex items-center justify-between border-b border-border px-4 py-3 lg:px-6">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <span aria-hidden="true" className="iconify ph--graduation-cap" />
          </span>
          <div>
            <h1 className="text-sm font-semibold text-fg-title">Notes & Barème</h1>
            <p className="text-[11px] text-fg-muted">
              Configuration du système de notation.
            </p>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-border px-4 pt-2 lg:px-6">
        {tabs.map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            data-state={activeTab === tab.id ? 'active' : 'inactive'}
            className="flex h-10 min-w-max items-center gap-2 border-b-2 border-transparent px-3 text-xs font-medium text-fg-muted hover:text-fg-title fx-active:border-primary fx-active:text-primary"
          >
            <span aria-hidden="true" className={`iconify ${tab.icon}`} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-auto p-4 lg:p-6">
        {activeTab === 'bareme' ? (
          <SettingsSection
            title="Barème de notation"
            description="Échelle de notation de 0 à 20 avec lettres associées."
            icon="ph--number-circle-one"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-fg-muted">
                    <th className="pb-2 pr-4 font-medium">Lettre</th>
                    <th className="pb-2 pr-4 font-medium">Note minimale</th>
                    <th className="pb-2 font-medium">Note maximale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {gradingScale.map((row, index) => (
                    <tr key={row.letter}>
                      <td className="py-2.5 pr-4">
                        <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
                          {row.letter}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4">
                        <Input
                          type="number"
                          min="0"
                          max="20"
                          aria-label={`Note minimale pour ${row.letter}`}
                          value={String(row.min)}
                          onChange={event =>
                            updateGradingMin(index, Number(event.currentTarget.value) || 0)
                          }
                          className="w-20"
                        />
                      </td>
                      <td className="py-2.5">
                        <span className="text-fg-muted">{row.max}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex justify-end">
              <Button variant="solid" intent="primary" size="sm">
                <span aria-hidden="true" className="iconify ph--floppy-disk" />
                Enregistrer le barème
              </Button>
            </div>
          </SettingsSection>
        ) : null}

        {activeTab === 'coefficients' ? (
          <SettingsSection
            title="Coefficients par matière"
            description="Définissez le poids de chaque matière dans la moyenne générale."
            icon="ph--percent"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-fg-muted">
                    <th className="pb-2 pr-4 font-medium">Matière</th>
                    <th className="pb-2 font-medium">Coefficient</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {coefficients.map(item => (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-4 text-fg-title">{item.name}</td>
                      <td className="py-2.5">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            intent="gray"
                            size="sm"
                            iconOnly
                            className="size-7"
                            aria-label={`Diminuer le coefficient de ${item.name}`}
                            onPress={() => updateCoefficient(item.id, item.coefficient - 1)}
                          >
                            <span aria-hidden="true" className="iconify ph--minus" />
                          </Button>
                          <Input
                            type="number"
                            min="1"
                            max="10"
                            aria-label={`Coefficient de ${item.name}`}
                            value={String(item.coefficient)}
                            onChange={event =>
                              updateCoefficient(item.id, Number(event.currentTarget.value) || 1)
                            }
                            className="w-16 text-center"
                          />
                          <Button
                            variant="ghost"
                            intent="gray"
                            size="sm"
                            iconOnly
                            className="size-7"
                            aria-label={`Augmenter le coefficient de ${item.name}`}
                            onPress={() => updateCoefficient(item.id, item.coefficient + 1)}
                          >
                            <span aria-hidden="true" className="iconify ph--plus" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex justify-end">
              <Button variant="solid" intent="primary" size="sm">
                <span aria-hidden="true" className="iconify ph--floppy-disk" />
                Enregistrer les coefficients
              </Button>
            </div>
          </SettingsSection>
        ) : null}

        {activeTab === 'appreciations' ? (
          <SettingsSection
            title="Appréciations textuelles"
            description="Labels associés aux plages de notes."
            icon="ph--star"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-fg-muted">
                    <th className="pb-2 pr-4 font-medium">Appréciation</th>
                    <th className="pb-2 pr-4 font-medium">Note minimale</th>
                    <th className="pb-2 font-medium">Note maximale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {appreciations.map((row, index) => (
                    <tr key={row.label}>
                      <td className="py-2.5 pr-4">
                        <span className="font-medium text-fg-title">{row.label}</span>
                      </td>
                      <td className="py-2.5 pr-4">
                        <Input
                          type="number"
                          min="0"
                          max="20"
                          aria-label={`Note minimale pour ${row.label}`}
                          value={String(row.min)}
                          onChange={event =>
                            updateAppreciationMin(index, Number(event.currentTarget.value) || 0)
                          }
                          className="w-20"
                        />
                      </td>
                      <td className="py-2.5">
                        <span className="text-fg-muted">{row.max}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex justify-end">
              <Button variant="solid" intent="primary" size="sm">
                <span aria-hidden="true" className="iconify ph--floppy-disk" />
                Enregistrer les appréciations
              </Button>
            </div>
          </SettingsSection>
        ) : null}
      </div>
    </section>
  )
}
