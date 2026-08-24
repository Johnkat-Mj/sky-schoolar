import { DateTime } from 'luxon'
import ApiException from '#core/exceptions/api_exception'
import Membership from '#app/tenancy/models/membership'
import School from '#app/tenancy/models/school'
import Role from '#identity/models/role'
import RbacService from '#identity/services/rbac_service'
import SettingsService from '#app/settings/services/settings_service'
import AcademicsService from '#app/academics/services/academics_service'
import SchoolYear from '#app/academics/models/school_year'
import Section from '#app/academics/models/section'
import Level from '#app/academics/models/level'
import AcademicClass from '#app/academics/models/academic_class'
import SchoolOnboardingState, {
  type OnboardingStep,
} from '#app/onboarding/models/school_onboarding_state'

const requiredSteps: OnboardingStep[] = [
  'school-profile',
  'school-year',
  'academic-structure',
  'operations',
]

const nextStep: Record<OnboardingStep, OnboardingStep> = {
  'school-profile': 'branding',
  'branding': 'school-year',
  'school-year': 'academic-structure',
  'academic-structure': 'operations',
  'operations': 'team',
  'team': 'summary',
  'summary': 'summary',
}

export default class OnboardingService {
  private settings = new SettingsService()
  private academics = new AcademicsService()
  private rbac = new RbacService()

  private async authorize(schoolId: string, userId: string) {
    const membership = await Membership.query()
      .where('schoolId', schoolId)
      .where('userId', userId)
      .where('status', 'active')
      .preload('role', query => query.preload('permissions'))
      .first()

    const keys = new Set(membership?.role?.permissions?.map(permission => permission.key) ?? [])
    const isAdmin = ['settings.update', 'academics.manage', 'users.manage'].every(key =>
      keys.has(key),
    )
    if (!membership || (membership.role?.key !== 'owner' && !isAdmin)) {
      throw new ApiException('You cannot manage onboarding for this school.', {
        code: 'ONBOARDING_FORBIDDEN',
        status: 403,
        details: { schoolId },
      })
    }
  }

  private async stateOrLegacyCompleted(schoolId: string) {
    const state = await SchoolOnboardingState.query().where('schoolId', schoolId).first()
    if (state) return state

    const school = await School.findOrFail(schoolId)
    const synthetic = new SchoolOnboardingState()
    synthetic.merge({
      schoolId,
      status: 'completed',
      currentStep: 'summary',
      completedSteps: Object.fromEntries(requiredSteps.map(step => [step, { legacy: true }])),
      version: 1,
      startedByUserId: '',
      completedByUserId: null,
      startedAt: school.createdAt,
      completedAt: school.onboardingCompletedAt ?? school.createdAt,
    })
    return synthetic
  }

  private async mutableState(
    schoolId: string,
    userId: string,
    step: OnboardingStep,
    version: number,
  ) {
    await this.authorize(schoolId, userId)
    const state = await SchoolOnboardingState.query().where('schoolId', schoolId).first()
    if (!state) {
      throw new ApiException('This existing school has no onboarding workflow to resume.', {
        code: 'ONBOARDING_NOT_REQUIRED',
        status: 409,
      })
    }
    if (state.status === 'completed') return { state, replay: true }
    if (state.completedSteps[step] && version <= state.version) return { state, replay: true }
    if (state.version !== version) {
      throw new ApiException('The onboarding was updated from another session.', {
        code: 'ONBOARDING_VERSION_CONFLICT',
        status: 409,
        details: { expectedVersion: state.version, receivedVersion: version },
      })
    }
    return { state, replay: false }
  }

  private async finishStep(
    state: SchoolOnboardingState,
    step: OnboardingStep,
    metadata: Record<string, unknown> = {},
  ) {
    state.completedSteps = {
      ...state.completedSteps,
      [step]: { ...metadata, completedAt: DateTime.utc().toISO() },
    }
    state.currentStep = nextStep[step]
    state.version += 1
    await state.save()
    return this.serialize(state)
  }

  async show(schoolId: string, userId: string) {
    await this.authorize(schoolId, userId)
    return this.serialize(await this.stateOrLegacyCompleted(schoolId))
  }

  async updateSchoolProfile(schoolId: string, userId: string, payload: Record<string, any>) {
    const { state, replay } = await this.mutableState(
      schoolId,
      userId,
      'school-profile',
      payload.version,
    )
    if (replay) return this.serialize(state)
    const { version: _, ...identity } = payload
    await this.settings.updateIdentity(schoolId, identity, userId)
    return this.finishStep(state, 'school-profile')
  }

  async configureBranding(schoolId: string, userId: string, payload: Record<string, any>) {
    const { state, replay } = await this.mutableState(schoolId, userId, 'branding', payload.version)
    if (replay) return this.serialize(state)
    const { version: _, ...branding } = payload
    await this.settings.updateBranding(schoolId, branding, userId)
    return this.finishStep(state, 'branding')
  }

  async configureSchoolYear(schoolId: string, userId: string, payload: Record<string, any>) {
    const { state, replay } = await this.mutableState(
      schoolId,
      userId,
      'school-year',
      payload.version,
    )
    if (replay) return this.serialize(state)
    const year = await this.academics.createSchoolYear(schoolId, payload, userId)
    await this.academics.activateSchoolYear(schoolId, year.id, userId)
    return this.finishStep(state, 'school-year', { schoolYearId: year.id })
  }

