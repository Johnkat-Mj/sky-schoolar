import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import ApiException from '#core/exceptions/api_exception'
import Enrollment, { type EnrollmentStatus } from '#app/enrollments/models/enrollment'
import Student from '#app/students/models/student'
import AcademicClass from '#app/academics/models/academic_class'
import Guardian from '#app/guardians/models/guardian'
import AuditService from '#app/audit/services/audit_service'

const PG_UNIQUE_VIOLATION = '23505'

function isUniqueViolation(error: unknown, constraint: string) {
  if (typeof error !== 'object' || error === null) return false
  const pgError = error as { code?: unknown; constraint?: unknown }
  return pgError.code === PG_UNIQUE_VIOLATION && pgError.constraint === constraint
}

type TransitionAction = 'submit' | 'validate' | 'reject' | 'activate'

const TRANSITIONS: Record<TransitionAction, { from: EnrollmentStatus[]; to: EnrollmentStatus }> = {
  submit: { from: ['draft'], to: 'pending' },
  validate: { from: ['pending'], to: 'validated' },
  reject: { from: ['draft', 'pending', 'validated'], to: 'rejected' },
  activate: { from: ['validated'], to: 'active' },
}

export default class EnrollmentsService {
  private audit = new AuditService()

  async listEnrollments(
    schoolId: string,
    filters: {
      schoolYearId?: string
      studentId?: string
      status?: string
      requestType?: string
      search?: string
      page?: number
      perPage?: number
    } = {},
  ) {
    const query = Enrollment.query()
      .where('schoolId', schoolId)
      .preload('student')
      .preload('class')
      .orderBy('createdAt', 'desc')
    if (filters.schoolYearId) query.where('schoolYearId', filters.schoolYearId)
    if (filters.studentId) query.where('studentId', filters.studentId)
    if (filters.status) query.where('status', filters.status)
    if (filters.requestType) query.where('requestType', filters.requestType)
    if (filters.search) {
      const term = `%${filters.search}%`
      query.whereHas('student', student => {
        student
          .whereILike('firstName', term)
          .orWhereILike('lastName', term)
          .orWhereILike('matricule', term)
      })
    }
    return filters.page ? query.paginate(filters.page, filters.perPage ?? 20) : query
  }

  async getEnrollment(schoolId: string, enrollmentId: string) {
    const enrollment = await this.findEnrollmentOrFail(schoolId, enrollmentId)
    await enrollment.load('student')
    await enrollment.load('class')
    await enrollment.load('guardian')
    return enrollment
  }

  async createEnrollment(
    schoolId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    try {
      return await db.transaction(async trx => {
        await this.assertStudentInSchool(schoolId, payload.studentId, trx)
        await this.assertClassInSchool(schoolId, payload.classId, payload.schoolYearId, trx)
        if (payload.guardianId) await this.assertGuardianInSchool(schoolId, payload.guardianId, trx)

        const enrollment = new Enrollment()
        enrollment.useTransaction(trx)
        enrollment.merge({
          schoolId,
          schoolYearId: payload.schoolYearId,
          studentId: payload.studentId,
          classId: payload.classId,
          guardianId: payload.guardianId ?? null,
          requestType: payload.requestType ?? 'new',
          status: 'draft',
          note: payload.note ?? null,
        })
        await enrollment.save()

        await this.audit.record(
          {
            schoolId,
            actorUserId,
            action: 'enrollments.enrollment.created',
            entityType: 'enrollment',
            entityId: enrollment.id,
            after: this.snapshot(enrollment),
          },
          trx,
        )

        return enrollment
      })
    } catch (error) {
      if (isUniqueViolation(error, 'enrollments_student_id_school_year_id_unique')) {
        throw new ApiException('This student already has an enrollment for this school year.', {
          code: 'ENROLLMENT_ALREADY_EXISTS_FOR_YEAR',
          details: { studentId: payload.studentId, schoolYearId: payload.schoolYearId },
        })
      }
      throw error
    }
  }

