import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Input } from '@schoolar/ui/jk/input'
import { Switch } from '@schoolar/ui/jk/switch'

import { currentUserProfile } from '~/data/user-profile'
import { useI18n } from '~/i18n'
import { Field, ProfileSection } from '~/pages/staff/profile/profile-ui'

export const Route = createFileRoute('/_app/$school/profile/security')({
  component: ProfileSecurityPage,
})

function ProfileSecurityPage() {
  const { t } = useI18n()
  const profile = currentUserProfile
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(profile.twoFactorEnabled)

  return (
    <div className="space-y-4">
      <ProfileSection
        title={t('profile.security.passwordTitle')}
        description={t('profile.security.passwordDescription')}
        icon="ph--key"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('profile.security.currentPassword')}>
            <Input
              aria-label={t('profile.security.currentPassword')}
              type="password"
              value={currentPassword}
              onChange={event => setCurrentPassword(event.currentTarget.value)}
            />
          </Field>
          <div />
          <Field label={t('profile.security.newPassword')}>
            <Input
              aria-label={t('profile.security.newPassword')}
              type="password"
              value={newPassword}
              onChange={event => setNewPassword(event.currentTarget.value)}
            />
          </Field>
          <Field label={t('profile.security.confirmPassword')}>
            <Input
              aria-label={t('profile.security.confirmPassword')}
              type="password"
              value={confirmPassword}
              onChange={event => setConfirmPassword(event.currentTarget.value)}
            />
          </Field>
        </div>
        <p className="mt-2 text-[11px] text-fg-muted">
          {t('profile.security.lastChange')} : {profile.lastPasswordChange}
        </p>
        <div className="mt-4 flex justify-end">
          <Button
            variant="solid"
            intent="primary"
            size="sm"
            isDisabled={!currentPassword || !newPassword || newPassword !== confirmPassword}
          >
            <span aria-hidden="true" className="iconify ph--key" />
            {t('profile.security.updatePassword')}
          </Button>
        </div>
      </ProfileSection>

      <ProfileSection
        title={t('profile.security.twoFactorTitle')}
        description={t('profile.security.twoFactorDescription')}
        icon="ph--shield-check"
      >
        <ToggleRow
          label={t('profile.security.twoFactorTitle')}
          description={t('profile.security.twoFactorHelp')}
          checked={twoFactorEnabled}
          onChange={setTwoFactorEnabled}
        />
        {twoFactorEnabled ? (
          <div className="mt-4 rounded-lg border border-success/20 bg-success/5 p-3">
            <div className="flex items-center gap-2 text-xs text-success">
              <span aria-hidden="true" className="iconify ph--check-circle" />
              {t('profile.security.twoFactorEnabled')}
            </div>
            <div className="mt-3">
              <p className="text-[11px] font-medium text-fg-title">
                {t('profile.security.recoveryCodes')}
              </p>
              <p className="mt-0.5 text-[11px] text-fg-muted">
                {t('profile.security.recoveryCodesHelp')}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1 sm:grid-cols-4">
                {['8F3K-2M9X', 'QW7R-4TN1', 'BH5J-6LP8', 'XC2D-9WF3'].map(code => (
                  <code
                    key={code}
                    className="rounded bg-muted px-2 py-1 font-mono text-[11px] text-fg-title"
                  >
                    {code}
                  </code>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </ProfileSection>
    </div>
  )
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface-background p-3">
      <div>
        <p className="text-xs font-semibold text-fg-title">{label}</p>
        <p className="mt-0.5 text-[11px] text-fg-muted">{description}</p>
      </div>
      <Switch
        size="sm"
        isSelected={checked}
        aria-label={label}
        onChange={onChange}
        className="shrink-0"
      />
    </div>
  )
}
