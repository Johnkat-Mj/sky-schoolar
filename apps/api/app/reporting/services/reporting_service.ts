import db from '@adonisjs/lucid/services/db'
import Enrollment from '#app/enrollments/models/enrollment'
import BillingService from '#app/billing/services/billing_service'

export default class ReportingService {
  private billing = new BillingService()

  /**
   * Reuses `BillingService.getStudentLedger` per actively-enrolled student
   * rather than re-deriving the assignment/schedule/discount join: the
   * amounts involved are the same tested computation, and a small school's
   * roster does not warrant a second, bespoke query path yet.
   */
  async overdueFees(schoolId: string) {
    const enrollments = await Enrollment.query()
      .where('schoolId', schoolId)
      .where('status', 'active')
      .preload('student')

    const rows: Array<Record<string, unknown>> = []
    for (const enrollment of enrollments) {
      const ledger = await this.billing.getStudentLedger(schoolId, enrollment.studentId)
      for (const line of ledger) {
        if (line.status !== 'due') continue
        rows.push({
          studentId: enrollment.studentId,
          studentMatricule: enrollment.student.matricule,
          studentFullName: `${enrollment.student.firstName} ${enrollment.student.lastName}`,
          ...line,
        })
      }
    }

    return rows
  }

  /**
   * Filtered by payment date, not school year: an allocation is not linked
   * to a specific year anywhere in the schema (only a class, via
   * `fee_assignments`, is), so a year filter here would have to guess
   * through the paying student's enrollment and could misreport real money.
   * A date range is both simpler and exact.
   */
  async collectionsSummary(schoolId: string, range: { since?: string; until?: string } = {}) {
    const query = db
      .from('payment_allocations')
      .join('payments', 'payments.id', 'payment_allocations.payment_id')
      .join('fee_schedule_entries', 'fee_schedule_entries.id', 'payment_allocations.fee_schedule_entry_id')
      .join('fee_types', 'fee_types.id', 'fee_schedule_entries.fee_type_id')
      .where('payments.school_id', schoolId)
      .where('payments.status', 'completed')

    if (range.since) query.where('payments.created_at', '>=', range.since)
    if (range.until) query.where('payments.created_at', '<=', range.until)

    const rows = await query
      .groupBy('fee_types.id', 'fee_types.name', 'fee_types.currency')
      .select('fee_types.id as fee_type_id', 'fee_types.name as fee_type_name', 'fee_types.currency')
      .sum('payment_allocations.amount_minor as collected_minor')
      .count('payment_allocations.id as allocations_count')

    return rows.map(row => ({
      feeTypeId: row.fee_type_id,
      feeTypeName: row.fee_type_name,
      currency: row.currency,
      collectedMinor: Number(row.collected_minor),
      allocationsCount: Number(row.allocations_count),
    }))
  }
}
