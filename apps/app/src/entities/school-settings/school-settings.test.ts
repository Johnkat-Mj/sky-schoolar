import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  mapReceiptSettings,
  mapSchoolBranding,
  mapSchoolIdentity,
  toReceiptSettingsPayload,
  toSchoolBrandingPayload,
  toSchoolIdentityPayload,
} from './mappers.ts'
import { schoolSettingsKeys } from './query-keys.ts'

void test('school settings query keys isolate every school', () => {
  assert.notDeepEqual(
    schoolSettingsKeys.identity('school-a'),
    schoolSettingsKeys.identity('school-b'),
  )
  assert.deepEqual(schoolSettingsKeys.branding('school-a'), [
    'school-settings',
    'school',
    'school-a',
    'branding',
  ])
})

void test('identity mapper keeps inputs controlled and payload clears empty nullable fields', () => {
  const identity = mapSchoolIdentity({
    id: 'school-1',
    name: 'School',
    legalName: null,
    slug: 'school',
    code: null,
    registrationNumber: null,
    email: null,
    phone: null,
    secondaryPhone: null,
    address: null,
    city: null,
    province: null,
    country: 'cd',
    website: null,
    baseCurrency: 'USD',
    timezone: 'Africa/Lubumbashi',
    defaultLocale: 'fr',
    status: 'active',
  })
  assert.equal(identity.legalName, '')
  assert.equal(toSchoolIdentityPayload(identity).legalName, null)
  assert.equal(toSchoolIdentityPayload(identity).country, 'CD')
})

void test('branding mapper and payload preserve local preview values', () => {
  const branding = mapSchoolBranding({
    id: 'branding-1',
    paletteId: 'trust',
    primaryColor: '#112233',
    accentColor: '#445566',
    radius: 'soft',
    fontFamily: 'Manrope',
    portalWelcome: null,
    domain: null,
    domainStatus: 'pending',
    logoUrl: null,
  })
  assert.equal(branding.portalWelcome, '')
  assert.equal(toSchoolBrandingPayload(branding).domain, null)
  assert.equal(toSchoolBrandingPayload(branding).paletteId, 'trust')
})

void test('receipt payload excludes the server-owned next number', () => {
  const receipt = mapReceiptSettings({
    id: 'receipt-1',
    format: 'compact',
    style: 'modern',
    prefix: 'REC',
    numberPattern: '{SEQ}',
    nextNumber: 42,
    header: null,
    footer: null,
    showLogo: true,
    showQr: true,
    qrPosition: 'right',
    showCashier: true,
    showBalance: true,
    duplicateCopies: 1,
    paperWidth: '80mm',
  })
  const payload = toReceiptSettingsPayload(receipt)
  assert.equal('nextNumber' in payload, false)
  assert.equal(payload.header, null)
})
