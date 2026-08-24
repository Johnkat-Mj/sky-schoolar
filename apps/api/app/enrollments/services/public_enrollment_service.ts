import { randomBytes } from 'node:crypto'
import db from '@adonisjs/lucid/services/db'
import ApiException from '#core/exceptions/api_exception'
import School from '#app/tenancy/models/school'
import SchoolYear from '#app/academics/models/school_year'
import AcademicClass from '#app/academics/models/academic_class'
import Student from '#app/students/models/student'
import Guardian from '#app/guardians/models/guardian'
import Enrollment from '#app/enrollments/models/enrollment'

export default class PublicEnrollmentService {
  async options(schoolSlug: string) {
    const school = await this.school(schoolSlug)
    const year = await SchoolYear.query()
      .where('schoolId', school.id)
      .where('status', 'active')
      .first()
    if (!year)
      throw new ApiException('Public enrollment is not open for this school.', {
        code: 'PUBLIC_ENROLLMENT_CLOSED',
      })
    const classes = await AcademicClass.query()
      .where('schoolId', school.id)
      .where('schoolYearId', year.id)
      .where('status', 'active')
      .orderBy('name')
    return {
      school: { name: school.name, slug: school.slug },
      schoolYear: { id: year.id, name: year.name },
      classes: classes.map(item => ({ id: item.id, name: item.name })),
    }
  }

  async submit(payload: Record<string, any>) {
    const school = await this.school(payload.schoolSlug)
    return db.transaction(async trx => {
      const academicClass = await AcademicClass.query({ client: trx })
        .where('schoolId', school.id)
        .where('id', payload.classId)
        .where('status', 'active')
        .first()
      if (!academicClass)
        throw new ApiException('The requested class is not open for enrollment.', {
          code: 'PUBLIC_ENROLLMENT_CLASS_NOT_FOUND',
        })
      const year = await SchoolYear.query({ client: trx })
        .where('id', academicClass.schoolYearId)
        .where('status', 'active')
        .first()
      if (!year)
        throw new ApiException('Public enrollment is not open for this school.', {
          code: 'PUBLIC_ENROLLMENT_CLOSED',
        })

      let student = null
      if (payload.requestType === 'reenrollment') {
        student = payload.matricule
          ? await Student.query({ client: trx })
              .where('schoolId', school.id)
              .where('matricule', payload.matricule)
              .where('birthDate', payload.birthDate)
              .first()
          : null
        if (!student)
          throw new ApiException('No student matches this matricule and birth date.', {
            code: 'PUBLIC_STUDENT_NOT_FOUND',
          })
      }
      if (!student) {
        student = new Student()
        student.useTransaction(trx)
        student.merge({
          schoolId: school.id,
          matricule: payload.matricule || `WEB-${Date.now()}-${randomBytes(2).toString('hex')}`,
          firstName: payload.firstName,
          lastName: payload.lastName,
          gender: payload.gender,
          birthDate: payload.birthDate,
          birthPlace: payload.birthPlace ?? null,
          status: 'inactive',
        })
        await student.save()
      }

      const guardian = new Guardian()
      guardian.useTransaction(trx)
      guardian.merge({
        schoolId: school.id,
        fullName: payload.guardianName,
        phone: payload.guardianPhone,
        email: payload.guardianEmail ?? null,
        address: payload.address ?? null,
        preferredChannel: 'sms',
        notes: null,
      })
      await guardian.save()
      const linked = await trx
        .from('student_guardians')
        .where('student_id', student.id)
        .where('guardian_id', guardian.id)
        .first()
      if (!linked)
        await trx.table('student_guardians').insert({
          school_id: school.id,
          student_id: student.id,
          guardian_id: guardian.id,
          relation: payload.guardianRelation,
          is_primary: true,
          created_at: new Date(),
        })

      const enrollment = new Enrollment()
      enrollment.useTransaction(trx)
      const reference = `SKY-${randomBytes(8).toString('hex').toUpperCase()}`
      enrollment.merge({
        schoolId: school.id,
        schoolYearId: year.id,
        studentId: student.id,
        classId: academicClass.id,
        guardianId: guardian.id,
        requestType: payload.requestType,
        status: 'pending',
        note: payload.note ?? null,
        publicReference: reference,
        submittedFromPublic: true,
      })
      await enrollment.save()
      return { reference, status: enrollment.status, schoolName: school.name }
    })
  }

  async track(reference: string, phone: string) {
    const enrollment = await Enrollment.query()
      .where('publicReference', reference)
      .preload('guardian')
      .preload('student')
      .first()
    if (!enrollment || enrollment.guardian?.phone !== phone)
      throw new ApiException('No enrollment matches this reference and phone.', {
        code: 'PUBLIC_ENROLLMENT_NOT_FOUND',
      })
    return {
      reference,
      status: enrollment.status,
      requestType: enrollment.requestType,
      studentName: `${enrollment.student.firstName} ${enrollment.student.lastName}`,
      updatedAt: enrollment.updatedAt,
    }
  }

  private async school(slug: string) {
    const school = await School.query().where('slug', slug).where('status', 'active').first()
    if (!school)
      throw new ApiException('This school is not available for public enrollment.', {
        code: 'PUBLIC_SCHOOL_NOT_FOUND',
      })
    return school
  }
}
