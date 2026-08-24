import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import ApiException from '#core/exceptions/api_exception'
import FeeType from '#app/billing/models/fee_type'
import FeeAssignment from '#app/billing/models/fee_assignment'
import FeeScheduleEntry from '#app/billing/models/fee_schedule_entry'
import FeeDiscount from '#app/billing/models/fee_discount'
import AcademicClass from '#app/academics/models/academic_class'
import Student from '#app/students/models/student'
import Enrollment from '#app/enrollments/models/enrollment'
import SettingsService from '#app/settings/services/settings_service'
import AuditService from '#app/audit/services/audit_service'

const PG_UNIQUE_VIOLATION = '23505'

function isUniqueViolation(error: unknown, constraint: string) {
  if (typeof error !== 'object' || error === null) return false
  const pgError = error as { code?: unknown; constraint?: unknown }
  return pgError.code === PG_UNIQUE_VIOLATION && pgError.constraint === constraint
}

export default class BillingService {
  private audit = new AuditService()
  private settings = new SettingsService()

  // ---------------------------------------------------------------------
  // Fee types
  // ---------------------------------------------------------------------

  async listFeeTypes(schoolId: string) {
    return FeeType.query()
      .where('schoolId', schoolId)
      .preload('assignments')
      .preload('schedule')
      .preload('discounts')
      .orderBy('name', 'asc')
  }

  async createFeeType(schoolId: string, payload: Record<string, any>, actorUserId?: string | null) {
    try {
      return await db.transaction(async trx => {
        await this.assertCurrencyKnown(schoolId, payload.currency, trx)

        const feeType = new FeeType()
        feeType.useTransaction(trx)
        feeType.merge({
          schoolId,
          code: payload.code,
          name: payload.name,
          description: payload.description ?? null,
          category: payload.category,
          frequency: payload.frequency,
          defaultAmountMinor: payload.defaultAmountMinor,
          currency: payload.currency,
          active: true,
          mandatory: payload.mandatory ?? true,
        })
        await feeType.save()

        await this.audit.record(
          {
            schoolId,
            actorUserId,
            action: 'billing.fee_type.created',
            entityType: 'fee_type',
            entityId: feeType.id,
            after: this.feeTypeSnapshot(feeType),
          },
          trx,
        )

        return feeType
      })
    } catch (error) {
      if (isUniqueViolation(error, 'fee_types_school_id_code_unique')) {
        throw new ApiException('A fee with this code already exists in this school.', {
          code: 'FEE_TYPE_CODE_TAKEN',
          details: { code: payload.code },
        })
      }
      throw error
    }
  }

