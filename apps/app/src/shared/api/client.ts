/// <reference types="vite/client" />

import { createTuyau } from '../../../../../node_modules/.pnpm/@tuyau+core@1.2.2_@adonisjs+assembler@8.4.0_typescript@5.9.3__@adonisjs+core@7.3.4_@ado_2bb06677e4a294a98c834985d5957d0d/node_modules/@tuyau/core/build/client/index.js'
import { createTuyauReactQueryClient } from '@tuyau/react-query'

import { registry } from '@schoolar/api/registry'

export const tuyau = createTuyau({
  baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:3333',
  registry,
  headers: { Accept: 'application/json' },
  credentials: 'include',
  redirect: 'manual',
})

export const query = createTuyauReactQueryClient({ client: tuyau })
