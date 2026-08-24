'use client'

import { useMemo, useState } from 'react'

import { Button } from '@schoolar/ui/jk/button'
import { Input, InputGroup } from '@schoolar/ui/jk/input'
import { Keyboard } from '@schoolar/ui/jk/keyboard'
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
  ModalTitle,
} from '@schoolar/ui/jk/modal'

export interface CommandMenuItem {
  id: string
  label: string
  description?: string
  icon: string
  group: string
  keywords?: string[]
}

interface AppCommandMenuProps {
  items?: CommandMenuItem[]
  labels?: CommandMenuLabels
  onSelect?: (item: CommandMenuItem) => void
}

export interface CommandMenuLabels {
  triggerLabel: string
  triggerPlaceholder: string
  title: string
  subtitle: string
  searchPlaceholder: string
  searchAriaLabel: string
  closeShortcut: string
  openHint: string
  noResultsTitle: string
  noResultsDescription: string
  resultsLabel: (count: number) => string
}

const defaultLabels: CommandMenuLabels = {
  triggerLabel: 'Ouvrir la recherche globale',
  triggerPlaceholder: 'Rechercher une action, un élève...',
  title: 'Recherche globale',
  subtitle: 'Navigation rapide dans l’espace de travail',
  searchPlaceholder: 'Tapez une action, un nom, un module...',
  searchAriaLabel: 'Rechercher une action',
  closeShortcut: 'ESC',
  openHint: 'Entrée pour ouvrir',
  noResultsTitle: 'Aucun résultat trouvé',
  noResultsDescription: 'Essayez un autre nom, une action ou un module.',
  resultsLabel: count => `${count} résultat${count > 1 ? 's' : ''}`,
}

const defaultItems: CommandMenuItem[] = [
  {
    id: 'new-payment',
    label: 'Enregistrer un paiement',
    description: 'Ouvrir le formulaire d’encaissement',
    icon: 'ph--receipt',
    group: 'Actions rapides',
    keywords: ['caisse', 'reçu', 'finance'],
  },
  {
    id: 'new-student',
    label: 'Ajouter un élève',
    description: 'Créer une nouvelle fiche élève',
    icon: 'ph--student',
    group: 'Actions rapides',
    keywords: ['scolarité', 'inscription'],
  },
  {
    id: 'search-enrollment',
    label: 'Rechercher une inscription',
    description: 'Trouver un dossier par élève ou numéro',
    icon: 'ph--files',
    group: 'Navigation',
    keywords: ['dossier', 'demande'],
  },
  {
    id: 'sync',
    label: 'Voir la synchronisation',
    description: 'Consulter les changements et appareils',
    icon: 'ph--arrows-clockwise',
    group: 'Navigation',
    keywords: ['offline', 'réseau'],
  },
]

