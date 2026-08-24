import { HttpContext } from '@adonisjs/core/http'
import ReportingService from '#app/reporting/services/reporting_service'

export default class ReportsController {
  private reporting = new ReportingService()

  async overdueFees({ schoolContext }: HttpContext) {
    return this.reporting.overdueFees(schoolContext.schoolId)
  }

  async collectionsSummary({ request, schoolContext }: HttpContext) {
    const qs = request.qs() as Record<string, string | undefined>
    return this.reporting.collectionsSummary(schoolContext.schoolId, {
      since: qs.since,
      until: qs.until,
    })
  }
}
