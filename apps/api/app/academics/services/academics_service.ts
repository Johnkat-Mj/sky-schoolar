import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import type { DateTime } from 'luxon'
import ApiException from '#core/exceptions/api_exception'
import SchoolYear from '#app/academics/models/school_year'
import Section from '#app/academics/models/section'
import Level from '#app/academics/models/level'
import ClassOption from '#app/academics/models/class_option'
import AcademicClass from '#app/academics/models/academic_class'
import AuditService from '#app/audit/services/audit_service'

const PG_UNIQUE_VIOLATION = '23505'

function isUniqueViolation(error: unknown, constraint: string) {
  if (typeof error !== 'object' || error === null) return false
  const pgError = error as { code?: unknown; constraint?: unknown }
  return pgError.code === PG_UNIQUE_VIOLATION && pgError.constraint === constraint
}

export default class AcademicsService {
  private audit = new AuditService()

  // ---------------------------------------------------------------------
  // School years
  // ---------------------------------------------------------------------

  async listSchoolYears(schoolId: string) {
    return SchoolYear.query().where('schoolId', schoolId).orderBy('startDate', 'desc')
  }

  async createSchoolYear(schoolId: string, payload: Record<string, any>, actorUserId?: string | null) {
    this.assertDateOrder(payload.startDate, payload.endDate)

    try {
      const year = new SchoolYear()
      year.merge({
        schoolId,
        name: payload.name,
        startDate: payload.startDate,
        endDate: payload.endDate,
        enrollmentStartDate: payload.enrollmentStartDate ?? null,
        enrollmentEndDate: payload.enrollmentEndDate ?? null,
        status: 'planned',
        financeLocked: payload.financeLocked ?? false,
        note: payload.note ?? null,
      })
      await year.save()

      await this.audit.record({
        schoolId,
        actorUserId,
        action: 'academics.school_year.created',
        entityType: 'school_year',
        entityId: year.id,
        after: this.schoolYearSnapshot(year),
      })

      return year
    } catch (error) {
      if (isUniqueViolation(error, 'school_years_school_id_name_unique')) {
        throw new ApiException('A school year with this name already exists.', {
          code: 'ACADEMICS_SCHOOL_YEAR_NAME_TAKEN',
          details: { name: payload.name },
        })
      }
      throw error
    }
  }