export function AppCommandMenu({
  items = defaultItems,
  labels = defaultLabels,
  onSelect,
}: AppCommandMenuProps) {
  const [query, setQuery] = useState('')
  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('fr-FR')
    if (!normalized) return items
    return items.filter(item =>
      [item.label, item.description, item.group, ...(item.keywords ?? [])]
        .filter(Boolean)
        .some(value => value?.toLocaleLowerCase('fr-FR').includes(normalized)),
    )
  }, [items, query])
  const groupedItems = useMemo(() => {
    const groups = new Map<string, CommandMenuItem[]>()
    for (const item of filteredItems) {
      groups.set(item.group, [...(groups.get(item.group) ?? []), item])
    }
    return [...groups.entries()]
  }, [filteredItems])

  return (
    <Modal>
      <Button
        variant="outline"
        intent="gray"
        size="sm"
        className="h-9 w-9 justify-center gap-2 border-border bg-bg-surface px-0 text-fg-muted shadow-xs ring-1 ring-transparent transition-all hover:border-fg-muted/30 hover:bg-bg-muted hover:text-fg-title hover:ring-border md:flex md:w-72 md:justify-start md:px-3 xl:w-88"
        aria-label={labels.triggerLabel}
      >
        <span className="flex size-6 shrink-0 items-center justify-center rounded-ui border border-border bg-background text-fg-muted">
          <span aria-hidden="true" className="iconify ph--magnifying-glass text-sm" />
        </span>
        <span className="hidden min-w-0 flex-1 truncate text-left text-xs font-normal text-fg-muted md:inline">
          {labels.triggerPlaceholder}
        </span>
        <Keyboard
          variant="default"
          size="xs"
          className="hidden border border-border bg-background px-1.5 text-[10px] text-fg-muted md:inline-flex"
        >
          ⌘K
        </Keyboard>
      </Button>
      <ModalContent
        size="2xl"
        isBlurred
        className="overflow-hidden border border-border bg-background p-0 shadow-2xl ring-1 ring-border sm:rounded-card"
      >
        {({ close }) => (
          <>
            <ModalHeader className="border-b border-border bg-bg-surface px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-ui border border-border bg-background text-fg-title shadow-xs">
                  <span aria-hidden="true" className="iconify ph--command" />
                </span>
                <div className="min-w-0">
                  <ModalTitle>{labels.title}</ModalTitle>
                  <p className="mt-0.5 truncate text-xs text-fg-muted">
                    {labels.subtitle}
                  </p>
                </div>
              </div>
            </ModalHeader>
            <ModalBody className="p-0">
              <div className="border-b border-border p-3">
                <InputGroup
                  size="lg"
                  className="h-12 border-border bg-bg-surface shadow-xs ring-1 ring-transparent focus-within:border-fg-muted/35 focus-within:bg-background focus-within:ring-border"
                >
                  <InputGroup.Leading absolute>
                    <span
                      aria-hidden="true"
                      className="iconify ph--magnifying-glass text-base text-fg-muted"
                    />
                  </InputGroup.Leading>
                  <Input
                    autoFocus
                    variant="unstyled"
                    value={query}
                    onChange={event => setQuery(event.currentTarget.value)}
                    placeholder={labels.searchPlaceholder}
                    aria-label={labels.searchAriaLabel}
                    className="h-full w-full ps-10 pe-24 text-sm text-fg-title placeholder:text-fg-muted"
                  />
                  <InputGroup.Trailing absolute className="gap-1">
                    <Keyboard
                      variant="default"
                      size="xs"
                      className="border border-border bg-bg-surface"
                    >
                      {labels.closeShortcut}
                    </Keyboard>
                  </InputGroup.Trailing>
                </InputGroup>
              </div>

              <div className="max-h-[420px] overflow-y-auto bg-background px-2 py-2">
                {groupedItems.length ? (
                  groupedItems.map(([group, groupItems]) => (
                    <section key={group} className="py-1">
                      <div className="flex items-center gap-2 px-2 pb-1 pt-2">
                        <span className="text-[10px] font-semibold uppercase text-fg-muted">
                          {group}
                        </span>
                        <span className="h-px min-w-4 flex-1 bg-border" />
                      </div>
                      <div className="space-y-1">
                        {groupItems.map(item => (
                          <Button
                            key={item.id}
                            variant="ghost"
                            intent="gray"
                            size="none"
                            className="group flex h-auto w-full items-center justify-start gap-3 rounded-ui border border-transparent px-3 py-2.5 text-left transition-colors hover:border-border hover:bg-bg-surface"
                            onPress={() => {
                              onSelect?.(item)
                              close()
                            }}
                          >
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-ui border border-border bg-bg-surface text-fg-muted group-hover:bg-background group-hover:text-fg-title">
                              <span aria-hidden="true" className={`iconify ${item.icon}`} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-semibold text-fg-title">
                                {item.label}
                              </span>
                              {item.description ? (
                                <span className="mt-0.5 block truncate text-xs text-fg-muted">
                                  {item.description}
                                </span>
                              ) : null}
                            </span>
                            <span className="flex size-7 shrink-0 items-center justify-center rounded-ui text-fg-muted opacity-0 transition-opacity group-hover:opacity-100">
                              <span aria-hidden="true" className="iconify ph--arrow-right" />
                            </span>
                          </Button>
                        ))}
                      </div>
                    </section>
                  ))
                ) : (
                  <div className="flex min-h-64 flex-col items-center justify-center px-4 py-12 text-center">
                    <span className="flex size-12 items-center justify-center rounded-ui border border-border bg-bg-surface text-xl text-fg-muted">
                      <span aria-hidden="true" className="iconify ph--magnifying-glass" />
                    </span>
                    <p className="mt-3 text-sm font-semibold text-fg-title">{labels.noResultsTitle}</p>
                    <p className="mt-1 text-xs text-fg-muted">
                      {labels.noResultsDescription}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-border bg-bg-surface px-4 py-2 text-[11px] text-fg-muted">
                <span className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="iconify ph--arrow-elbow-down-left" />
                  {labels.openHint}
                </span>
                <span>{labels.resultsLabel(filteredItems.length)}</span>
              </div>
            </ModalBody>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}
