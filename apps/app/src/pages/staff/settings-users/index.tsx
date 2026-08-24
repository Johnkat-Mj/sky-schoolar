import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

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
import {
  Table,
  TableCell,
  TableColumn,
  TableColumns,
  TableRow,
  TableRows,
} from '@schoolar/ui/jk/table'
import { StatusBadge, type StatusBadgeTone } from '@schoolar/ui/molecules/status-badge'

import { memberKeys } from '~/entities/member/query-keys'
import type { AcademicClass, AcademicSection } from '~/entities/academic/types'
import { academicKeys } from '~/entities/academic/query-keys'
import type { Member, MemberAccessScope, MemberStatus } from '~/entities/member/types'
import { roleKeys } from '~/entities/role/query-keys'
import type { Role } from '~/entities/role/types'
import { useDisableMember } from '~/features/members/disable-member/use-disable-member'
import { useInviteMember } from '~/features/members/invite-member/use-invite-member'
import { useUpdateMemberAccess } from '~/features/members/update-member-access/use-update-member-access'
import { useI18n } from '~/i18n'
import type { TranslationKey } from '~/i18n/dictionaries'
import { fetchMembers, fetchRoles } from '~/shared/api/rbac'
import { fetchAcademicResource } from '~/shared/api/academics'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'
import { AccessPageHeader, MutationNotice, QueryState } from '../access-shared'

const statusTones: Record<MemberStatus, StatusBadgeTone> = {
  active: 'success',
  pending: 'warning',
  disabled: 'danger',
}

