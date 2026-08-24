import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Input, Label } from '@schoolar/ui/jk/input'
import {
  Modal,
  ModalBody,
  ModalContent,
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
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import { academicKeys } from '~/entities/academic/query-keys'
import type {
  AcademicClass,
  AcademicLevel,
  AcademicResource,
  AcademicSection,
  ClassOption,
} from '~/entities/academic/types'
import {
  useDeleteAcademicResource,
  useSaveAcademicResource,
} from '~/features/academics/manage-academics/use-academic-mutations'
import { useI18n } from '~/i18n'
import { fetchAcademicResource, fetchSchoolYears } from '~/shared/api/academics'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'
import { useUrlFilter } from '~/shared/lib/use-url-filter'

type Row = AcademicSection | AcademicLevel | ClassOption | AcademicClass

const paths: Record<
  AcademicResource,
  | '/$school/academic/sections'
  | '/$school/academic/levels'
  | '/$school/academic/options'
  | '/$school/academic/classes'
> = {
  sections: '/$school/academic/sections',
  levels: '/$school/academic/levels',
  options: '/$school/academic/options',
  classes: '/$school/academic/classes',
}

export function AcademicStructurePage({
  initialResource = 'classes',
}: {
  initialResource?: AcademicResource | 'progression'
}) {
  const { t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId ?? 'none'
  const resource = initialResource === 'progression' ? 'classes' : initialResource
  const canManage = hasSchoolPermission(school, 'academics.manage')
  const [sectionId, setSectionId] = useUrlFilter('sectionId', 'all')
  const [schoolYearId, setSchoolYearId] = useUrlFilter('schoolYearId', 'all')
  const [search, setSearch] = useUrlFilter('q')
  const query = useQuery({
    queryKey:
      resource === 'levels'
        ? academicKeys.levels(schoolId, sectionId)
        : resource === 'classes'
          ? academicKeys.classes(schoolId, { sectionId, schoolYearId })
          : resource === 'sections'
            ? academicKeys.sections(schoolId)
            : academicKeys.options(schoolId),
    queryFn: () =>
      fetchAcademicResource<Row>(schoolId, resource, {
        ...(sectionId !== 'all' && (resource === 'levels' || resource === 'classes')
          ? { sectionId }
          : {}),
        ...(schoolYearId !== 'all' && resource === 'classes' ? { schoolYearId } : {}),
      }),
    enabled: Boolean(school.schoolId),
  })
  const sections = useQuery({
    queryKey: academicKeys.sections(schoolId),
    queryFn: () => fetchAcademicResource<AcademicSection>(schoolId, 'sections'),
    enabled: Boolean(school.schoolId),
  })
  const levels = useQuery({
    queryKey: academicKeys.levels(schoolId),
    queryFn: () => fetchAcademicResource<AcademicLevel>(schoolId, 'levels'),
    enabled: Boolean(school.schoolId),
  })
  const years = useQuery({
    queryKey: academicKeys.years(schoolId),
    queryFn: () => fetchSchoolYears(schoolId),
    enabled: Boolean(school.schoolId),
  })
  const options = useQuery({
    queryKey: academicKeys.options(schoolId),
    queryFn: () => fetchAcademicResource<ClassOption>(schoolId, 'options'),
    enabled: Boolean(school.schoolId),
  })
  const normalized = search.trim().toLocaleLowerCase()
  const rows = (query.data ?? []).filter(
    row => !normalized || row.name.toLocaleLowerCase().includes(normalized),
  )

  return (
    <section className="min-h-0 flex-1 overflow-auto bg-background">
      <header className="border-b border-border bg-surface-background px-4 py-5 lg:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              {t('academic.eyebrow')}
            </p>
            <h1 className="mt-1 text-xl font-semibold text-fg-title">
              {t(`academic.${resource}.title`)}
            </h1>
            <p className="mt-1 text-sm text-fg-muted">{t('academic.description')}</p>
          </div>
          {canManage ? (
            <ResourceModal
              resource={resource}
              schoolId={schoolId}
              references={{
                sections: sections.data ?? [],
                levels: levels.data ?? [],
                years: years.data ?? [],
                options: options.data ?? [],
              }}
            />
          ) : null}
        </div>
        <nav className="mt-5 flex flex-wrap gap-2" aria-label={t('academic.navigation')}>
          {(Object.keys(paths) as AcademicResource[]).map(item => (
            <Link
              key={item}
              to={paths[item]}
              params={{ school: school.schoolSlug }}
              className={`rounded-ui border px-3 py-1.5 text-sm font-medium ${item === resource ? 'border-primary bg-primary text-primary-fg' : 'border-border bg-background text-fg-muted hover:text-fg-title'}`}
            >
              {t(`academic.${item}.title`)}
            </Link>
          ))}
        </nav>
      </header>

      <div className="flex flex-wrap gap-2 border-b border-border px-4 py-3 lg:px-6">
        <Input
          aria-label={t('academic.search')}
          className="min-w-56 flex-1"
          value={search}
          onChange={event => setSearch(event.currentTarget.value)}
          placeholder={t('academic.search')}
        />
        {(resource === 'levels' || resource === 'classes') && (
          <FilterSelect
            label={t('academic.section')}
            value={sectionId}
            onChange={setSectionId}
            items={(sections.data ?? []).map(item => ({ id: item.id, name: item.name }))}
            allLabel={t('academic.allSections')}
          />
        )}
        {resource === 'classes' && (
          <FilterSelect
            label={t('academic.schoolYear')}
            value={schoolYearId}
            onChange={setSchoolYearId}
            items={(years.data ?? []).map(item => ({ id: item.id, name: item.name }))}
            allLabel={t('academic.allYears')}
          />
        )}
      </div>

      {query.isPending ? (
        <StateMessage value={t('academic.loading')} />
      ) : query.error ? (
        <StateMessage value={t('academic.error')} />
      ) : rows.length === 0 ? (
        <StateMessage value={t('academic.empty')} />
      ) : (
        <Table aria-label={t(`academic.${resource}.title`)}>
          <TableColumns>
            <TableColumn id="name" isRowHeader>
              {t('academic.name')}
            </TableColumn>
            <TableColumn id="detail">{t('academic.details')}</TableColumn>
            <TableColumn id="status">{t('academic.status')}</TableColumn>
            <TableColumn id="actions">{t('academic.actions')}</TableColumn>
          </TableColumns>
          <TableRows items={rows}>
            {row => (
              <AcademicRow
                key={row.id}
                row={row}
                resource={resource}
                schoolId={schoolId}
                canManage={canManage}
                references={{
                  sections: sections.data ?? [],
                  levels: levels.data ?? [],
                  years: years.data ?? [],
                  options: options.data ?? [],
                }}
              />
            )}
          </TableRows>
        </Table>
      )}
    </section>
  )
}

function AcademicRow({
  row,
  resource,
  schoolId,
  canManage,
  references,
}: {
  row: Row
  resource: AcademicResource
  schoolId: string
  canManage: boolean
  references: References
}) {
  const { t } = useI18n()
  const remove = useDeleteAcademicResource(schoolId, resource)
  const detail =
    resource === 'levels'
      ? references.sections.find(item => item.id === (row as AcademicLevel).sectionId)?.name
      : resource === 'classes'
        ? [
            references.levels.find(item => item.id === (row as AcademicClass).levelId)?.name,
            (row as AcademicClass).room,
          ]
            .filter(Boolean)
            .join(' · ')
        : 'code' in row
          ? row.code
          : ''
  const status = 'status' in row ? row.status : 'active'
  return (
    <TableRow id={row.id}>
      <TableCell>
        <span className="font-medium text-fg-title">{row.name}</span>
      </TableCell>
      <TableCell className="text-sm text-fg-muted">{detail || t('academic.noDetail')}</TableCell>
      <TableCell>
        <StatusBadge tone={status === 'active' ? 'success' : 'neutral'}>
          {t(`academic.status.${status}`)}
        </StatusBadge>
      </TableCell>
      <TableCell>
        {canManage ? (
          <div className="flex gap-2">
            <ResourceModal
              resource={resource}
              schoolId={schoolId}
              row={row}
              references={references}
            />
            <Button
              size="sm"
              variant="outline"
              intent="gray"
              isDisabled={remove.isPending}
              onPress={() => remove.mutate(row.id)}
            >
              {t('academic.delete')}
            </Button>
          </div>
        ) : null}
      </TableCell>
    </TableRow>
  )
}

interface References {
  sections: AcademicSection[]
  levels: AcademicLevel[]
  years: Awaited<ReturnType<typeof fetchSchoolYears>>
  options: ClassOption[]
}

function ResourceModal({
  resource,
  schoolId,
  row,
  references,
}: {
  resource: AcademicResource
  schoolId: string
  row?: Row
  references: References
}) {
  const { t } = useI18n()
  const mutation = useSaveAcademicResource(schoolId, resource)
  const [name, setName] = useState(row?.name ?? '')
  const [code, setCode] = useState(
    'code' in (row ?? {}) ? String((row as AcademicSection | ClassOption).code) : '',
  )
  const [sectionId, setSectionId] = useState(
    'sectionId' in (row ?? {}) ? String((row as AcademicLevel | AcademicClass).sectionId) : '',
  )
  const [levelId, setLevelId] = useState(
    'levelId' in (row ?? {}) ? String((row as AcademicClass).levelId) : '',
  )
  const [schoolYearId, setSchoolYearId] = useState(
    'schoolYearId' in (row ?? {}) ? String((row as AcademicClass).schoolYearId) : '',
  )
  const [optionId, setOptionId] = useState(
    'classOptionId' in (row ?? {}) ? String((row as AcademicClass).classOptionId ?? '') : '',
  )
  const [room, setRoom] = useState(
    'room' in (row ?? {}) ? String((row as AcademicClass).room ?? '') : '',
  )
  const [order, setOrder] = useState(
    'displayOrder' in (row ?? {}) ? String((row as AcademicLevel).displayOrder) : '1',
  )
  const title = row ? t('academic.edit') : t('academic.create')
  const referencesMissing =
    !row &&
    ((resource === 'levels' && !sectionId) ||
      (resource === 'classes' && (!sectionId || !schoolYearId || !levelId)))
  return (
    <Modal>
      <Button variant={row ? 'outline' : 'solid'} intent={row ? 'gray' : 'primary'} size="sm">
        {title}
      </Button>
      <ModalContent size="md" isBlurred>
        {({ close }) => (
          <>
            <ModalHeader>
              <ModalTitle>{title}</ModalTitle>
            </ModalHeader>
            <ModalBody className="space-y-3">
              <Field label={t('academic.name')} value={name} onChange={setName} />
              {(resource === 'sections' || resource === 'options') && !row ? (
                <Field label={t('academic.code')} value={code} onChange={setCode} />
              ) : null}
              {(resource === 'levels' || resource === 'classes') && !row ? (
                <FilterSelect
                  label={t('academic.section')}
                  value={sectionId}
                  onChange={setSectionId}
                  items={references.sections}
                  allLabel={t('academic.choose')}
                  includeAll={false}
                />
              ) : null}
              {resource === 'levels' ? (
                <Field
                  label={t('academic.order')}
                  value={order}
                  onChange={setOrder}
                  type="number"
                />
              ) : null}
              {resource === 'classes' && !row ? (
                <>
                  <FilterSelect
                    label={t('academic.schoolYear')}
                    value={schoolYearId}
                    onChange={setSchoolYearId}
                    items={references.years}
                    allLabel={t('academic.choose')}
                    includeAll={false}
                  />
                  <FilterSelect
                    label={t('academic.level')}
                    value={levelId}
                    onChange={setLevelId}
                    items={references.levels.filter(
                      item => !sectionId || item.sectionId === sectionId,
                    )}
                    allLabel={t('academic.choose')}
                    includeAll={false}
                  />
                </>
              ) : null}
              {resource === 'classes' ? (
                <>
                  <FilterSelect
                    label={t('academic.option')}
                    value={optionId}
                    onChange={setOptionId}
                    items={references.options}
                    allLabel={t('academic.noOption')}
                  />
                  <Field label={t('academic.room')} value={room} onChange={setRoom} />
                </>
              ) : null}
              {mutation.error ? (
                <p className="text-sm text-destructive">{mutation.error.message}</p>
              ) : null}
            </ModalBody>
            <ModalFooter>
              <Button variant="ghost" intent="gray" size="sm" onPress={close}>
                {t('academic.cancel')}
              </Button>
              <Button
                variant="solid"
                intent="primary"
                size="sm"
                isDisabled={mutation.isPending || !name.trim() || referencesMissing}
                onPress={() => {
                  const body: Record<string, unknown> = { name: name.trim() }
                  if (!row && (resource === 'sections' || resource === 'options'))
                    body.code = code.trim()
                  if (resource === 'levels') Object.assign(body, { displayOrder: Number(order) })
                  if (!row && resource === 'levels')
                    Object.assign(body, { sectionId, usesOptions: false })
                  if (!row && resource === 'classes')
                    Object.assign(body, { sectionId, schoolYearId, levelId })
                  if (resource === 'classes')
                    Object.assign(body, {
                      classOptionId: optionId && optionId !== 'all' ? optionId : null,
                      room: room || null,
                    })
                  mutation.mutate({ id: row?.id ?? null, body }, { onSuccess: close })
                }}
              >
                {t('academic.save')}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}

function Field({
  label,
  value,
  onChange,
  type,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Input
        className="mt-1 w-full"
        type={type}
        value={value}
        onChange={event => onChange(event.currentTarget.value)}
      />
    </div>
  )
}

function FilterSelect({
  label,
  value,
  onChange,
  items,
  allLabel,
  includeAll = true,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  items: Array<{ id: string; name: string }>
  allLabel: string
  includeAll?: boolean
}) {
  const emptyKey = includeAll ? 'all' : 'unselected'
  return (
    <Select
      aria-label={label}
      selectedKey={value || emptyKey}
      onSelectionChange={key => onChange(String(key) === 'unselected' ? '' : String(key))}
    >
      <SelectTrigger className="min-w-44" />
      <SelectContent>
        <SelectItem id={emptyKey}>{allLabel}</SelectItem>
        {items.map(item => (
          <SelectItem key={item.id} id={item.id}>
            {item.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function StateMessage({ value }: { value: string }) {
  return <p className="p-10 text-center text-sm text-fg-muted">{value}</p>
}
