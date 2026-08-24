import {
  mapAcademicClass,
  mapAcademicLevel,
  mapAcademicSection,
  mapClassOption,
  mapSchoolYear,
  type ApiAcademicClass,
  type ApiAcademicLevel,
  type ApiAcademicSection,
  type ApiClassOption,
  type ApiSchoolYear,
} from '~/entities/academic/mappers'
import type { AcademicResource } from '~/entities/academic/types'
import { normalizeApiError } from './api-error'
import { tuyau } from './client'

const headers = (schoolId: string) => ({ 'x-school-id': schoolId })

async function request<T>(route: string, options: Record<string, unknown>): Promise<T> {
  try {
    return (await tuyau.request(route as never, options as never)) as T
  } catch (error) {
    throw await normalizeApiError(error)
  }
}

export async function fetchSchoolYears(schoolId: string) {
  const rows = await request<ApiSchoolYear[]>('school_years.index', {
    headers: headers(schoolId),
  })
  return rows.map(mapSchoolYear)
}

export async function saveSchoolYear(
  schoolId: string,
  id: string | null,
  body: Record<string, unknown>,
) {
  const row = await request<ApiSchoolYear>(id ? 'school_years.update' : 'school_years.store', {
    headers: headers(schoolId),
    params: id ? { yearId: id } : undefined,
    body,
  })
  return mapSchoolYear(row)
}

export async function activateSchoolYear(schoolId: string, id: string) {
  return request<ApiSchoolYear>('school_years.activate', {
    headers: headers(schoolId),
    params: { yearId: id },
  }).then(mapSchoolYear)
}

const routes = {
  sections: {
    index: 'sections.index',
    store: 'sections.store',
    update: 'sections.update',
    destroy: 'sections.destroy',
    param: 'sectionId',
  },
  levels: {
    index: 'levels.index',
    store: 'levels.store',
    update: 'levels.update',
    destroy: 'levels.destroy',
    param: 'levelId',
  },
  options: {
    index: 'class_options.index',
    store: 'class_options.store',
    update: 'class_options.update',
    destroy: 'class_options.destroy',
    param: 'optionId',
  },
  classes: {
    index: 'academic_classes.index',
    store: 'academic_classes.store',
    update: 'academic_classes.update',
    destroy: 'academic_classes.destroy',
    param: 'classId',
  },
} as const

export async function fetchAcademicResource<T>(
  schoolId: string,
  resource: AcademicResource,
  query?: Record<string, string>,
) {
  const rows = await request<T[]>(routes[resource].index, { headers: headers(schoolId), query })
  if (resource === 'sections')
    return rows.map(row => mapAcademicSection(row as ApiAcademicSection)) as T[]
  if (resource === 'levels')
    return rows.map(row => mapAcademicLevel(row as ApiAcademicLevel)) as T[]
  if (resource === 'options') return rows.map(row => mapClassOption(row as ApiClassOption)) as T[]
  return rows.map(row => mapAcademicClass(row as ApiAcademicClass)) as T[]
}

export async function saveAcademicResource<T>(
  schoolId: string,
  resource: AcademicResource,
  id: string | null,
  body: Record<string, unknown>,
) {
  const config = routes[resource]
  return request<T>(id ? config.update : config.store, {
    headers: headers(schoolId),
    params: id ? { [config.param]: id } : undefined,
    body,
  })
}

export async function deleteAcademicResource(
  schoolId: string,
  resource: AcademicResource,
  id: string,
) {
  const config = routes[resource]
  return request(config.destroy, { headers: headers(schoolId), params: { [config.param]: id } })
}