export function SettingsUsersPage() {
  const { t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId
  const canManage = hasSchoolPermission(school, 'users.manage')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | MemberStatus>('all')
  const [success, setSuccess] = useState<string | null>(null)
  const membersQuery = useQuery({
    queryKey: memberKeys.list(schoolId ?? 'none'),
    queryFn: () => fetchMembers(schoolId!),
    enabled: Boolean(schoolId),
  })
  const rolesQuery = useQuery({
    queryKey: roleKeys.list(schoolId ?? 'none'),
    queryFn: () => fetchRoles(schoolId!),
    enabled: Boolean(schoolId),
  })
  const sectionsQuery = useQuery({
    queryKey: academicKeys.sections(schoolId ?? 'none'),
    queryFn: () => fetchAcademicResource<AcademicSection>(schoolId!, 'sections'),
    enabled: Boolean(schoolId),
  })
  const classesQuery = useQuery({
    queryKey: academicKeys.classes(schoolId ?? 'none'),
    queryFn: () => fetchAcademicResource<AcademicClass>(schoolId!, 'classes'),
    enabled: Boolean(schoolId),
  })
  const updateMutation = useUpdateMemberAccess(schoolId ?? 'none')
  const disableMutation = useDisableMember(schoolId ?? 'none')
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const members = useMemo(
    () =>
      (membersQuery.data ?? []).filter(member => {
        const matchesStatus = status === 'all' || member.status === status
        const haystack = [member.user?.name, member.user?.email, member.role?.name]
          .filter(Boolean)
          .join(' ')
          .toLocaleLowerCase()
        return matchesStatus && (!normalizedQuery || haystack.includes(normalizedQuery))
      }),
    [membersQuery.data, normalizedQuery, status],
  )
  const mutationError = updateMutation.error ?? disableMutation.error

  return (
    <section className="min-h-0 flex-1 overflow-auto bg-background">
      <AccessPageHeader
        title={t('access.users.title')}
        description={t('access.users.description')}
        action={
          schoolId && canManage ? (
            <InviteMemberModal schoolId={schoolId} roles={rolesQuery.data ?? []} />
          ) : null
        }
      />
      <MutationNotice error={mutationError} success={success} />
      <div className="flex flex-wrap gap-2 border-b border-border px-4 py-3 lg:px-6">
        <div className="relative min-w-56 flex-1 sm:max-w-xl">
          <span
            aria-hidden="true"
            className="iconify ph--magnifying-glass pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted"
          />
          <Input
            aria-label={t('access.users.searchLabel')}
            value={query}
            onChange={event => setQuery(event.currentTarget.value)}
            placeholder={t('access.users.searchPlaceholder')}
            className="w-full ps-9"
          />
        </div>
        <Select
          aria-label={t('access.users.statusFilter')}
          selectedKey={status}
          onSelectionChange={key => setStatus(String(key) as typeof status)}
        >
          <SelectTrigger className="min-w-40" />
          <SelectContent>
            <SelectItem id="all">{t('access.status.all')}</SelectItem>
            <SelectItem id="active">{t('access.status.active')}</SelectItem>
            <SelectItem id="pending">{t('access.status.pending')}</SelectItem>
            <SelectItem id="disabled">{t('access.status.disabled')}</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <QueryState
        isPending={!schoolId || membersQuery.isPending || rolesQuery.isPending}
        error={membersQuery.error ?? rolesQuery.error}
        onRetry={() => {
          void membersQuery.refetch()
          void rolesQuery.refetch()
        }}
      >
        {members.length ? (
          <Table aria-label={t('access.users.tableLabel')}>
            <TableColumns>
              <TableColumn id="member" isRowHeader>
                {t('access.users.member')}
              </TableColumn>
              <TableColumn id="role">{t('access.users.role')}</TableColumn>
              <TableColumn id="scope">{t('access.users.scope')}</TableColumn>
              <TableColumn id="status">{t('access.users.status')}</TableColumn>
              <TableColumn id="actions">{t('access.users.actions')}</TableColumn>
            </TableColumns>
            <TableRows items={members}>
              {member => (
                <TableRow id={member.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                        {initials(member.user?.name ?? member.user?.email ?? '?')}
                      </span>
                      <span>
                        <span className="block font-medium text-fg-title">
                          {member.user?.name ?? t('access.users.unknown')}
                        </span>
                        <span className="block text-xs text-fg-muted">{member.user?.email}</span>
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {canManage ? (
                      <RoleSelect
                        member={member}
                        roles={rolesQuery.data ?? []}
                        disabled={updateMutation.isPending}
                        onChange={roleId => {
                          setSuccess(null)
                          updateMutation.mutate(
                            { membershipId: member.id, input: { roleId } },
                            { onSuccess: () => setSuccess(t('access.users.updated')) },
                          )
                        }}
                      />
                    ) : (
                      (member.role?.name ?? t('access.users.noRole'))
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-fg-muted">
                    {canManage && schoolId ? (
                      <ScopeModal
                        member={member}
                        sections={sectionsQuery.data ?? []}
                        classes={classesQuery.data ?? []}
                        disabled={updateMutation.isPending}
                        onSave={input => {
                          setSuccess(null)
                          updateMutation.mutate(
                            { membershipId: member.id, input },
                            { onSuccess: () => setSuccess(t('access.users.updated')) },
                          )
                        }}
                      />
                    ) : (
                      scopeLabel(member, t)
                    )}
                  </TableCell>
                  <TableCell>
                    <StatusBadge tone={statusTones[member.status]} dot>
                      {t(`access.status.${member.status}` as TranslationKey)}
                    </StatusBadge>
                  </TableCell>
                  <TableCell>
                    {canManage && member.status === 'active' ? (
                      <Button
                        variant="outline"
                        intent="gray"
                        size="sm"
                        className="text-destructive"
                        isDisabled={disableMutation.isPending}
                        onPress={() => {
                          setSuccess(null)
                          disableMutation.mutate(member.id, {
                            onSuccess: () => setSuccess(t('access.users.disabledNotice')),
                          })
                        }}
                      >
                        {t('access.users.disable')}
                      </Button>
                    ) : canManage && member.status === 'disabled' ? (
                      <Button
                        variant="solid"
                        intent="primary"
                        size="sm"
                        isDisabled={updateMutation.isPending}
                        onPress={() =>
                          updateMutation.mutate(
                            { membershipId: member.id, input: { status: 'active' } },
                            { onSuccess: () => setSuccess(t('access.users.enabledNotice')) },
                          )
                        }
                      >
                        {t('access.users.enable')}
                      </Button>
                    ) : null}
                  </TableCell>
                </TableRow>
              )}
            </TableRows>
          </Table>
        ) : (
          <p className="p-8 text-center text-sm text-fg-muted">{t('access.users.empty')}</p>
        )}
      </QueryState>
    </section>
  )
}

function ScopeModal({
  member,
  sections,
  classes,
  disabled,
  onSave,
}: {
  member: Member
  sections: AcademicSection[]
  classes: AcademicClass[]
  disabled: boolean
  onSave: (input: {
    sectionScope: MemberAccessScope
    sectionIds: string[]
    classScope: MemberAccessScope
    classIds: string[]
  }) => void
}) {
  const { t } = useI18n()
  const [sectionScope, setSectionScope] = useState(member.sectionScope)
  const [sectionIds, setSectionIds] = useState(member.sectionIds)
  const [classScope, setClassScope] = useState(member.classScope)
  const [classIds, setClassIds] = useState(member.classIds)
  const toggle = (values: string[], id: string) =>
    values.includes(id) ? values.filter(value => value !== id) : [...values, id]
  return (
    <Modal>
      <Button variant="outline" intent="gray" size="sm">
        {scopeLabel(member, t)}
      </Button>
      <ModalContent size="lg" isBlurred>
        {({ close }) => (
          <>
            <ModalHeader>
              <ModalTitle>{t('access.scope.edit')}</ModalTitle>
              <ModalDescription>{t('access.scope.editDescription')}</ModalDescription>
            </ModalHeader>
            <ModalBody className="grid gap-5 md:grid-cols-2">
              <ScopePicker
                label={t('access.scope.sections')}
                mode={sectionScope}
                setMode={setSectionScope}
                items={sections}
                selected={sectionIds}
                toggle={id => setSectionIds(current => toggle(current, id))}
              />
              <ScopePicker
                label={t('access.scope.classes')}
                mode={classScope}
                setMode={setClassScope}
                items={classes}
                selected={classIds}
                toggle={id => setClassIds(current => toggle(current, id))}
              />
            </ModalBody>
            <ModalFooter>
              <Button variant="ghost" intent="gray" size="sm" onPress={close}>
                {t('access.cancel')}
              </Button>
              <Button
                variant="solid"
                intent="primary"
                size="sm"
                isDisabled={disabled}
                onPress={() => {
                  onSave({
                    sectionScope,
                    sectionIds: sectionScope === 'selected' ? sectionIds : [],
                    classScope,
                    classIds: classScope === 'selected' ? classIds : [],
                  })
                  close()
                }}
              >
                {t('access.save')}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}

function ScopePicker({
  label,
  mode,
  setMode,
  items,
  selected,
  toggle,
}: {
  label: string
  mode: MemberAccessScope
  setMode: (mode: MemberAccessScope) => void
  items: Array<{ id: string; name: string }>
  selected: string[]
  toggle: (id: string) => void
}) {
  const { t } = useI18n()
  return (
    <fieldset className="rounded-ui border border-border p-3">
      <Label>{label}</Label>
      <Select
        aria-label={label}
        selectedKey={mode}
        onSelectionChange={key => setMode(String(key) as MemberAccessScope)}
      >
        <SelectTrigger className="mt-1 w-full" />
        <SelectContent>
          <SelectItem id="all">{t('access.scope.all')}</SelectItem>
          <SelectItem id="selected">{t('access.scope.selected')}</SelectItem>
          <SelectItem id="none">{t('access.scope.none')}</SelectItem>
        </SelectContent>
      </Select>
      {mode === 'selected' ? (
        <div className="mt-3 max-h-48 space-y-2 overflow-auto">
          {items.map(item => (
            <label key={item.id} className="flex items-center gap-2 text-sm text-fg-muted">
              <input
                type="checkbox"
                checked={selected.includes(item.id)}
                onChange={() => toggle(item.id)}
              />
              {item.name}
            </label>
          ))}
        </div>
      ) : null}
    </fieldset>
  )
}

function RoleSelect({
  member,
  roles,
  disabled,
  onChange,
}: {
  member: Member
  roles: Role[]
  disabled: boolean
  onChange: (roleId: string) => void
}) {
  const { t } = useI18n()
  return (
    <Select
      aria-label={t('access.users.role')}
      selectedKey={member.role?.id ?? ''}
      onSelectionChange={key => onChange(String(key))}
      isDisabled={disabled}
    >
      <SelectTrigger className="min-w-36" />
      <SelectContent>
        {roles.map(role => (
          <SelectItem key={role.id} id={role.id}>
            {role.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function InviteMemberModal({ schoolId, roles }: { schoolId: string; roles: Role[] }) {
  const { t } = useI18n()
  const mutation = useInviteMember(schoolId)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [roleId, setRoleId] = useState('')
  return (
    <Modal>
      <Button variant="solid" intent="primary" size="sm">
        <span aria-hidden="true" className="iconify ph--user-plus" />
        {t('access.users.invite')}
      </Button>
      <ModalContent size="md" isBlurred>
        {({ close }) => (
          <>
            <ModalHeader>
              <ModalTitle>{t('access.users.inviteTitle')}</ModalTitle>
              <ModalDescription>{t('access.users.inviteDescription')}</ModalDescription>
            </ModalHeader>
            <ModalBody className="space-y-4">
              <div>
                <Label>{t('access.users.fullName')}</Label>
                <Input
                  className="mt-1 w-full"
                  value={name}
                  onChange={event => setName(event.currentTarget.value)}
                />
              </div>
              <div>
                <Label>{t('access.users.email')}</Label>
                <Input
                  className="mt-1 w-full"
                  type="email"
                  value={email}
                  onChange={event => setEmail(event.currentTarget.value)}
                />
              </div>
              <div>
                <Label>{t('access.users.role')}</Label>
                <Select
                  aria-label={t('access.users.role')}
                  selectedKey={roleId}
                  onSelectionChange={key => setRoleId(String(key))}
                >
                  <SelectTrigger className="mt-1 w-full" />
                  <SelectContent>
                    {roles.map(role => (
                      <SelectItem key={role.id} id={role.id}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <MutationNotice error={mutation.error} />
            </ModalBody>
            <ModalFooter>
              <Button variant="ghost" intent="gray" size="sm" onPress={close}>
                {t('access.cancel')}
              </Button>
              <Button
                variant="solid"
                intent="primary"
                size="sm"
                isDisabled={mutation.isPending || !email.trim() || !roleId}
                onPress={() =>
                  mutation.mutate(
                    { fullName: name.trim() || undefined, email: email.trim(), roleId },
                    {
                      onSuccess: () => {
                        setName('')
                        setEmail('')
                        setRoleId('')
                        close()
                      },
                    },
                  )
                }
              >
                {mutation.isPending ? t('access.saving') : t('access.users.sendInvite')}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}

function initials(value: string) {
  return value
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase()
}

function scopeLabel(member: Member, t: (key: TranslationKey) => string) {
  if (member.sectionScope === 'all' && member.classScope === 'all') return t('access.scope.all')
  if (member.sectionScope === 'none' && member.classScope === 'none') return t('access.scope.none')
  return t('access.scope.selected')
}
