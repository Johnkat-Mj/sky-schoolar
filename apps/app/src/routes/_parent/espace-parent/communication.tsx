import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Input } from '@schoolar/ui/jk/input'
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import { parentConversations as initialConversations } from '~/data/parent-portal'

export const Route = createFileRoute('/_parent/espace-parent/communication')({
  component: ParentCommunicationPage,
})

function ParentCommunicationPage() {
  const [conversations, setConversations] = useState(initialConversations)
  const [selectedId, setSelectedId] = useState(conversations[0]?.id ?? '')
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')
  const selected = conversations.find(item => item.id === selectedId) ?? conversations[0]
  const filtered = conversations.filter(item =>
    [item.title, item.participant, item.childName]
      .filter(Boolean)
      .some(value => value?.toLocaleLowerCase('fr-FR').includes(query.toLocaleLowerCase('fr-FR'))),
  )
  if (!selected) return null

  const send = () => {
    if (!draft.trim()) return
    setConversations(current =>
      current.map(item =>
        item.id === selected.id
          ? {
              ...item,
              lastMessage: draft.trim(),
              lastAt: 'À l’instant',
              messages: [
                ...item.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: 'parent' as const,
                  author: 'Vous',
                  content: draft.trim(),
                  time: 'À l’instant',
                },
              ],
            }
          : item,
      ),
    )
    setDraft('')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-fg-muted">École et famille</p>
          <h1 className="mt-1 text-xl font-semibold text-fg-title">Messages</h1>
          <p className="mt-1 text-xs text-fg-muted">
            Échangez avec les titulaires et l’administration.
          </p>
        </div>
        <Button variant="solid" intent="primary" size="sm">
          <span aria-hidden="true" className="iconify ph--plus" />
          Nouveau message
        </Button>
      </div>
      <div className="grid min-h-[620px] overflow-hidden rounded-2xl border border-border bg-background shadow-sm lg:grid-cols-[340px_1fr]">
        <aside className="border-b border-border lg:border-b-0 lg:border-r">
          <div className="border-b border-border p-3">
            <div className="relative">
              <span
                aria-hidden="true"
                className="iconify ph--magnifying-glass pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted"
              />
              <Input
                aria-label="Rechercher une conversation"
                value={query}
                onChange={event => setQuery(event.currentTarget.value)}
                placeholder="Rechercher un message"
                className="w-full ps-9"
              />
            </div>
          </div>
          <div className="max-h-64 overflow-y-auto lg:max-h-[556px]">
            {filtered.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id)
                  setConversations(current =>
                    current.map(conversation =>
                      conversation.id === item.id ? { ...conversation, unread: 0 } : conversation,
                    ),
                  )
                }}
                data-state={selected.id === item.id ? 'active' : 'inactive'}
                className="flex w-full items-start gap-3 border-b border-border p-4 text-left hover:bg-surface-background fx-active:bg-primary/5"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {item.participant
                    .split(' ')
                    .slice(0, 2)
                    .map(value => value[0])
                    .join('')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-fg-title">
                      {item.title}
                    </span>
                    <span className="shrink-0 text-[9px] text-fg-muted">{item.lastAt}</span>
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-fg-muted">
                    {item.participant} · {item.role}
                  </span>
                  <span className="mt-1 block truncate text-[11px] text-fg-muted">
                    {item.lastMessage}
                  </span>
                </span>
                {item.unread ? (
                  <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-destructive text-[9px] text-white">
                    {item.unread}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </aside>
        <section className="flex min-h-0 flex-col">
          <header className="flex items-center gap-3 border-b border-border p-4">
            <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {selected.participant
                .split(' ')
                .slice(0, 2)
                .map(value => value[0])
                .join('')}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-sm font-semibold text-fg-title">
                {selected.participant}
              </h2>
              <p className="truncate text-[11px] text-fg-muted">
                {selected.role}
                {selected.childName ? ` · ${selected.childName}` : ''}
              </p>
            </div>
            <StatusBadge tone="success" dot>
              Disponible
            </StatusBadge>
            <Button
              variant="ghost"
              intent="gray"
              size="sm"
              iconOnly
              aria-label="Informations sur la conversation"
            >
              <span aria-hidden="true" className="iconify ph--info" />
            </Button>
          </header>
          <div className="flex-1 space-y-4 overflow-y-auto bg-surface-background/50 p-4 sm:p-6">
            <div className="text-center">
              <span className="rounded-full bg-muted px-3 py-1 text-[9px] text-fg-muted">
                Conversation sécurisée par l’école
              </span>
            </div>
            {selected.messages.map(message => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'parent' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-5 sm:max-w-[70%] ${message.sender === 'parent' ? 'rounded-br-md bg-primary text-white' : 'rounded-bl-md border border-border bg-background text-fg'}`}
                >
                  <p>{message.content}</p>
                  <p
                    className={`mt-1 text-[9px] ${message.sender === 'parent' ? 'text-white/65' : 'text-fg-muted'}`}
                  >
                    {message.author} · {message.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <footer className="border-t border-border p-3">
            <div className="flex items-end gap-2">
              <Button
                variant="ghost"
                intent="gray"
                size="sm"
                iconOnly
                aria-label="Joindre un fichier"
              >
                <span aria-hidden="true" className="iconify ph--paperclip" />
              </Button>
              <textarea
                value={draft}
                onInput={event => setDraft(event.currentTarget.value)}
                onKeyDown={event => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    send()
                  }
                }}
                placeholder="Écrivez votre message…"
                className="min-h-10 max-h-28 flex-1 resize-none rounded-xl border border-border-input bg-background px-3 py-2 text-xs text-fg outline-none focus:border-primary"
              />
              <Button
                variant="solid"
                intent="primary"
                size="sm"
                iconOnly
                aria-label="Envoyer le message"
                isDisabled={!draft.trim()}
                onPress={send}
              >
                <span aria-hidden="true" className="iconify ph--paper-plane-tilt" />
              </Button>
            </div>
            <p className="mt-2 text-center text-[9px] text-fg-muted">
              Les messages sont visibles par les personnels autorisés de l’école.
            </p>
          </footer>
        </section>
      </div>
    </div>
  )
}
