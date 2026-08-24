import { useState, type FormEvent, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Button } from '@schoolar/ui/jk/button'
import { Input } from '@schoolar/ui/jk/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@schoolar/ui/jk/select'
import { defaultBrandingPaletteId, getBrandingPalette } from '@schoolar/shared'
import { onboardingKeys } from '~/entities/onboarding/query-keys'
import type { OnboardingState, OnboardingStep } from '~/entities/onboarding/types'
import { PaletteGrid } from '~/entities/school-settings/palette-grid'
import { useConfigureAcademicStructure } from '~/features/onboarding/configure-academic-structure/use-configure-academic-structure'
import { useConfigureBranding } from '~/features/onboarding/configure-branding/use-configure-branding'
import { useConfigureOperations } from '~/features/onboarding/configure-operations/use-configure-operations'
import { useConfigureSchoolYear } from '~/features/onboarding/configure-school-year/use-configure-school-year'
import { useCreateSchool } from '~/features/onboarding/create-school/use-create-school'
import { useInviteTeam } from '~/features/onboarding/invite-team/use-invite-team'
import { useCompleteOnboarding } from '~/features/onboarding/complete-onboarding/use-complete-onboarding'
import { useUpdateSchoolProfile } from '~/features/onboarding/update-school-profile/use-update-school-profile'
import { useI18n } from '~/i18n'
import { ApiError } from '~/shared/api/api-error'
import { fetchOnboarding } from '~/shared/api/onboarding'
import { useActiveSchool } from '~/shared/config/active-school'
import { OnboardingShell } from '~/widgets/onboarding/onboarding-shell'

export type OnboardingView = 'home' | 'school-info' | 'branding' | 'configuration' | 'summary'

const routeForStep: Record<
  OnboardingStep,
  | '/$school/onboarding/steps/school-info'
  | '/$school/onboarding/steps/logo-upload'
  | '/$school/onboarding/steps/configuration'
  | '/$school/onboarding/steps/summary'
> = {
  'school-profile': '/$school/onboarding/steps/school-info',
  'branding': '/$school/onboarding/steps/logo-upload',
  'school-year': '/$school/onboarding/steps/configuration',
  'academic-structure': '/$school/onboarding/steps/configuration',
  'operations': '/$school/onboarding/steps/configuration',
  'team': '/$school/onboarding/steps/configuration',
  'summary': '/$school/onboarding/steps/summary',
}

export function OnboardingPage({ view }: { view: OnboardingView }) {
  const schoolId = useActiveSchool().schoolId
  const query = useQuery({
    queryKey: onboardingKeys.detail(schoolId ?? 'none'),
    queryFn: () => fetchOnboarding(schoolId!),
    enabled: Boolean(schoolId),
  })
  if (query.isPending)
    return <PageState icon="ph--spinner-gap animate-spin" text="onboarding.loading" />
  if (query.error)
    return (
      <PageState
        icon="ph--warning-circle"
        text="onboarding.error.generic"
        onRetry={() => void query.refetch()}
      />
    )
  if (!query.data) return null
  return <OnboardingViewContent state={query.data} view={view} />
}

function OnboardingViewContent({ state, view }: { state: OnboardingState; view: OnboardingView }) {
  const { t } = useI18n()
  const titleKey = view === 'home' ? 'onboarding.title' : `onboarding.${view}.title`
  const descriptionKey =
    view === 'home' ? 'onboarding.description' : `onboarding.${view}.description`
  return (
    <OnboardingShell
      state={state}
      title={t(titleKey as never)}
      description={t(descriptionKey as never)}
    >
      {view === 'home' ? <Home state={state} /> : null}
      {view === 'school-info' ? <SchoolProfileForm state={state} /> : null}
      {view === 'branding' ? <BrandingForm state={state} /> : null}
      {view === 'configuration' ? <ConfigurationForm state={state} /> : null}
      {view === 'summary' ? <Summary state={state} /> : null}
    </OnboardingShell>
  )
}