  async updateEnrollment(
    schoolId: string,
    enrollmentId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    return db.transaction(async trx => {
      const enrollment = await this.findEnrollmentOrFail(schoolId, enrollmentId, trx)
      const before = this.snapshot(enrollment)

      if (payload.classId) {
        await this.assertClassInSchool(schoolId, payload.classId, enrollment.schoolYearId, trx)
      }
      if (payload.guardianId) {
        await this.assertGuardianInSchool(schoolId, payload.guardianId, trx)
      }

      enrollment.useTransaction(trx)
      enrollment.merge(payload)
      await enrollment.save()

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'enrollments.enrollment.updated',
          entityType: 'enrollment',
          entityId: enrollment.id,
          before,
          after: this.snapshot(enrollment),
        },
        trx,
      )

      return enrollment
    })
  }

  async transition(
    schoolId: string,
    enrollmentId: string,
    action: TransitionAction,
    actorUserId?: string | null,
  ) {
    return db.transaction(async trx => {
      const enrollment = await this.findEnrollmentOrFail(schoolId, enrollmentId, trx)
      const rule = TRANSITIONS[action]

      if (!rule.from.includes(enrollment.status)) {
        throw new ApiException(
          `Cannot "${action}" an enrollment currently "${enrollment.status}".`,
          {
            code: 'ENROLLMENT_INVALID_TRANSITION',
            details: { action, currentStatus: enrollment.status },
          },
        )
      }

      const before = this.snapshot(enrollment)
      enrollment.useTransaction(trx)
      enrollment.status = rule.to
      await enrollment.save()
      if (action === 'activate') {
        await Student.query({ client: trx })
          .where('schoolId', schoolId)
          .where('id', enrollment.studentId)
          .update({ status: 'active' })
      }

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: `enrollments.enrollment.${action}`,
          entityType: 'enrollment',
          entityId: enrollment.id,
          before,
          after: this.snapshot(enrollment),
        },
        trx,
      )

      return enrollment
    })
  }

  private async assertStudentInSchool(
    schoolId: string,
    studentId: string,
    trx: TransactionClientContract,
  ) {
    const student = await Student.query({ client: trx })
      .where('schoolId', schoolId)
      .where('id', studentId)
      .first()
    if (!student) {
      throw new ApiException('The requested student does not exist in this school.', {
        code: 'STUDENT_NOT_FOUND',
        details: { studentId },
      })
    }
  }

  private async assertGuardianInSchool(
    schoolId: string,
    guardianId: string,
    trx: TransactionClientContract,
  ) {
    const guardian = await Guardian.query({ client: trx })
      .where('schoolId', schoolId)
      .where('id', guardianId)
      .first()
    if (!guardian) {
      throw new ApiException('The requested guardian does not exist in this school.', {
        code: 'GUARDIAN_NOT_FOUND',
        details: { guardianId },
      })
    }
  }

  private async assertClassInSchool(
    schoolId: string,
    classId: string,
    schoolYearId: string,
    trx: TransactionClientContract,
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
    if (academicClass.schoolYearId !== schoolYearId) {
      throw new ApiException('This class does not belong to the given school year.', {
        code: 'ENROLLMENT_CLASS_NOT_IN_SCHOOL',
        details: { classId, schoolYearId },
      })
    }
  }

  private snapshot(enrollment: Enrollment) {
    return {
      schoolYearId: enrollment.schoolYearId,
      studentId: enrollment.studentId,
      classId: enrollment.classId,
      status: enrollment.status,
      requestType: enrollment.requestType,
    }
  }

  private async findEnrollmentOrFail(
    schoolId: string,
    enrollmentId: string,
    trx?: TransactionClientContract,
  ) {
    const enrollment = await Enrollment.query({ client: trx })
      .where('schoolId', schoolId)
      .where('id', enrollmentId)
      .first()

    if (!enrollment) {
      throw new ApiException('The requested enrollment does not exist in this school.', {
        code: 'ENROLLMENT_NOT_FOUND',
        details: { enrollmentId },
      })
    }

    return enrollment
  }
}
