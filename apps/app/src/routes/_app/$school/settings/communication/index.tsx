import { useState, type ReactNode } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { StatusBadge, type StatusBadgeTone } from '@schoolar/ui/molecules/status-badge'

import { communicationMessages as initialMessages } from '~/data/courses'

export const Route = createFileRoute('/_app/$school/settings/communication/')({
  component: CommunicationPage,
})

type CommunicationTab = 'messages' | 'templates' | 'settings'

function CommunicationPage() {
  const [tab, setTab] = useState<CommunicationTab>('messages')

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <header className="border-b border-border px-4 py-3 lg:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <span aria-hidden="true" className="iconify ph--chats" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-semibold text-fg-title">Communication</h1>
            <p className="text-xs text-fg-muted">
              {initialMessages.length} message{initialMessages.length > 1 ? 's' : ''} ·{' '}
              {initialMessages.filter(m => m.status === 'sent').length} envoyé
              {initialMessages.filter(m => m.status === 'sent').length > 1 ? 's' : ''}
            </p>
          </div>
          <Button variant="solid" intent="primary" size="sm">
            <span aria-hidden="true" className="iconify ph--plus" />
            <span className="hidden sm:inline">Nouveau message</span>
          </Button>
        </div>
      </header>

      <div className="flex items-center gap-1 border-b border-border px-4 pt-2 lg:px-6">
        <TabButton active={tab === 'messages'} onClick={() => setTab('messages')}>
          Messages
          <CountBadge>{initialMessages.length}</CountBadge>
        </TabButton>
        <TabButton active={tab === 'templates'} onClick={() => setTab('templates')}>
          Modèles
          <CountBadge>3</CountBadge>
        </TabButton>
        <TabButton active={tab === 'settings'} onClick={() => setTab('settings')}>
          Paramètres
        </TabButton>
      </div>

      <div className="min-h-0 flex-1 overflow-auto p-4 lg:p-6">
        {tab === 'messages' ? <MessagesView /> : null}
        {tab === 'templates' ? <TemplatesView /> : null}
        {tab === 'settings' ? <SettingsView /> : null}
      </div>
    </div>
  )
}

