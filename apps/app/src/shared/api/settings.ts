import { mapCurrency, type ApiCurrency } from '~/entities/currency/mappers'
import type { CreateCurrencyInput, UpdateCurrencyInput } from '~/entities/currency/types'
import {
  mapFinanceSettings,
  mapFinancialAccount,
  mapReceiptSettings,
  mapSchoolBranding,
  mapSchoolIdentity,
  type ApiFinanceSettings,
  type ApiFinancialAccount,
  type ApiReceiptSettings,
  type ApiSchoolBranding,
  type ApiSchoolIdentity,
} from '~/entities/school-settings/mappers'
import type {
  UpdateFinanceSettingsInput,
  UpdateReceiptSettingsInput,
  UpdateSchoolBrandingInput,
  UpdateSchoolIdentityInput,
} from '~/entities/school-settings/types'
import { normalizeApiError } from './api-error'
import { tuyau } from './client'

const headers = (schoolId: string) => ({ 'x-school-id': schoolId })

async function request<T>(callback: () => Promise<unknown>): Promise<T> {
  try {
    return (await callback()) as T
  } catch (error) {
    throw await normalizeApiError(error)
  }
}

export async function fetchSchoolIdentity(schoolId: string) {
  const value = await request<ApiSchoolIdentity>(() =>
    tuyau.request('school_identity.show', { headers: headers(schoolId) }),
  )
  return mapSchoolIdentity(value)
}

export async function updateSchoolIdentity(schoolId: string, body: UpdateSchoolIdentityInput) {
  const value = await request<ApiSchoolIdentity>(() =>
    tuyau.request('school_identity.update', { body, headers: headers(schoolId) }),
  )
  return mapSchoolIdentity(value)
}

export async function fetchSchoolBranding(schoolId: string) {
  const value = await request<ApiSchoolBranding>(() =>
    tuyau.request('school_branding.show', { headers: headers(schoolId) }),
  )
  return mapSchoolBranding(value)
}

export async function updateSchoolBranding(schoolId: string, body: UpdateSchoolBrandingInput) {
  const value = await request<ApiSchoolBranding>(() =>
    tuyau.request('school_branding.update', { body, headers: headers(schoolId) }),
  )
  return mapSchoolBranding(value)
}

export async function fetchReceiptSettings(schoolId: string) {
  const value = await request<ApiReceiptSettings>(() =>
    tuyau.request('school_receipts.show', { headers: headers(schoolId) }),
  )
  return mapReceiptSettings(value)
}

export async function updateReceiptSettings(schoolId: string, body: UpdateReceiptSettingsInput) {
  const value = await request<ApiReceiptSettings>(() =>
    tuyau.request('school_receipts.update', { body, headers: headers(schoolId) }),
  )
  return mapReceiptSettings(value)
}

export async function fetchFinanceSettings(schoolId: string) {
  const value = await request<ApiFinanceSettings>(() =>
    tuyau.request('school_finance.show', { headers: headers(schoolId) }),
  )
  return mapFinanceSettings(value)
}

export async function updateFinanceSettings(schoolId: string, body: UpdateFinanceSettingsInput) {
  const value = await request<ApiFinanceSettings>(() =>
    tuyau.request('school_finance.update', { body, headers: headers(schoolId) }),
  )
  return mapFinanceSettings(value)
}

export async function fetchFinancialAccounts(schoolId: string) {
  const values = await request<ApiFinancialAccount[]>(() =>
    tuyau.request('financial_accounts.index', { headers: headers(schoolId) }),
  )
  return values.map(mapFinancialAccount)
}

export async function updateFinancialAccount(
  schoolId: string,
  accountId: string,
  body: { enabled?: boolean; isDefault?: boolean },
) {
  const value = await request<ApiFinancialAccount>(() =>
    tuyau.request('financial_accounts.update', {
      params: { accountId },
      body,
      headers: headers(schoolId),
    }),
  )
  return mapFinancialAccount(value)
}

export async function fetchCurrencies(schoolId: string) {
  const values = await request<ApiCurrency[]>(() =>
    tuyau.request('currencies.index', { headers: headers(schoolId) }),
  )
  return values.map(mapCurrency)
}

export async function createCurrency(schoolId: string, body: CreateCurrencyInput) {
  const value = await request<ApiCurrency>(() =>
    tuyau.request('currencies.store', { body, headers: headers(schoolId) }),
  )
  return mapCurrency(value)
}

export async function updateCurrency(
  schoolId: string,
  currencyId: string,
  body: UpdateCurrencyInput,
) {
  const value = await request<ApiCurrency>(() =>
    tuyau.request('currencies.update', {
      params: { currencyId },
      body,
      headers: headers(schoolId),
    }),
  )
  return mapCurrency(value)
}

export async function deleteCurrency(schoolId: string, currencyId: string) {
  await request(() =>
    tuyau.request('currencies.destroy', {
      params: { currencyId },
      headers: headers(schoolId),
    }),
  )
}
