import { useQuery } from '@tanstack/react-query'

import { groupPermissions } from '~/entities/permission/mappers'
import { permissionKeys } from '~/entities/permission/query-keys'
import { useI18n } from '~/i18n'
import { fetchPermissions } from '~/shared/api/rbac'
import { useActiveSchool } from '~/shared/config/active-school'
import { AccessPageHeader, QueryState } from '../access-shared'

export function SettingsPermissionsPage() {
  const { t } = useI18n()
  const { schoolId } = useActiveSchool()
  const permissionsQuery = useQuery({
    queryKey: permissionKeys.catalog(schoolId ?? 'none'),
    queryFn: () => fetchPermissions(schoolId!),
    enabled: Boolean(schoolId),
  })
  const groups = groupPermissions(permissionsQuery.data ?? [])

  return (
    <section className="min-h-0 flex-1 overflow-auto bg-background">
      <AccessPageHeader
        title={t('access.permissions.title')}
        description={t('access.permissions.description')}
      />
      <QueryState
        isPending={!schoolId || permissionsQuery.isPending}
        error={permissionsQuery.error}
        onRetry={() => void permissionsQuery.refetch()}
      >
        {groups.length ? (
          <div className="grid gap-4 p-4 lg:grid-cols-2 lg:p-6">
            {groups.map(group => (
              <article
                key={group.module}
                className="rounded-ui border border-border bg-surface-background p-4"
              >
                <h2 className="text-sm font-semibold capitalize text-fg-title">{group.module}</h2>
                <div className="mt-3 divide-y divide-border">
                  {group.permissions.map(permission => (
                    <div key={permission.id} className="py-3 first:pt-0 last:pb-0">
                      <code className="text-xs font-semibold text-primary">{permission.key}</code>
                      <p className="mt-1 text-xs text-fg-muted">
                        {permission.description ?? t('access.permissions.noDescription')}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="p-8 text-center text-sm text-fg-muted">{t('access.permissions.empty')}</p>
        )}
      </QueryState>
    </section>
  )
}
