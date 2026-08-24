import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import ApiException from '#core/exceptions/api_exception'
import Student from '#app/students/models/student'
import Guardian from '#app/guardians/models/guardian'
import AuditService from '#app/audit/services/audit_service'

const PG_UNIQUE_VIOLATION = '23505'

function isUniqueViolation(error: unknown, constraint: string) {
  if (typeof error !== 'object' || error === null) return false
  const pgError = error as { code?: unknown; constraint?: unknown }
  return pgError.code === PG_UNIQUE_VIOLATION && pgError.constraint === constraint
}

export default class StudentsService {
  private audit = new AuditService()

  async listStudents(schoolId: string, search?: string, page?: number, perPage = 20) {
    const query = Student.query().where('schoolId', schoolId).preload('guardians')
    if (search) {
      const term = `%${search}%`
      query.where(builder => {
        builder
          .whereILike('firstName', term)
          .orWhereILike('lastName', term)
          .orWhereILike('matricule', term)
      })
    }
    query.orderBy('lastName', 'asc')
    return page ? query.paginate(page, perPage) : query
  }

  async getStudent(schoolId: string, studentId: string) {
    const student = await this.findStudentOrFail(schoolId, studentId)
    await student.load('guardians')
    return student
  }

  async createStudent(schoolId: string, payload: Record<string, any>, actorUserId?: string | null) {
    try {
      const student = new Student()
      student.merge({
        schoolId,
        matricule: payload.matricule,
        firstName: payload.firstName,
        lastName: payload.lastName,
        gender: payload.gender,
        birthDate: payload.birthDate,
        birthPlace: payload.birthPlace ?? null,
        status: 'active',
      })
      await student.save()

      await this.audit.record({
        schoolId,
        actorUserId,
        action: 'students.student.created',
        entityType: 'student',
        entityId: student.id,
        after: this.snapshot(student),
      })

      await student.load('guardians')
      return student
    } catch (error) {
      if (isUniqueViolation(error, 'students_school_id_matricule_unique')) {
        throw new ApiException('This matricule is already used in this school.', {
          code: 'STUDENT_MATRICULE_TAKEN',
          details: { matricule: payload.matricule },
        })
      }
      throw error
    }
  }

  async updateStudent(
    schoolId: string,
    studentId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    try {
      const student = await this.findStudentOrFail(schoolId, studentId)
      const before = this.snapshot(student)

      student.merge(payload)
      await student.save()

      await this.audit.record({
        schoolId,
        actorUserId,
        action: 'students.student.updated',
        entityType: 'student',
        entityId: student.id,
        before,
        after: this.snapshot(student),
      })

      await student.load('guardians')
      return student
    } catch (error) {
      if (isUniqueViolation(error, 'students_school_id_matricule_unique')) {
        throw new ApiException('This matricule is already used in this school.', {
          code: 'STUDENT_MATRICULE_TAKEN',
          details: { matricule: payload.matricule },
        })
      }
      throw error
    }
  }

  async linkGuardian(
    schoolId: string,
    studentId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    return db.transaction(async trx => {
      const student = await this.findStudentOrFail(schoolId, studentId, trx)
      const guardian = await Guardian.query({ client: trx })
        .where('schoolId', schoolId)
        .where('id', payload.guardianId)
        .first()
      if (!guardian) {
        throw new ApiException('The requested guardian does not exist in this school.', {
          code: 'GUARDIAN_NOT_FOUND',
          details: { guardianId: payload.guardianId },
        })
      }

      const existing = await trx
        .from('student_guardians')
        .where('student_id', studentId)
        .where('guardian_id', guardian.id)
        .first()
      if (existing) {
        throw new ApiException('This guardian is already linked to this student.', {
          code: 'GUARDIAN_ALREADY_LINKED',
          details: { guardianId: guardian.id },
        })
      }

      if (payload.isPrimary) {
        await trx
          .from('student_guardians')
          .where('student_id', studentId)
          .update({ is_primary: false })
      }

      student.useTransaction(trx)
      await student.related('guardians').attach(
        {
          [guardian.id]: {
            school_id: schoolId,
            relation: payload.relation,
            is_primary: payload.isPrimary ?? false,
          },
        },
        trx,
      )

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'students.guardian.linked',
          entityType: 'student_guardian',
          entityId: studentId,
          after: {
            studentId,
            guardianId: guardian.id,
            relation: payload.relation,
            isPrimary: payload.isPrimary ?? false,
          },
        },
        trx,
      )

      await student.load('guardians')
      return student
    })
  }

  async updateGuardianLink(
    schoolId: string,
    studentId: string,
    guardianId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    return db.transaction(async trx => {
      await this.findStudentOrFail(schoolId, studentId, trx)
      const link = await trx
        .from('student_guardians')
        .where('student_id', studentId)
        .where('guardian_id', guardianId)
        .first()
      if (!link) {
        throw new ApiException('This guardian is not linked to this student.', {
          code: 'GUARDIAN_LINK_NOT_FOUND',
          details: { guardianId },
        })
      }

      if (payload.isPrimary === true) {
        await trx
          .from('student_guardians')
          .where('student_id', studentId)
          .update({ is_primary: false })
      }

      await trx
        .from('student_guardians')
        .where('student_id', studentId)
        .where('guardian_id', guardianId)
        .update({
          ...(payload.relation !== undefined ? { relation: payload.relation } : {}),
          ...(payload.isPrimary !== undefined ? { is_primary: payload.isPrimary } : {}),
          updated_at: new Date(),
        })

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'students.guardian.link_updated',
          entityType: 'student_guardian',
          entityId: studentId,
          before: link,
          after: { studentId, guardianId, ...payload },
        },
        trx,
      )

      const student = await this.findStudentOrFail(schoolId, studentId, trx)
      await student.load('guardians')
      return student
    })
  }

  async unlinkGuardian(
    schoolId: string,
    studentId: string,
    guardianId: string,
    actorUserId?: string | null,
  ) {
    const student = await this.findStudentOrFail(schoolId, studentId)

    const link = await db
      .from('student_guardians')
      .where('student_id', studentId)
      .where('guardian_id', guardianId)
      .first()
    if (!link) {
      throw new ApiException('This guardian is not linked to this student.', {
        code: 'GUARDIAN_LINK_NOT_FOUND',
        details: { guardianId },
      })
    }

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'students.guardian.unlinked',
      entityType: 'student_guardian',
      entityId: studentId,
      before: link,
    })

    await student.related('guardians').detach([guardianId])
    return { deleted: true }
  }

  private snapshot(student: Student) {
    return {
      matricule: student.matricule,
      firstName: student.firstName,
      lastName: student.lastName,
      status: student.status,
    }
  }

  private async findStudentOrFail(
    schoolId: string,
    studentId: string,
    trx?: TransactionClientContract,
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

    return student
  }
}
