import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { Button } from '@schoolar/ui/jk/button'
import { Checkbox } from '@schoolar/ui/jk/checkbox'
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
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import { groupPermissions } from '~/entities/permission/mappers'
import { permissionKeys } from '~/entities/permission/query-keys'
import { roleKeys } from '~/entities/role/query-keys'
import type { Role } from '~/entities/role/types'
import { useCreateRole } from '~/features/roles/create-role/use-create-role'
import { useDeleteRole } from '~/features/roles/delete-role/use-delete-role'
import { useEditRole } from '~/features/roles/edit-role/use-edit-role'
import { useI18n } from '~/i18n'
import { fetchPermissions, fetchRoles } from '~/shared/api/rbac'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'
import { AccessPageHeader, MutationNotice, QueryState } from '../access-shared'

const emptyRoles: Role[] = []

export function SettingsRolesPage() {
  const { t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId
  const canManage = hasSchoolPermission(school, 'roles.manage')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const rolesQuery = useQuery({
    queryKey: roleKeys.list(schoolId ?? 'none'),
    queryFn: () => fetchRoles(schoolId!),
    enabled: Boolean(schoolId),
  })
  const permissionsQuery = useQuery({
    queryKey: permissionKeys.catalog(schoolId ?? 'none'),
    queryFn: () => fetchPermissions(schoolId!),
    enabled: Boolean(schoolId),
  })
  const deleteMutation = useDeleteRole(schoolId ?? 'none')
  const roles = rolesQuery.data ?? emptyRoles
  const selectedRole = roles.find(role => role.id === selectedId) ?? roles[0] ?? null

  useEffect(() => {
    if (roles[0] && !roles.some(role => role.id === selectedId)) setSelectedId(roles[0].id)
  }, [roles, selectedId])

  return (
    <section className="min-h-0 flex-1 overflow-auto bg-background">
      <AccessPageHeader
        title={t('access.roles.title')}
        description={t('access.roles.description')}
        action={
          schoolId && canManage ? (
            <RoleModal
              mode="create"
              schoolId={schoolId}
              permissions={permissionsQuery.data ?? []}
            />
          ) : null
        }
      />
      <MutationNotice error={deleteMutation.error} success={success} />
      <QueryState
        isPending={!schoolId || rolesQuery.isPending || permissionsQuery.isPending}
        error={rolesQuery.error ?? permissionsQuery.error}
        onRetry={() => {
          void rolesQuery.refetch()
          void permissionsQuery.refetch()
        }}
      >
        {selectedRole ? (
          <div className="grid gap-4 p-4 lg:grid-cols-[280px_1fr] lg:p-6">
            <aside className="space-y-2">
              {roles.map(role => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedId(role.id)}
                  data-state={selectedRole.id === role.id ? 'active' : 'inactive'}
                  className="w-full rounded-ui border border-border bg-background p-3 text-left hover:border-primary/30 fx-active:border-primary/40 fx-active:bg-primary/5"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-fg-title">{role.name}</span>
                    {role.isSystem ? (
                      <StatusBadge tone="neutral">{t('access.roles.system')}</StatusBadge>
                    ) : null}
                  </span>
                  <span className="mt-1 block text-xs text-fg-muted">
                    {role.description ?? t('access.roles.noDescription')}
                  </span>
                </button>
              ))}
            </aside>
            <article className="rounded-ui border border-border bg-background">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border p-4">
                <div>
                  <h2 className="text-lg font-semibold text-fg-title">{selectedRole.name}</h2>
                  <p className="mt-1 text-sm text-fg-muted">
                    {selectedRole.description ?? t('access.roles.noDescription')}
                  </p>
                </div>
                {canManage && !selectedRole.isSystem && schoolId ? (
                  <div className="flex gap-2">
                    <RoleModal
                      key={selectedRole.id}
                      mode="edit"
                      schoolId={schoolId}
                      role={selectedRole}
                      permissions={permissionsQuery.data ?? []}
                    />
                    <Button
                      variant="outline"
                      intent="gray"
                      size="sm"
                      className="text-destructive"
                      isDisabled={deleteMutation.isPending}
                      onPress={() => {
                        setSuccess(null)
                        deleteMutation.mutate(selectedRole.id, {
                          onSuccess: () => {
                            setSelectedId(null)
                            setSuccess(t('access.roles.deleted'))
                          },
                        })
                      }}
                    >
                      {t('access.roles.delete')}
                    </Button>
                  </div>
                ) : null}
              </div>
              <div className="grid gap-3 p-4 lg:grid-cols-2">
                {groupPermissions(permissionsQuery.data ?? []).map(group => (
                  <div
                    key={group.module}
                    className="rounded-ui border border-border bg-surface-background p-3"
                  >
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-fg-muted">
                      {group.module}
                    </h3>
                    <div className="mt-3 space-y-2">
                      {group.permissions.map(permission => {
                        const enabled = selectedRole.permissions.some(
                          item => item.id === permission.id,
                        )
                        return (
                          <div
                            key={permission.id}
                            className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2"
                          >
                            <span className="text-xs font-medium text-fg-title">
                              {permission.description ?? permission.key}
                            </span>
                            <StatusBadge tone={enabled ? 'success' : 'neutral'}>
                              {enabled
                                ? t('access.permissions.granted')
                                : t('access.permissions.notGranted')}
                            </StatusBadge>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </div>
        ) : (
          <p className="p-8 text-center text-sm text-fg-muted">{t('access.roles.empty')}</p>
        )}
      </QueryState>
    </section>
  )
}

function RoleModal({
  mode,
  schoolId,
  permissions,
  role,
}: {
  mode: 'create' | 'edit'
  schoolId: string
  permissions: Array<{ id: string; module: string; key: string; description: string | null }>
  role?: Role
}) {
  const { t } = useI18n()
  const createMutation = useCreateRole(schoolId)
  const editMutation = useEditRole(schoolId)
  const [name, setName] = useState(role?.name ?? '')
  const [key, setKey] = useState('')
  const [description, setDescription] = useState(role?.description ?? '')
  const [permissionIds, setPermissionIds] = useState<string[]>(
    role?.permissions.map(item => item.id) ?? [],
  )
  const mutation = mode === 'create' ? createMutation : editMutation

  const submit = (close: () => void) => {
    const onSuccess = () => close()
    if (mode === 'create') {
      createMutation.mutate(
        {
          name: name.trim(),
          key: key.trim(),
          description: description.trim() || null,
          permissionIds,
        },
        { onSuccess },
      )
    } else if (role) {
      editMutation.mutate(
        {
          roleId: role.id,
          input: { name: name.trim(), description: description.trim() || null, permissionIds },
        },
        { onSuccess },
      )
    }
  }

  return (
    <Modal>
      <Button
        variant={mode === 'create' ? 'solid' : 'outline'}
        intent={mode === 'create' ? 'primary' : 'gray'}
        size="sm"
      >
        <span
          aria-hidden="true"
          className={`iconify ${mode === 'create' ? 'ph--plus' : 'ph--pencil-simple'}`}
        />
        {t(mode === 'create' ? 'access.roles.create' : 'access.roles.edit')}
      </Button>
      <ModalContent size="lg" isBlurred>
        {({ close }) => (
          <>
            <ModalHeader>
              <ModalTitle>
                {t(mode === 'create' ? 'access.roles.createTitle' : 'access.roles.editTitle')}
              </ModalTitle>
              <ModalDescription>{t('access.roles.modalDescription')}</ModalDescription>
            </ModalHeader>
            <ModalBody className="space-y-4">
              <div>
                <Label>{t('access.roles.name')}</Label>
                <Input
                  className="mt-1 w-full"
                  value={name}
                  onChange={event => setName(event.currentTarget.value)}
                />
              </div>
              {mode === 'create' ? (
                <div>
                  <Label>{t('access.roles.key')}</Label>
                  <Input
                    className="mt-1 w-full"
                    value={key}
                    onChange={event => setKey(event.currentTarget.value)}
                    placeholder="ex. pedagogical-lead"
                  />
                </div>
              ) : null}
              <div>
                <Label>{t('access.roles.roleDescription')}</Label>
                <Input
                  className="mt-1 w-full"
                  value={description}
                  onChange={event => setDescription(event.currentTarget.value)}
                />
              </div>
              <div>
                <Label>{t('access.roles.permissions')}</Label>
                <div className="mt-2 grid max-h-64 gap-2 overflow-auto rounded-ui border border-border p-3 sm:grid-cols-2">
                  {permissions.map(permission => (
                    <Checkbox
                      key={permission.id}
                      isSelected={permissionIds.includes(permission.id)}
                      onChange={selected =>
                        setPermissionIds(current =>
                          selected
                            ? [...new Set([...current, permission.id])]
                            : current.filter(id => id !== permission.id),
                        )
                      }
                      description={permission.key}
                    >
                      {permission.description ?? permission.key}
                    </Checkbox>
                  ))}
                </div>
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
                isDisabled={
                  mutation.isPending || !name.trim() || (mode === 'create' && !key.trim())
                }
                onPress={() => submit(close)}
              >
                {mutation.isPending ? t('access.saving') : t('access.save')}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}