  async updateSchoolYear(
    schoolId: string,
    yearId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    const year = await this.findSchoolYearOrFail(schoolId, yearId)
    const before = this.schoolYearSnapshot(year)

    this.assertDateOrder(payload.startDate ?? year.startDate, payload.endDate ?? year.endDate)

    year.merge(payload)
    await year.save()

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'academics.school_year.updated',
      entityType: 'school_year',
      entityId: year.id,
      before,
      after: this.schoolYearSnapshot(year),
    })

    return year
  }

  /**
   * Only one school year can be `active` per school (enforced by a partial
   * unique index). The previously active year, if any, is closed in the same
   * transaction so the activation is atomic and never trips the index.
   */
  async activateSchoolYear(schoolId: string, yearId: string, actorUserId?: string | null) {
    return db.transaction(async trx => {
      const year = await SchoolYear.query({ client: trx })
        .where('schoolId', schoolId)
        .where('id', yearId)
        .first()
      if (!year) {
        throw new ApiException('The requested school year does not exist in this school.', {
          code: 'ACADEMICS_SCHOOL_YEAR_NOT_FOUND',
          details: { yearId },
        })
      }
      if (year.status === 'active') {
        throw new ApiException('This school year is already active.', {
          code: 'ACADEMICS_SCHOOL_YEAR_ALREADY_ACTIVE',
          details: { yearId },
        })
      }

      const previouslyActive = await SchoolYear.query({ client: trx })
        .where('schoolId', schoolId)
        .where('status', 'active')
        .first()
      if (previouslyActive) {
        previouslyActive.useTransaction(trx)
        previouslyActive.status = 'closed'
        await previouslyActive.save()
      }

      const before = this.schoolYearSnapshot(year)
      year.useTransaction(trx)
      year.status = 'active'
      await year.save()

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'academics.school_year.activated',
          entityType: 'school_year',
          entityId: year.id,
          before,
          after: this.schoolYearSnapshot(year),
        },
        trx,
      )

      return year
    })
  }

  /**
   * Checked at the application layer, ahead of the `school_years_date_order_check`
   * constraint, so an invalid range fails with a stable API error instead of a
   * raw PostgreSQL check violation surfacing as a 500.
   */
  private assertDateOrder(startDate: DateTime, endDate: DateTime) {
    if (endDate <= startDate) {
      throw new ApiException('The end date must be after the start date.', {
        code: 'ACADEMICS_SCHOOL_YEAR_INVALID_DATES',
        details: { startDate: startDate.toISODate(), endDate: endDate.toISODate() },
      })
    }
  }

  private schoolYearSnapshot(year: SchoolYear) {
    return {
      name: year.name,
      startDate: year.startDate.toISODate(),
      endDate: year.endDate.toISODate(),
      status: year.status,
      financeLocked: year.financeLocked,
    }
  }

  private async findSchoolYearOrFail(schoolId: string, yearId: string) {
    const year = await SchoolYear.query().where('schoolId', schoolId).where('id', yearId).first()
    if (!year) {
      throw new ApiException('The requested school year does not exist in this school.', {
        code: 'ACADEMICS_SCHOOL_YEAR_NOT_FOUND',
        details: { yearId },
      })
    }
    return year
  }

  // ---------------------------------------------------------------------
  // Sections
  // ---------------------------------------------------------------------

  async listSections(schoolId: string) {
    return Section.query().where('schoolId', schoolId).orderBy('createdAt', 'asc')
  }

  async createSection(schoolId: string, payload: Record<string, any>, actorUserId?: string | null) {
    try {
      const section = new Section()
      section.merge({
        schoolId,
        name: payload.name,
        code: payload.code,
        description: payload.description ?? null,
        status: 'active',
      })
      await section.save()

      await this.audit.record({
        schoolId,
        actorUserId,
        action: 'academics.section.created',
        entityType: 'section',
        entityId: section.id,
        after: section.toJSON(),
      })

      return section
    } catch (error) {
      if (isUniqueViolation(error, 'sections_school_id_code_unique')) {
        throw new ApiException('A section with this code already exists.', {
          code: 'ACADEMICS_SECTION_CODE_TAKEN',
          details: { code: payload.code },
        })
      }
      throw error
    }
  }

  async updateSection(
    schoolId: string,
    sectionId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    const section = await this.findSectionOrFail(schoolId, sectionId)
    const before = section.toJSON()

    section.merge(payload)
    await section.save()

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'academics.section.updated',
      entityType: 'section',
      entityId: section.id,
      before,
      after: section.toJSON(),
    })

    return section
  }

  async deleteSection(schoolId: string, sectionId: string, actorUserId?: string | null) {
    const section = await this.findSectionOrFail(schoolId, sectionId)

    const levelsCount = await Level.query().where('sectionId', sectionId).count('* as total')
    if (Number(levelsCount[0].$extras.total) > 0) {
      throw new ApiException('This section still has levels attached to it.', {
        code: 'ACADEMICS_SECTION_HAS_LEVELS',
        details: { sectionId },
      })
    }

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'academics.section.deleted',
      entityType: 'section',
      entityId: section.id,
      before: section.toJSON(),
    })

    await section.delete()
    return { deleted: true }
  }

  private async findSectionOrFail(
    schoolId: string,
    sectionId: string,
    trx?: TransactionClientContract,
  ) {
    const section = await Section.query({ client: trx }).where('schoolId', schoolId).where('id', sectionId).first()
    if (!section) {
      throw new ApiException('The requested section does not exist in this school.', {
        code: 'ACADEMICS_SECTION_NOT_FOUND',
        details: { sectionId },
      })
    }
    return section
  }

  // ---------------------------------------------------------------------
  // Levels
  // ---------------------------------------------------------------------

  async listLevels(schoolId: string, sectionId?: string) {
    const query = Level.query().where('schoolId', schoolId).orderBy('displayOrder', 'asc')
    if (sectionId) query.where('sectionId', sectionId)
    return query
  }

  async createLevel(schoolId: string, payload: Record<string, any>, actorUserId?: string | null) {
    await this.findSectionOrFail(schoolId, payload.sectionId)
    const nextLevelId = await this.resolveNextLevelId(schoolId, payload.nextLevelId)

    const level = new Level()
    level.merge({
      schoolId,
      sectionId: payload.sectionId,
      name: payload.name,
      shortName: payload.shortName ?? null,
      displayOrder: payload.displayOrder,
      nextLevelId,
      usesOptions: payload.usesOptions ?? false,
    })
    await level.save()

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'academics.level.created',
      entityType: 'level',
      entityId: level.id,
      after: level.toJSON(),
    })

    return level
  }

  async updateLevel(
    schoolId: string,
    levelId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    const level = await this.findLevelOrFail(schoolId, levelId)
    const before = level.toJSON()

    const nextLevelId =
      payload.nextLevelId === undefined
        ? level.nextLevelId
        : await this.resolveNextLevelId(schoolId, payload.nextLevelId)

    level.merge({ ...payload, nextLevelId })
    await level.save()

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'academics.level.updated',
      entityType: 'level',
      entityId: level.id,
      before,
      after: level.toJSON(),
    })

    return level
  }

  async deleteLevel(schoolId: string, levelId: string, actorUserId?: string | null) {
    const level = await this.findLevelOrFail(schoolId, levelId)

    const classesCount = await AcademicClass.query().where('levelId', levelId).count('* as total')
    if (Number(classesCount[0].$extras.total) > 0) {
      throw new ApiException('This level still has classes attached to it.', {
        code: 'ACADEMICS_LEVEL_HAS_CLASSES',
        details: { levelId },
      })
    }

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'academics.level.deleted',
      entityType: 'level',
      entityId: level.id,
      before: level.toJSON(),
    })

    await level.delete()
    return { deleted: true }
  }

  /**
   * `nextLevelId` is attacker controlled and can point across sections (the
   * last level of one section legitimately points to the first level of the
   * next), so only same-school membership is verified here, not same-section.
   */
  private async resolveNextLevelId(schoolId: string, nextLevelId: string | null | undefined) {
    if (!nextLevelId) return null
    const level = await Level.query().where('schoolId', schoolId).where('id', nextLevelId).first()
    if (!level) {
      throw new ApiException('The next level does not exist in this school.', {
        code: 'ACADEMICS_NEXT_LEVEL_NOT_IN_SCHOOL',
        details: { nextLevelId },
      })
    }
    return level.id
  }

  private async findLevelOrFail(schoolId: string, levelId: string, trx?: TransactionClientContract) {
    const level = await Level.query({ client: trx }).where('schoolId', schoolId).where('id', levelId).first()
    if (!level) {
      throw new ApiException('The requested level does not exist in this school.', {
        code: 'ACADEMICS_LEVEL_NOT_FOUND',
        details: { levelId },
      })
    }
    return level
  }

  // ---------------------------------------------------------------------
  // Class options
  // ---------------------------------------------------------------------

  async listClassOptions(schoolId: string) {
    return ClassOption.query().where('schoolId', schoolId).orderBy('createdAt', 'asc')
  }

  async createClassOption(schoolId: string, payload: Record<string, any>, actorUserId?: string | null) {
    try {
      const option = new ClassOption()
      option.merge({
        schoolId,
        name: payload.name,
        code: payload.code,
        description: payload.description ?? null,
        status: 'active',
      })
      await option.save()

      await this.audit.record({
        schoolId,
        actorUserId,
        action: 'academics.class_option.created',
        entityType: 'class_option',
        entityId: option.id,
        after: option.toJSON(),
      })

      return option
    } catch (error) {
      if (isUniqueViolation(error, 'class_options_school_id_code_unique')) {
        throw new ApiException('A class option with this code already exists.', {
          code: 'ACADEMICS_CLASS_OPTION_CODE_TAKEN',
          details: { code: payload.code },
        })
      }
      throw error
    }
  }

  async updateClassOption(
    schoolId: string,
    optionId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    const option = await this.findClassOptionOrFail(schoolId, optionId)
    const before = option.toJSON()

    option.merge(payload)
    await option.save()

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'academics.class_option.updated',
      entityType: 'class_option',
      entityId: option.id,
      before,
      after: option.toJSON(),
    })

    return option
  }

  async deleteClassOption(schoolId: string, optionId: string, actorUserId?: string | null) {
    const option = await this.findClassOptionOrFail(schoolId, optionId)

    const classesCount = await AcademicClass.query().where('classOptionId', optionId).count('* as total')
    if (Number(classesCount[0].$extras.total) > 0) {
      throw new ApiException('This class option still has classes attached to it.', {
        code: 'ACADEMICS_CLASS_OPTION_HAS_CLASSES',
        details: { optionId },
      })
    }

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'academics.class_option.deleted',
      entityType: 'class_option',
      entityId: option.id,
      before: option.toJSON(),
    })

    await option.delete()
    return { deleted: true }
  }

  private async findClassOptionOrFail(
    schoolId: string,
    optionId: string,
    trx?: TransactionClientContract,
  ) {
    const option = await ClassOption.query({ client: trx })
      .where('schoolId', schoolId)
      .where('id', optionId)
      .first()
    if (!option) {
      throw new ApiException('The requested class option does not exist in this school.', {
        code: 'ACADEMICS_CLASS_OPTION_NOT_FOUND',
        details: { optionId },
      })
    }
    return option
  }

  // ---------------------------------------------------------------------
  // Classes
  // ---------------------------------------------------------------------

  async listClasses(
    schoolId: string,
    filters: { schoolYearId?: string; sectionId?: string; levelId?: string } = {},
  ) {
    const query = AcademicClass.query().where('schoolId', schoolId).orderBy('name', 'asc')
    if (filters.schoolYearId) query.where('schoolYearId', filters.schoolYearId)
    if (filters.sectionId) query.where('sectionId', filters.sectionId)
    if (filters.levelId) query.where('levelId', filters.levelId)
    return query
  }

  async createAcademicClass(schoolId: string, payload: Record<string, any>, actorUserId?: string | null) {
    try {
      return await db.transaction(async trx => {
        await this.findSchoolYearInTrxOrFail(schoolId, payload.schoolYearId, trx)
        const level = await this.findLevelOrFail(schoolId, payload.levelId, trx)
        if (level.sectionId !== payload.sectionId) {
          throw new ApiException('The level does not belong to the given section.', {
            code: 'ACADEMICS_LEVEL_NOT_IN_SECTION',
            details: { levelId: payload.levelId, sectionId: payload.sectionId },
          })
        }
        await this.findSectionOrFail(schoolId, payload.sectionId, trx)
        const classOptionId = await this.resolveClassOptionId(schoolId, payload.classOptionId, trx)

        const academicClass = new AcademicClass()
        academicClass.useTransaction(trx)
        academicClass.merge({
          schoolId,
          schoolYearId: payload.schoolYearId,
          sectionId: payload.sectionId,
          levelId: payload.levelId,
          classOptionId,
          name: payload.name,
          room: payload.room ?? null,
          capacity: payload.capacity ?? null,
          headTeacherName: payload.headTeacherName ?? null,
          status: 'active',
        })
        await academicClass.save()

        await this.audit.record(
          {
            schoolId,
            actorUserId,
            action: 'academics.class.created',
            entityType: 'academic_class',
            entityId: academicClass.id,
            after: academicClass.toJSON(),
          },
          trx,
        )

        return academicClass
      })
    } catch (error) {
      if (isUniqueViolation(error, 'classes_school_id_school_year_id_name_unique')) {
        throw new ApiException('A class with this name already exists for this school year.', {
          code: 'ACADEMICS_CLASS_NAME_TAKEN',
          details: { name: payload.name },
        })
      }
      throw error
    }
  }

  async updateAcademicClass(
    schoolId: string,
    classId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    return db.transaction(async trx => {
      const academicClass = await this.findAcademicClassOrFail(schoolId, classId, trx)
      const before = academicClass.toJSON()

      const classOptionId =
        payload.classOptionId === undefined
          ? academicClass.classOptionId
          : await this.resolveClassOptionId(schoolId, payload.classOptionId, trx)

      academicClass.useTransaction(trx)
      academicClass.merge({ ...payload, classOptionId })
      await academicClass.save()

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'academics.class.updated',
          entityType: 'academic_class',
          entityId: academicClass.id,
          before,
          after: academicClass.toJSON(),
        },
        trx,
      )

      return academicClass
    })
  }

  /**
   * Deleting a class cascades to any `membership_class_accesses` row
   * granting a member access to it (see the migration): a member simply
   * loses a scope entry for a class that no longer exists.
   */
  async deleteAcademicClass(schoolId: string, classId: string, actorUserId?: string | null) {
    const academicClass = await this.findAcademicClassOrFail(schoolId, classId)

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'academics.class.deleted',
      entityType: 'academic_class',
      entityId: academicClass.id,
      before: academicClass.toJSON(),
    })

    await academicClass.delete()
    return { deleted: true }
  }

  private async resolveClassOptionId(
    schoolId: string,
    classOptionId: string | null | undefined,
    trx: TransactionClientContract,
  ) {
    if (!classOptionId) return null
    await this.findClassOptionOrFail(schoolId, classOptionId, trx)
    return classOptionId
  }

  private async findSchoolYearInTrxOrFail(schoolId: string, yearId: string, trx: TransactionClientContract) {
    const year = await SchoolYear.query({ client: trx }).where('schoolId', schoolId).where('id', yearId).first()
    if (!year) {
      throw new ApiException('The requested school year does not exist in this school.', {
        code: 'ACADEMICS_SCHOOL_YEAR_NOT_FOUND',
        details: { yearId },
      })
    }
    return year
  }

  private async findAcademicClassOrFail(
    schoolId: string,
    classId: string,
    trx?: TransactionClientContract,
  ) {
    const academicClass = await AcademicClass.query({ client: trx })
      .where('schoolId', schoolId)
      .where('id', classId)
      .first()
    if (!academicClass) {
      throw new ApiException('The requested class does not exist in this school.', {
        code: 'ACADEMICS_CLASS_NOT_FOUND',
        details: { classId },
      })
    }
    return academicClass
  }
}