function MessagesView() {
  const [messages] = useState(initialMessages)

  const channelConfig: Record<string, { label: string; tone: StatusBadgeTone; icon: string }> = {
    email: { label: 'Email', tone: 'info', icon: 'ph--envelope' },
    sms: { label: 'SMS', tone: 'warning', icon: 'ph--device-mobile' },
  }

  const statusConfig: Record<string, { label: string; tone: StatusBadgeTone }> = {
    sent: { label: 'Envoyé', tone: 'success' },
    draft: { label: 'Brouillon', tone: 'neutral' },
  }

  return (
    <div className="space-y-3">
      {messages.map(message => {
        const channel = channelConfig[message.channel] ?? channelConfig.email
        const status = statusConfig[message.status] ?? statusConfig.sent
        return (
          <article
            key={message.id}
            className="rounded-ui border border-border bg-background transition-colors hover:border-primary/30"
          >
            <div className="flex flex-wrap items-start gap-4 p-4">
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${channel.tone === 'info' ? 'bg-info/10 text-info' : 'bg-warning/10 text-warning'}`}
              >
                <span aria-hidden="true" className={`iconify ${channel.icon}`} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-fg-title">{message.subject}</h3>
                  <StatusBadge tone={channel.tone}>{channel.label}</StatusBadge>
                  <StatusBadge tone={status.tone} dot>
                    {status.label}
                  </StatusBadge>
                </div>
                <p className="mt-1 text-xs text-fg-muted">{message.recipient}</p>
                <p className="mt-1 line-clamp-1 text-xs leading-relaxed text-fg-muted">
                  {message.preview}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-fg-muted">{message.sentDate}</p>
                {message.status === 'sent' && message.totalRecipients > 0 ? (
                  <p className="mt-1 text-xs text-fg-muted">
                    {message.readCount}/{message.totalRecipients} lu
                    {message.totalRecipients > 1 ? 's' : ''}
                  </p>
                ) : null}
                {message.status === 'sent' && message.totalRecipients > 0 ? (
                  <div className="mt-2 h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{
                        width: `${Math.round((message.readCount / message.totalRecipients) * 100)}%`,
                      }}
                    />
                  </div>
                ) : null}
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}

function TemplatesView() {
  const templates = [
    {
      id: 'tpl-welcome',
      name: 'Bienvenue',
      description: 'Message d\'accueil envoyé lors de l\'inscription d\'un nouvel élève.',
      icon: 'ph--hand-waving',
      channel: 'email',
      usageCount: 42,
    },
    {
      id: 'tpl-payment',
      name: 'Rappel de paiement',
      description: 'Notification automatique pour les frais impayés ou en retard.',
      icon: 'ph--currency-circle-dollar',
      channel: 'sms',
      usageCount: 186,
    },
    {
      id: 'tpl-report',
      name: 'Bulletin trimestriel',
      description: 'Envoi du bulletin de notes avec le résumé des appréciations.',
      icon: 'ph--clipboard-text',
      channel: 'email',
      usageCount: 872,
    },
  ]

  return (
    <SettingsSection
      title="Modèles de messages"
      description="Modèles réutilisables pour les communications automatiques."
      icon="ph--file-text"
    >
      <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
        {templates.map(template => (
          <article
            key={template.id}
            className="rounded-lg border border-border bg-surface-background p-4 transition-colors hover:border-primary/30"
          >
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <span aria-hidden="true" className={`iconify ${template.icon}`} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-fg-title">{template.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-fg-muted">
                  {template.description}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
              <StatusBadge tone={template.channel === 'email' ? 'info' : 'warning'}>
                {template.channel === 'email' ? 'Email' : 'SMS'}
              </StatusBadge>
              <span className="text-[11px] text-fg-muted">
                {template.usageCount} utilisation{template.usageCount > 1 ? 's' : ''}
              </span>
            </div>
          </article>
        ))}
      </div>
    </SettingsSection>
  )
}

function SettingsView() {
  const [emailEnabled, setEmailEnabled] = useState(true)
  const [smsEnabled, setSmsEnabled] = useState(true)
  const [autoReminders, setAutoReminders] = useState(true)
  const [readReceipts, setReadReceipts] = useState(false)

  return (
    <SettingsSection
      title="Préférences de notification"
      description="Configurez les canaux de communication et les notifications automatiques."
      icon="ph--bell-ringing"
    >
      <div className="space-y-3">
        <ToggleSetting
          label="Notifications par email"
          description="Envoyer des messages aux parents par email."
          enabled={emailEnabled}
          onToggle={() => setEmailEnabled(v => !v)}
        />
        <ToggleSetting
          label="Notifications par SMS"
          description="Envoyer des notifications par SMS aux parents."
          enabled={smsEnabled}
          onToggle={() => setSmsEnabled(v => !v)}
        />
        <ToggleSetting
          label="Rappels automatiques"
          description="Envoyer des rappels de paiement automatiquement avant l'échéance."
          enabled={autoReminders}
          onToggle={() => setAutoReminders(v => !v)}
        />
        <ToggleSetting
          label="Accusés de lecture"
          description="Suivre quand les parents ont lu les messages envoyés."
          enabled={readReceipts}
          onToggle={() => setReadReceipts(v => !v)}
        />
      </div>
    </SettingsSection>
  )
}

function ToggleSetting({
  label,
  description,
  enabled,
  onToggle,
}: {
  label: string
  description: string
  enabled: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex w-full items-center justify-between gap-4 rounded-lg border border-border bg-surface-background p-4 text-left"
    >
      <div>
        <p className="text-sm font-medium text-fg-title">{label}</p>
        <p className="mt-0.5 text-xs text-fg-muted">{description}</p>
      </div>
      <span
        aria-hidden="true"
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${enabled ? 'bg-primary' : 'bg-muted'}`}
      >
        <span
          className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-transform ${enabled ? 'translate-x-[18px]' : 'translate-x-0.5'}`}
        />
      </span>
    </button>
  )
}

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

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-medium transition-colors ${active ? 'border-primary text-primary' : 'border-transparent text-fg-muted hover:text-fg-title'}`}
    >
      {children}
    </button>
  )
}

function CountBadge({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-fg-muted">
      {children}
    </span>
  )
}
