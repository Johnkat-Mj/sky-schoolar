import { HttpContext } from '@adonisjs/core/http'
import StudentsService from '#app/students/services/students_service'
import StudentTransformer from '#app/students/transformers/student_transformer'
import {
  createStudentValidator,
  linkGuardianValidator,
  updateGuardianLinkValidator,
  updateStudentValidator,
} from '#app/students/validators/students'

export default class StudentsController {
  private students = new StudentsService()

  async index({ request, schoolContext, serialize }: HttpContext) {
    const qs = request.qs() as Record<string, string | undefined>
    const page = qs.page ? Math.max(1, Number(qs.page) || 1) : undefined
    const students = await this.students.listStudents(
      schoolContext.schoolId,
      qs.search,
      page,
      Math.min(100, Math.max(1, Number(qs.perPage) || 20)),
    )
    if ('all' in students) {
      return {
        data: students.all().map(student => new StudentTransformer(student).toObject()),
        meta: students.getMeta(),
      }
    }
    return serialize.withoutWrapping(StudentTransformer.transform(students))
  }

  async show({ params, schoolContext, serialize }: HttpContext) {
    const student = await this.students.getStudent(schoolContext.schoolId, params.studentId)
    return serialize.withoutWrapping(StudentTransformer.transform(student))
  }

  async store({ request, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(createStudentValidator)
    const student = await this.students.createStudent(
      schoolContext.schoolId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(StudentTransformer.transform(student))
  }

  async update({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateStudentValidator)
    const student = await this.students.updateStudent(
      schoolContext.schoolId,
      params.studentId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(StudentTransformer.transform(student))
  }

  async linkGuardian({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(linkGuardianValidator)
    const student = await this.students.linkGuardian(
      schoolContext.schoolId,
      params.studentId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(StudentTransformer.transform(student))
  }

  async updateGuardianLink({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateGuardianLinkValidator)
    const student = await this.students.updateGuardianLink(
      schoolContext.schoolId,
      params.studentId,
      params.guardianId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(StudentTransformer.transform(student))
  }

  async unlinkGuardian({ params, schoolContext }: HttpContext) {
    return this.students.unlinkGuardian(
      schoolContext.schoolId,
      params.studentId,
      params.guardianId,
      schoolContext.userId,
    )
  }
}