function Home({ state }: { state: OnboardingState }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const school = useActiveSchool().schoolSlug
  if (state.status === 'completed')
    return (
      <div className="space-y-5">
        <div className="rounded-ui bg-primary/8 p-5">
          <h2 className="font-semibold text-fg-title">{t('onboarding.complete.done')}</h2>
        </div>
        <Link to="/onboarding">
          <Button variant="solid" intent="primary">
            {t('onboarding.create.action')}
          </Button>
        </Link>
      </div>
    )
  return (
    <div className="space-y-5">
      <div className="rounded-ui bg-primary/8 p-5">
        <h2 className="font-semibold text-fg-title">{t('onboarding.resume.title')}</h2>
        <p className="mt-1 text-sm text-fg-muted">{t('onboarding.resume.description')}</p>
      </div>
      <Button
        variant="solid"
        intent="primary"
        onPress={() => navigate({ to: routeForStep[state.currentStep], params: { school } })}
      >
        {t('onboarding.resume.action')}
      </Button>
    </div>
  )
}

export function CreateSchoolCard() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const mutation = useCreateSchool()
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const submit = (event: FormEvent) => {
    event.preventDefault()
    mutation.mutate(
      {
        name,
        slug,
        country: 'CD',
        baseCurrency: 'USD',
        timezone: 'Africa/Lubumbashi',
        defaultLocale: 'fr',
      },
      {
        onSuccess: result => {
          void navigate({
            to: '/$school/onboarding/steps/school-info',
            params: { school: result.school.slug },
          })
        },
      },
    )
  }
  return (
    <main className="w-full max-w-xl">
      <form
        onSubmit={submit}
        className="space-y-4 rounded-ui border border-border bg-surface p-6 shadow-sm"
      >
        <h2 className="text-xl font-semibold text-fg-title">{t('onboarding.create.title')}</h2>
        <p className="text-sm text-fg-muted">{t('onboarding.create.description')}</p>
        <Field label={t('onboarding.field.schoolName')}>
          <Input
            required
            value={name}
            onChange={event => {
              const value = event.currentTarget.value
              setName(value)
              if (!slug)
                setSlug(
                  value
                    .toLowerCase()
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-|-$/g, ''),
                )
            }}
          />
        </Field>
        <Field label={t('onboarding.field.slug')}>
          <Input required value={slug} onChange={event => setSlug(event.currentTarget.value)} />
        </Field>
        <MutationNotice error={mutation.error} />
        <Button type="submit" variant="solid" intent="primary" isPending={mutation.isPending}>
          {t('onboarding.create.action')}
        </Button>
      </form>
    </main>
  )
}

function SchoolProfileForm({ state }: { state: OnboardingState }) {
  const navigate = useNavigate()
  const mutation = useUpdateSchoolProfile(state.schoolId)
  const { slug, ...initialForm } = state.schoolProfile
  const [form, setForm] = useState(initialForm)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    mutation.mutate(
      { ...form, version: state.version },
      {
        onSuccess: () =>
          navigate({ to: '/$school/onboarding/steps/logo-upload', params: { school: slug } }),
      },
    )
  }
  return (
    <StepForm onSubmit={submit} pending={mutation.isPending} error={mutation.error}>
      <div className="space-y-4">
        <OnboardingSection
          title="onboarding.schoolInfo.identity.title"
          description="onboarding.schoolInfo.identity.description"
          icon="ph--buildings"
        >
          <Grid>
            <TextField
              label="onboarding.field.schoolName"
              required
              value={form.name}
              onChange={name => setForm({ ...form, name })}
            />
            <TextField
              label="onboarding.field.legalName"
              value={form.legalName ?? ''}
              onChange={legalName => setForm({ ...form, legalName })}
            />
            <TextField
              label="onboarding.field.country"
              required
              value={form.country}
              onChange={country => setForm({ ...form, country: country.toUpperCase().slice(0, 2) })}
            />
          </Grid>
        </OnboardingSection>

        <OnboardingSection
          title="onboarding.schoolInfo.contact.title"
          description="onboarding.schoolInfo.contact.description"
          icon="ph--address-book"
        >
          <Grid>
            <TextField
              label="onboarding.field.email"
              type="email"
              value={form.email ?? ''}
              onChange={email => setForm({ ...form, email })}
            />
            <TextField
              label="onboarding.field.phone"
              value={form.phone ?? ''}
              onChange={phone => setForm({ ...form, phone })}
            />
            <TextField
              label="onboarding.field.city"
              value={form.city ?? ''}
              onChange={city => setForm({ ...form, city })}
            />
            <TextField
              label="onboarding.field.province"
              value={form.province ?? ''}
              onChange={province => setForm({ ...form, province })}
            />
            <TextField
              label="onboarding.field.address"
              value={form.address ?? ''}
              onChange={address => setForm({ ...form, address })}
            />
          </Grid>
        </OnboardingSection>
      </div>
    </StepForm>
  )
}

