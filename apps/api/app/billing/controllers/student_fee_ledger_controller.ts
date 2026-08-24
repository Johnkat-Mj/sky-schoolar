import { HttpContext } from '@adonisjs/core/http'
import BillingService from '#app/billing/services/billing_service'

export default class StudentFeeLedgerController {
  private billing = new BillingService()

  async show({ params, schoolContext }: HttpContext) {
    return this.billing.getStudentLedger(schoolContext.schoolId, params.studentId)
  }
}
