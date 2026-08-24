import { useMutation, useQueryClient } from '@tanstack/react-query'

import { currencyKeys } from '~/entities/currency/query-keys'
import type { CreateCurrencyInput, UpdateCurrencyInput } from '~/entities/currency/types'
import { createCurrency, deleteCurrency, updateCurrency } from '~/shared/api/settings'

export function useCreateCurrency(schoolId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateCurrencyInput) => createCurrency(schoolId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: currencyKeys.bySchool(schoolId) }),
  })
}

export function useUpdateCurrency(schoolId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ currencyId, input }: { currencyId: string; input: UpdateCurrencyInput }) =>
      updateCurrency(schoolId, currencyId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: currencyKeys.bySchool(schoolId) }),
  })
}

export function useDeleteCurrency(schoolId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (currencyId: string) => deleteCurrency(schoolId, currencyId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: currencyKeys.bySchool(schoolId) }),
  })
}