function BrandingForm({ state }: { state: OnboardingState }) {
  const navigate = useNavigate()
  const mutation = useConfigureBranding(state.schoolId)
  const [form, setForm] = useState({
    logoUrl: state.branding.logoUrl,
    paletteId: state.branding.paletteId ?? defaultBrandingPaletteId,
    radius: state.branding.radius,
  })
  const preview = getBrandingPalette(form.paletteId)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    mutation.mutate(
      { ...form, version: state.version },
      {
        onSuccess: () =>
          navigate({
            to: '/$school/onboarding/steps/configuration',
            params: { school: state.schoolProfile.slug },
          }),
      },
    )
  }
  return (
    <StepForm onSubmit={submit} pending={mutation.isPending} error={mutation.error}>
      <div className="space-y-4">
        <OnboardingSection
          title="onboarding.branding.logo.title"
          description="onboarding.branding.logo.description"
          icon="ph--image"
        >
          <div className="flex flex-wrap items-center gap-4">
            {form.logoUrl ? (
              <img
                src={form.logoUrl}
                alt=""
                className="size-14 shrink-0 rounded-2xl border border-border object-cover"
              />
            ) : (
              <div
                className="flex size-14 shrink-0 items-center justify-center rounded-2xl text-white"
                style={{ backgroundColor: preview.primaryColor }}
              >
                <span aria-hidden="true" className="iconify ph--image text-lg" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <TextField
                label="onboarding.field.logoUrl"
                type="url"
                value={form.logoUrl ?? ''}
                onChange={logoUrl => setForm({ ...form, logoUrl: logoUrl || null })}
              />
            </div>
          </div>
        </OnboardingSection>

        <OnboardingSection
          title="onboarding.branding.palette.title"
          description="onboarding.branding.palette.description"
          icon="ph--paint-brush"
        >
          <PaletteGrid
            value={form.paletteId}
            onChange={paletteId => setForm({ ...form, paletteId })}
          />
        </OnboardingSection>

        <OnboardingSection
          title="onboarding.branding.style.title"
          description="onboarding.branding.style.description"
          icon="ph--sliders-horizontal"
        >
          <Field label="onboarding.field.radius">
            <Select
              value={form.radius}
              onChange={radius => setForm({ ...form, radius: radius as typeof form.radius })}
            >
              <SelectTrigger className="w-full" />
              <SelectContent>
                <SelectItem id="none">None</SelectItem>
                <SelectItem id="compact">Compact</SelectItem>
                <SelectItem id="soft">Soft</SelectItem>
                <SelectItem id="rounded">Rounded</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <BrandingPreview
            name={state.schoolProfile.name}
            primaryColor={preview.primaryColor}
            accentColor={preview.accentColor}
          />
        </OnboardingSection>
      </div>
    </StepForm>
  )
}

function BrandingPreview({
  name,
  primaryColor,
  accentColor,
}: {
  name: string
  primaryColor: string
  accentColor: string
}) {
  const { t } = useI18n()
  return (
    <div className="mt-4 overflow-hidden rounded-ui border border-border">
      <div className="flex items-center gap-2 px-4 py-3" style={{ backgroundColor: primaryColor }}>
        <span className="flex size-7 items-center justify-center rounded-lg bg-white/20 text-xs font-bold text-white">
          {name.slice(0, 2).toUpperCase()}
        </span>
        <span className="text-sm font-semibold text-white">{name}</span>
      </div>
      <div className="flex items-center justify-between bg-surface-background px-4 py-3">
        <span className="text-xs text-fg-muted">{t('onboarding.branding.preview')}</span>
        <span
          className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-white"
          style={{ backgroundColor: accentColor }}
        >
          {t('onboarding.branding.preview.badge')}
        </span>
      </div>
    </div>
  )
}

function ConfigurationForm({ state }: { state: OnboardingState }) {
  if (!state.completedSteps.includes('school-year')) return <SchoolYearForm state={state} />
  if (!state.completedSteps.includes('academic-structure')) return <StructureForm state={state} />
  if (!state.completedSteps.includes('operations')) return <OperationsForm state={state} />
  return <TeamForm state={state} />
}

function SchoolYearForm({ state }: { state: OnboardingState }) {
  const mutation = useConfigureSchoolYear(state.schoolId)
  const [form, setForm] = useState({ name: '', startDate: '', endDate: '' })
  return (
    <StepForm
      onSubmit={event => {
        event.preventDefault()
        mutation.mutate({ ...form, version: state.version })
      }}
      pending={mutation.isPending}
      error={mutation.error}
    >
      <OnboardingSection
        title="onboarding.schoolYear.section.title"
        description="onboarding.schoolYear.section.description"
        icon="ph--calendar-blank"
      >
        <Grid>
          <TextField
            label="onboarding.field.yearName"
            required
            value={form.name}
            onChange={name => setForm({ ...form, name })}
          />
          <TextField
            label="onboarding.field.startDate"
            type="date"
            required
            value={form.startDate}
            onChange={startDate => setForm({ ...form, startDate })}
          />
          <TextField
            label="onboarding.field.endDate"
            type="date"
            required
            value={form.endDate}
            onChange={endDate => setForm({ ...form, endDate })}
          />
        </Grid>
      </OnboardingSection>
    </StepForm>
  )
}

function StructureForm({ state }: { state: OnboardingState }) {
  const mutation = useConfigureAcademicStructure(state.schoolId)
  const [preset, setPreset] = useState<'rdc-primary' | 'custom'>('rdc-primary')
  const [names, setNames] = useState({ sectionName: '', levelName: '', className: '' })
  return (
    <StepForm
      onSubmit={event => {
        event.preventDefault()
        mutation.mutate({ version: state.version, preset, ...names })
      }}
      pending={mutation.isPending}
      error={mutation.error}
    >
      <OnboardingSection
        title="onboarding.structure.section.title"
        description="onboarding.structure.section.description"
        icon="ph--tree-structure"
      >
        <Field label="onboarding.structure.preset">
          <Select value={preset} onChange={value => setPreset(value as typeof preset)}>
            <SelectTrigger className="w-full" />
            <SelectContent>
              <SelectItem id="rdc-primary">RDC primaire</SelectItem>
              <SelectItem id="custom">Personnalisé</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        {preset === 'custom' ? (
          <div className="mt-4">
            <Grid>
              <TextField
                label="onboarding.field.section"
                value={names.sectionName}
                onChange={sectionName => setNames({ ...names, sectionName })}
              />
              <TextField
                label="onboarding.field.level"
                value={names.levelName}
                onChange={levelName => setNames({ ...names, levelName })}
              />
              <TextField
                label="onboarding.field.class"
                value={names.className}
                onChange={className => setNames({ ...names, className })}
              />
            </Grid>
          </div>
        ) : (
          <div className="mt-4">
            <Info text="onboarding.structure.presetHelp" />
          </div>
        )}
      </OnboardingSection>
    </StepForm>
  )
}

function OperationsForm({ state }: { state: OnboardingState }) {
  const mutation = useConfigureOperations(state.schoolId)
  const [prefix, setPrefix] = useState(state.operations.receiptPrefix)
  const [createMainAccount, setCreateMainAccount] = useState(true)
  return (
    <StepForm
      onSubmit={event => {
        event.preventDefault()
        mutation.mutate({
          version: state.version,
          receiptPrefix: prefix,
          acceptedMethods: ['cash'],
          createMainAccount,
          accountName: 'Caisse principale',
        })
      }}
      pending={mutation.isPending}
      error={mutation.error}
    >
      <OnboardingSection
        title="onboarding.operations.section.title"
        description="onboarding.operations.section.description"
        icon="ph--wallet"
      >
        <Grid>
          <TextField
            label="onboarding.field.receiptPrefix"
            required
            value={prefix}
            onChange={setPrefix}
          />
          <Field label="onboarding.field.mainAccount">
            <Button
              variant={createMainAccount ? 'solid' : 'outline'}
              intent="primary"
              onPress={() => setCreateMainAccount(value => !value)}
            >
              {createMainAccount ? 'Oui' : 'Non'}
            </Button>
          </Field>
        </Grid>
      </OnboardingSection>
    </StepForm>
  )
}

function TeamForm({ state }: { state: OnboardingState }) {
  const navigate = useNavigate()
  const mutation = useInviteTeam(state.schoolId)
  const [email, setEmail] = useState('')
  const [roleId, setRoleId] = useState(state.roles[0]?.id ?? '')
  return (
    <StepForm
      onSubmit={event => {
        event.preventDefault()
        mutation.mutate(
          { version: state.version, email, roleId },
          {
            onSuccess: () =>
              navigate({
                to: '/$school/onboarding/steps/summary',
                params: { school: state.schoolProfile.slug },
              }),
          },
        )
      }}
      pending={mutation.isPending}
      error={mutation.error}
      secondary={
        <Button
          variant="ghost"
          intent="gray"
          onPress={() =>
            navigate({
              to: '/$school/onboarding/steps/summary',
              params: { school: state.schoolProfile.slug },
            })
          }
        >
          Ignorer
        </Button>
      }
    >
      <OnboardingSection
        title="onboarding.team.section.title"
        description="onboarding.team.section.description"
        icon="ph--users-three"
      >
        <Grid>
          <TextField
            label="onboarding.field.email"
            type="email"
            required
            value={email}
            onChange={setEmail}
          />
          <Field label="onboarding.field.role">
            <Select value={roleId} onChange={value => setRoleId(String(value))}>
              <SelectTrigger className="w-full" />
              <SelectContent>
                {state.roles.map(role => (
                  <SelectItem key={role.id} id={role.id}>
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </Grid>
        {!state.roles.length ? (
          <div className="mt-4">
            <Info text="onboarding.team.noRole" />
          </div>
        ) : null}
      </OnboardingSection>
    </StepForm>
  )
}

function Summary({ state }: { state: OnboardingState }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const mutation = useCompleteOnboarding(state.schoolId)
  const required = ['school-profile', 'school-year', 'academic-structure', 'operations']
  const ready = required.every(step => state.requirements[step])
  if (state.status === 'completed')
    return (
      <div className="text-center">
        <span className="iconify ph--seal-check text-6xl text-success" />
        <h2 className="mt-4 text-2xl font-semibold text-fg-title">
          {t('onboarding.complete.done')}
        </h2>
        <EnrollmentLinkCard slug={state.schoolProfile.slug} />
        <Button
          className="mt-6"
          variant="solid"
          intent="primary"
          onPress={() =>
            navigate({ to: '/$school/dashboard', params: { school: state.schoolProfile.slug } })
          }
        >
          {t('onboarding.complete.dashboard')}
        </Button>
      </div>
    )
  return (
    <div className="space-y-4">
      {required.map(step => (
        <div key={step} className="flex items-center justify-between rounded-ui border p-4">
          <span>{t(`onboarding.step.${step}` as never)}</span>
          <span
            className={`iconify ${state.requirements[step] ? 'ph--check-circle text-success' : 'ph--x-circle text-destructive'} text-xl`}
          />
        </div>
      ))}
      <MutationNotice error={mutation.error} />
      <Button
        variant="solid"
        intent="primary"
        isDisabled={!ready}
        isPending={mutation.isPending}
        onPress={() => mutation.mutate({ version: state.version })}
      >
        {t('onboarding.complete.action')}
      </Button>
    </div>
  )
}

function EnrollmentLinkCard({ slug }: { slug: string }) {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)
  const link = typeof window === 'undefined' ? '' : `${window.location.origin}/${slug}/inscription`
  const copy = async () => {
    await navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <div className="mt-6 rounded-ui border border-border bg-surface-background p-4 text-left">
      <p className="text-xs font-semibold uppercase tracking-widest text-fg-muted">
        {t('onboarding.complete.enrollmentLink')}
      </p>
      <div className="mt-2 flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-ui bg-background px-3 py-2 text-xs text-fg-title">
          {link}
        </code>
        <Button variant="outline" intent="gray" size="sm" onPress={() => void copy()}>
          <span aria-hidden="true" className={`iconify ${copied ? 'ph--check' : 'ph--copy'}`} />
          {copied ? t('onboarding.complete.copied') : t('onboarding.complete.copy')}
        </Button>
      </div>
      <p className="mt-2 text-xs text-fg-muted">{t('onboarding.complete.enrollmentLinkHelp')}</p>
    </div>
  )
}

function OnboardingSection({
  title,
  description,
  icon,
  children,
}: {
  title: string
  description: string
  icon: string
  children: ReactNode
}) {
  const { t } = useI18n()
  return (
    <section className="rounded-ui border border-border bg-background">
      <header className="flex items-start gap-3 border-b border-border p-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-background text-fg-muted">
          <span aria-hidden="true" className={`iconify ${icon}`} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-fg-title">{t(title as never)}</h2>
          <p className="mt-0.5 text-xs text-fg-muted">{t(description as never)}</p>
        </div>
      </header>
      <div className="p-4">{children}</div>
    </section>
  )
}

function StepForm({
  children,
  onSubmit,
  pending,
  error,
  secondary,
}: {
  children: ReactNode
  onSubmit: (event: FormEvent) => void
  pending: boolean
  error: Error | null
  secondary?: ReactNode
}) {
  const { t } = useI18n()
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {children}
      <MutationNotice error={error} />
      <div className="flex items-center gap-3">
        {secondary}
        <Button type="submit" variant="solid" intent="primary" isPending={pending}>
          {t('onboarding.saveContinue')}
        </Button>
      </div>
    </form>
  )
}

function Grid({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  const { t } = useI18n()
  return (
    <label className="grid gap-2 text-sm font-medium text-fg">
      <span>{label.startsWith('onboarding.') ? t(label as never) : label}</span>
      {children}
    </label>
  )
}
function TextField({
  label,
  value,
  onChange,
  type = 'text',
  required = false,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  required?: boolean
}) {
  return (
    <Field label={label}>
      <Input
        required={required}
        type={type}
        value={value}
        onChange={event => onChange(event.currentTarget.value)}
      />
    </Field>
  )
}
function Info({ text }: { text: string }) {
  const { t } = useI18n()
  return <p className="rounded-ui bg-info/10 p-4 text-sm text-info">{t(text as never)}</p>
}
function MutationNotice({ error }: { error: Error | null }) {
  const { t } = useI18n()
  if (!error) return null
  const code = error instanceof ApiError ? error.code : 'API_ERROR'
  const key =
    code === 'ONBOARDING_VERSION_CONFLICT'
      ? 'onboarding.error.conflict'
      : code === 'ONBOARDING_REQUIREMENTS_MISSING'
        ? 'onboarding.error.requirements'
        : 'onboarding.error.generic'
  return <p className="rounded-ui bg-destructive/10 p-3 text-sm text-destructive">{t(key)}</p>
}
function PageState({ icon, text, onRetry }: { icon: string; text: string; onRetry?: () => void }) {
  const { t } = useI18n()
  return (
    <div className="flex min-h-96 flex-col items-center justify-center gap-4 text-fg-muted">
      <span className={`iconify ${icon} text-3xl`} />
      <p>{t(text as never)}</p>
      {onRetry ? (
        <Button variant="outline" intent="gray" onPress={onRetry}>
          {t('access.retry')}
        </Button>
      ) : null}
    </div>
  )
}