  async updateFeeType(
    schoolId: string,
    feeTypeId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    const feeType = await this.findFeeTypeOrFail(schoolId, feeTypeId)
    const before = this.feeTypeSnapshot(feeType)

    feeType.merge(payload)
    await feeType.save()

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'billing.fee_type.updated',
      entityType: 'fee_type',
      entityId: feeType.id,
      before,
      after: this.feeTypeSnapshot(feeType),
    })

    return feeType
  }

  private async assertCurrencyKnown(schoolId: string, code: string, trx: TransactionClientContract) {
    await this.settings.ensureBaseCurrency(schoolId, trx)

    const currency = await trx
      .from('currencies')
      .where('school_id', schoolId)
      .where('code', code)
      .where('enabled', true)
      .first()

    if (!currency) {
      throw new ApiException('This currency is not configured for this school.', {
        code: 'FEE_TYPE_CURRENCY_UNKNOWN',
        details: { currency: code },
      })
    }
  }

  private feeTypeSnapshot(feeType: FeeType) {
    return {
      code: feeType.code,
      name: feeType.name,
      category: feeType.category,
      frequency: feeType.frequency,
      defaultAmountMinor: feeType.defaultAmountMinor,
      currency: feeType.currency,
      active: feeType.active,
      mandatory: feeType.mandatory,
    }
  }

  private async findFeeTypeOrFail(
    schoolId: string,
    feeTypeId: string,
    trx?: TransactionClientContract,
  ) {
    const feeType = await FeeType.query({ client: trx }).where('schoolId', schoolId).where('id', feeTypeId).first()
    if (!feeType) {
      throw new ApiException('The requested fee does not exist in this school.', {
        code: 'FEE_TYPE_NOT_FOUND',
        details: { feeTypeId },
      })
    }
    return feeType
  }

  // ---------------------------------------------------------------------
  // Fee assignments
  // ---------------------------------------------------------------------

  async createFeeAssignment(
    schoolId: string,
    feeTypeId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    try {
      return await db.transaction(async trx => {
        await this.findFeeTypeOrFail(schoolId, feeTypeId, trx)

        if (payload.scope === 'class' && !payload.classId) {
          throw new ApiException('A class assignment requires a classId.', {
            code: 'FEE_ASSIGNMENT_SCOPE_MISMATCH',
            details: { scope: payload.scope },
          })
        }
        if (payload.scope === 'school' && payload.classId) {
          throw new ApiException('A school-wide assignment must not reference a class.', {
            code: 'FEE_ASSIGNMENT_SCOPE_MISMATCH',
            details: { scope: payload.scope },
          })
        }
        if (payload.classId) {
          const academicClass = await AcademicClass.query({ client: trx })
            .where('schoolId', schoolId)
            .where('id', payload.classId)
            .first()
          if (!academicClass) {
            throw new ApiException('The requested class does not exist in this school.', {
              code: 'ACADEMICS_CLASS_NOT_FOUND',
              details: { classId: payload.classId },
            })
          }
        }

        const assignment = new FeeAssignment()
        assignment.useTransaction(trx)
        assignment.merge({
          schoolId,
          feeTypeId,
          scope: payload.scope,
          classId: payload.classId ?? null,
          amountMinor: payload.amountMinor,
          dueLabel: payload.dueLabel ?? null,
          startDate: payload.startDate,
          endDate: payload.endDate ?? null,
        })
        await assignment.save()

        await this.audit.record(
          {
            schoolId,
            actorUserId,
            action: 'billing.fee_assignment.created',
            entityType: 'fee_assignment',
            entityId: assignment.id,
            after: this.assignmentSnapshot(assignment),
          },
          trx,
        )

        return assignment
      })
    } catch (error) {
      if (
        isUniqueViolation(error, 'fee_assignments_one_school_scope_per_type') ||
        isUniqueViolation(error, 'fee_assignments_one_per_class_per_type')
      ) {
        throw new ApiException('An assignment already exists for this fee and this scope.', {
          code: 'FEE_ASSIGNMENT_ALREADY_EXISTS',
          details: { feeTypeId, scope: payload.scope, classId: payload.classId },
        })
      }
      throw error
    }
  }

  async updateFeeAssignment(
    schoolId: string,
    assignmentId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    const assignment = await this.findAssignmentOrFail(schoolId, assignmentId)
    const before = this.assignmentSnapshot(assignment)

    assignment.merge(payload)
    await assignment.save()

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'billing.fee_assignment.updated',
      entityType: 'fee_assignment',
      entityId: assignment.id,
      before,
      after: this.assignmentSnapshot(assignment),
    })

    return assignment
  }

  private assignmentSnapshot(assignment: FeeAssignment) {
    return {
      scope: assignment.scope,
      classId: assignment.classId,
      amountMinor: assignment.amountMinor,
    }
  }

  private async findAssignmentOrFail(schoolId: string, assignmentId: string) {
    const assignment = await FeeAssignment.query()
      .where('schoolId', schoolId)
      .where('id', assignmentId)
      .first()
    if (!assignment) {
      throw new ApiException('The requested fee assignment does not exist in this school.', {
        code: 'FEE_ASSIGNMENT_NOT_FOUND',
        details: { assignmentId },
      })
    }
    return assignment
  }

  // ---------------------------------------------------------------------
  // Fee schedule
  // ---------------------------------------------------------------------

  async createScheduleEntry(
    schoolId: string,
    feeTypeId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    await this.findFeeTypeOrFail(schoolId, feeTypeId)

    const entry = new FeeScheduleEntry()
    entry.merge({
      schoolId,
      feeTypeId,
      label: payload.label,
      dueDate: payload.dueDate,
      amountMinor: payload.amountMinor,
    })
    await entry.save()

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'billing.fee_schedule_entry.created',
      entityType: 'fee_schedule_entry',
      entityId: entry.id,
      after: { label: entry.label, dueDate: entry.dueDate.toISODate(), amountMinor: entry.amountMinor },
    })

    return entry
  }

  async updateScheduleEntry(
    schoolId: string,
    entryId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    const entry = await this.findScheduleEntryOrFail(schoolId, entryId)
    const before = { label: entry.label, dueDate: entry.dueDate.toISODate(), amountMinor: entry.amountMinor }

    entry.merge(payload)
    await entry.save()

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'billing.fee_schedule_entry.updated',
      entityType: 'fee_schedule_entry',
      entityId: entry.id,
      before,
      after: { label: entry.label, dueDate: entry.dueDate.toISODate(), amountMinor: entry.amountMinor },
    })

    return entry
  }

  private async findScheduleEntryOrFail(schoolId: string, entryId: string) {
    const entry = await FeeScheduleEntry.query().where('schoolId', schoolId).where('id', entryId).first()
    if (!entry) {
      throw new ApiException('The requested schedule entry does not exist in this school.', {
        code: 'FEE_SCHEDULE_ENTRY_NOT_FOUND',
        details: { entryId },
      })
    }
    return entry
  }

  // ---------------------------------------------------------------------
  // Fee discounts
  // ---------------------------------------------------------------------

  async createDiscount(
    schoolId: string,
    feeTypeId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    await this.findFeeTypeOrFail(schoolId, feeTypeId)

    const discount = new FeeDiscount()
    discount.merge({
      schoolId,
      feeTypeId,
      name: payload.name,
      kind: payload.kind,
      value: payload.value,
      active: true,
    })
    await discount.save()

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'billing.fee_discount.created',
      entityType: 'fee_discount',
      entityId: discount.id,
      after: this.discountSnapshot(discount),
    })

    return discount
  }

  async updateDiscount(
    schoolId: string,
    discountId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    const discount = await this.findDiscountOrFail(schoolId, discountId)
    const before = this.discountSnapshot(discount)

    discount.merge(payload)
    await discount.save()

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'billing.fee_discount.updated',
      entityType: 'fee_discount',
      entityId: discount.id,
      before,
      after: this.discountSnapshot(discount),
    })

    return discount
  }

  async grantDiscount(
    schoolId: string,
    discountId: string,
    studentId: string,
    actorUserId?: string | null,
  ) {
    return db.transaction(async trx => {
      await this.findDiscountOrFail(schoolId, discountId, trx)

      const student = await Student.query({ client: trx }).where('schoolId', schoolId).where('id', studentId).first()
      if (!student) {
        throw new ApiException('The requested student does not exist in this school.', {
          code: 'STUDENT_NOT_FOUND',
          details: { studentId },
        })
      }

      const existing = await trx
        .from('student_fee_discounts')
        .where('student_id', studentId)
        .where('fee_discount_id', discountId)
        .first()
      if (existing) {
        throw new ApiException('This discount is already granted to this student.', {
          code: 'FEE_DISCOUNT_ALREADY_GRANTED',
          details: { studentId, discountId },
        })
      }

      const now = DateTime.utc().toSQL()
      await trx.table('student_fee_discounts').insert({
        school_id: schoolId,
        student_id: studentId,
        fee_discount_id: discountId,
        granted_at: now,
        created_at: now,
      })

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'billing.fee_discount.granted',
          entityType: 'student_fee_discount',
          entityId: studentId,
          after: { studentId, discountId },
        },
        trx,
      )

      return { granted: true }
    })
  }

  async revokeDiscount(schoolId: string, discountId: string, studentId: string, actorUserId?: string | null) {
    await this.findDiscountOrFail(schoolId, discountId)

    const existing = await db
      .from('student_fee_discounts')
      .where('student_id', studentId)
      .where('fee_discount_id', discountId)
      .first()
    if (!existing) {
      throw new ApiException('This discount is not granted to this student.', {
        code: 'FEE_DISCOUNT_GRANT_NOT_FOUND',
        details: { studentId, discountId },
      })
    }

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'billing.fee_discount.revoked',
      entityType: 'student_fee_discount',
      entityId: studentId,
      before: { studentId, discountId },
    })

    await db.from('student_fee_discounts').where('student_id', studentId).where('fee_discount_id', discountId).delete()
    return { revoked: true }
  }

  private discountSnapshot(discount: FeeDiscount) {
    return { name: discount.name, kind: discount.kind, value: discount.value, active: discount.active }
  }

  private async findDiscountOrFail(
    schoolId: string,
    discountId: string,
    trx?: TransactionClientContract,
  ) {
    const discount = await FeeDiscount.query({ client: trx })
      .where('schoolId', schoolId)
      .where('id', discountId)
      .first()
    if (!discount) {
      throw new ApiException('The requested discount does not exist in this school.', {
        code: 'FEE_DISCOUNT_NOT_FOUND',
        details: { discountId },
      })
    }
    return discount
  }

  // ---------------------------------------------------------------------
  // Student ledger (computed, read-only)
  // ---------------------------------------------------------------------

  /**
   * Computes what a student owes by combining configuration (assignments,
   * schedule, discounts) with completed payment allocations. `blocked`
   * (refusing a later period while an earlier one is unpaid) is still
   * deferred: it is a policy decision, not a data-availability gap.
   */
  async getStudentLedger(schoolId: string, studentId: string) {
    const student = await Student.query().where('schoolId', schoolId).where('id', studentId).first()
    if (!student) {
      throw new ApiException('The requested student does not exist in this school.', {
        code: 'STUDENT_NOT_FOUND',
        details: { studentId },
      })
    }

    const enrollment = await Enrollment.query()
      .where('schoolId', schoolId)
      .where('studentId', studentId)
      .where('status', 'active')
      .first()
    if (!enrollment) return []

    const assignments = await FeeAssignment.query()
      .where('schoolId', schoolId)
      .where(builder => {
        builder.where('scope', 'school').orWhere(sub => sub.where('scope', 'class').where('classId', enrollment.classId))
      })
      .preload('feeType')

    const activeFeeTypeIds = assignments.map(assignment => assignment.feeTypeId)
    if (!activeFeeTypeIds.length) return []

    const scheduleEntries = await FeeScheduleEntry.query().whereIn('feeTypeId', activeFeeTypeIds)
    const discountRows = await db
      .from('student_fee_discounts')
      .join('fee_discounts', 'fee_discounts.id', 'student_fee_discounts.fee_discount_id')
      .where('student_fee_discounts.student_id', studentId)
      .where('fee_discounts.active', true)
      .select('fee_discounts.fee_type_id', 'fee_discounts.kind', 'fee_discounts.value')

    const discountByFeeType = new Map(discountRows.map(row => [row.fee_type_id, row]))

    const scheduleEntryIds = scheduleEntries.map(entry => entry.id)
    const paidRows = scheduleEntryIds.length
      ? await db
          .from('payment_allocations')
          .join('payments', 'payments.id', 'payment_allocations.payment_id')
          .where('payments.school_id', schoolId)
          .where('payments.student_id', studentId)
          .where('payments.status', 'completed')
          .whereIn('payment_allocations.fee_schedule_entry_id', scheduleEntryIds)
          .groupBy('payment_allocations.fee_schedule_entry_id')
          .select('payment_allocations.fee_schedule_entry_id as entry_id')
          .sum('payment_allocations.amount_minor as paid')
      : []
    const paidByEntry = new Map(paidRows.map(row => [row.entry_id, Number(row.paid)]))

    const today = DateTime.utc().startOf('day')

    return assignments.flatMap(assignment => {
      const entries = scheduleEntries.filter(entry => entry.feeTypeId === assignment.feeTypeId)
      const discount = discountByFeeType.get(assignment.feeTypeId)

      return entries.map(entry => {
        const dueAmountMinor = assignment.amountMinor
        const discountAmountMinor = discount
          ? discount.kind === 'fixed'
            ? Number(discount.value)
            : Math.round((dueAmountMinor * Number(discount.value)) / 100)
          : 0
        const netDueAmountMinor = Math.max(0, dueAmountMinor - discountAmountMinor)
        const paidAmountMinor = paidByEntry.get(entry.id) ?? 0
        const remainingMinor = Math.max(0, netDueAmountMinor - paidAmountMinor)

        let status: 'waived' | 'paid' | 'partial' | 'due' | 'payable'
        if (netDueAmountMinor === 0) status = 'waived'
        else if (remainingMinor === 0) status = 'paid'
        else if (paidAmountMinor > 0) status = 'partial'
        else status = entry.dueDate <= today ? 'due' : 'payable'

        return {
          feeTypeId: assignment.feeTypeId,
          feeTypeName: assignment.feeType.name,
          scheduleEntryId: entry.id,
          label: entry.label,
          dueDate: entry.dueDate.toISODate(),
          currency: assignment.feeType.currency,
          dueAmountMinor,
          discountAmountMinor,
          netDueAmountMinor,
          paidAmountMinor,
          remainingMinor,
          status,
        }
      })
    })
  }
}