  async configureAcademicStructure(schoolId: string, userId: string, payload: Record<string, any>) {
    const { state, replay } = await this.mutableState(
      schoolId,
      userId,
      'academic-structure',
      payload.version,
    )
    if (replay) return this.serialize(state)
    const names =
      payload.preset === 'rdc-primary'
        ? { section: 'Primaire', level: '1re primaire', className: '1re primaire A', code: 'PRI' }
        : {
            section: payload.sectionName ?? 'Section principale',
            level: payload.levelName ?? 'Niveau initial',
            className: payload.className ?? 'Classe initiale',
            code: 'INIT',
          }
    const schoolYearId = state.completedSteps['school-year']?.schoolYearId
    if (typeof schoolYearId !== 'string') {
      throw new ApiException('Configure a school year before the academic structure.', {
        code: 'ONBOARDING_SCHOOL_YEAR_REQUIRED',
        status: 422,
      })
    }
    const section = await this.academics.createSection(
      schoolId,
      { name: names.section, code: names.code },
      userId,
    )
    const level = await this.academics.createLevel(
      schoolId,
      { sectionId: section.id, name: names.level, displayOrder: 1 },
      userId,
    )
    const academicClass = await this.academics.createAcademicClass(
      schoolId,
      {
        schoolYearId,
        sectionId: section.id,
        levelId: level.id,
        name: names.className,
      },
      userId,
    )
    return this.finishStep(state, 'academic-structure', {
      sectionId: section.id,
      levelId: level.id,
      classId: academicClass.id,
      preset: payload.preset,
    })
  }

  async configureOperations(schoolId: string, userId: string, payload: Record<string, any>) {
    const { state, replay } = await this.mutableState(
      schoolId,
      userId,
      'operations',
      payload.version,
    )
    if (replay) return this.serialize(state)
    await this.settings.ensureBaseCurrency(schoolId)
    await this.settings.updateReceiptSettings(schoolId, { prefix: payload.receiptPrefix }, userId)
    await this.settings.updateFinanceSettings(
      schoolId,
      { acceptedMethods: payload.acceptedMethods },
      userId,
    )
    let accountId: string | undefined
    if (payload.createMainAccount) {
      const school = await School.findOrFail(schoolId)
      const account = await this.settings.createFinancialAccount(
        schoolId,
        {
          name: payload.accountName ?? 'Caisse principale',
          kind: 'cash',
          currency: school.baseCurrency,
          isDefault: true,
        },
        userId,
      )
      accountId = account.account.id
    }
    return this.finishStep(state, 'operations', { accountId })
  }

  async inviteTeam(schoolId: string, userId: string, payload: Record<string, any>) {
    const { state, replay } = await this.mutableState(schoolId, userId, 'team', payload.version)
    if (replay) return this.serialize(state)
    const invitation = await this.rbac.inviteUser(schoolId, payload, userId)
    return this.finishStep(state, 'team', { invitationId: invitation.invitationId })
  }

  async complete(schoolId: string, userId: string, version: number) {
    const { state, replay } = await this.mutableState(schoolId, userId, 'summary', version)
    if (replay) return this.serialize(state)
    const missing = requiredSteps.filter(step => !state.completedSteps[step])
    if (missing.length) {
      throw new ApiException('Required onboarding steps are missing.', {
        code: 'ONBOARDING_REQUIREMENTS_MISSING',
        status: 422,
        details: { missing },
      })
    }
    const completedAt = DateTime.utc()
    state.status = 'completed'
    state.currentStep = 'summary'
    state.completedSteps = {
      ...state.completedSteps,
      summary: { completedAt: completedAt.toISO() },
    }
    state.completedByUserId = userId
    state.completedAt = completedAt
    state.version += 1
    await state.save()
    const school = await School.findOrFail(schoolId)
    school.onboardingCompletedAt = completedAt
    await school.save()
    return this.serialize(state)
  }

  private async serialize(state: SchoolOnboardingState) {
    const school = await School.findOrFail(state.schoolId)
    const [branding, receipt, finance, schoolYears, sections, levels, classes, roles] =
      await Promise.all([
        this.settings.getBranding(state.schoolId),
        this.settings.getReceiptSettings(state.schoolId),
        this.settings.getFinanceSettings(state.schoolId),
        SchoolYear.query().where('schoolId', state.schoolId).orderBy('startDate', 'desc'),
        Section.query().where('schoolId', state.schoolId),
        Level.query().where('schoolId', state.schoolId),
        AcademicClass.query().where('schoolId', state.schoolId),
        Role.query().where('schoolId', state.schoolId).whereNot('key', 'owner').orderBy('name'),
      ])
    const completed = Object.keys(state.completedSteps) as OnboardingStep[]
    return {
      schoolId: state.schoolId,
      status: state.status,
      currentStep: state.currentStep,
      completedSteps: completed,
      version: state.version,
      requirements: Object.fromEntries(requiredSteps.map(step => [step, completed.includes(step)])),
      schoolProfile: {
        name: school.name,
        slug: school.slug,
        legalName: school.legalName,
        email: school.email,
        phone: school.phone,
        address: school.address,
        city: school.city,
        province: school.province,
        country: school.country,
        timezone: school.timezone,
        defaultLocale: school.defaultLocale,
        baseCurrency: school.baseCurrency,
      },
      branding: {
        logoUrl: branding.logoUrl,
        paletteId: branding.paletteId,
        primaryColor: branding.primaryColor,
        accentColor: branding.accentColor,
        radius: branding.radius,
      },
      schoolYear: schoolYears[0]
        ? {
            id: schoolYears[0].id,
            name: schoolYears[0].name,
            startDate: schoolYears[0].startDate.toISODate(),
            endDate: schoolYears[0].endDate.toISODate(),
          }
        : null,
      structure: { sections: sections.length, levels: levels.length, classes: classes.length },
      operations: {
        receiptPrefix: receipt.prefix,
        acceptedMethods: finance.acceptedMethods,
      },
      roles: roles.map(role => ({ id: role.id, name: role.name })),
      completedAt: state.completedAt?.toISO() ?? null,
    }
  }
}
