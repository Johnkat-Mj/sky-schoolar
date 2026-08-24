import { BaseTransformer } from '@adonisjs/core/transformers'

import type Payment from '#app/payments/models/payment'
import PaymentTenderTransformer from '#app/payments/transformers/payment_tender_transformer'
import PaymentAllocationTransformer from '#app/payments/transformers/payment_allocation_transformer'

export default class PaymentTransformer extends BaseTransformer<Payment> {
  toObject() {
    const totalTenderedMinor = this.resource.tenders?.reduce((sum, tender) => sum + tender.convertedAmountMinor, 0)
    const totalAllocatedMinor = this.resource.allocations?.reduce((sum, allocation) => sum + allocation.amountMinor, 0)

    return {
      id: this.resource.id,
      cashSessionId: this.resource.cashSessionId,
      studentId: this.resource.studentId,
      receiptNumber: this.resource.receiptNumber,
      status: this.resource.status,
      voidReason: this.resource.voidReason,
      totalTenderedMinor,
      totalAllocatedMinor,
      changeMinor:
        totalTenderedMinor !== undefined && totalAllocatedMinor !== undefined
          ? totalTenderedMinor - totalAllocatedMinor
          : undefined,
      tenders: PaymentTenderTransformer.transform(this.whenLoaded(this.resource.tenders)),
      allocations: PaymentAllocationTransformer.transform(this.whenLoaded(this.resource.allocations)),
      createdAt: this.resource.createdAt,
      updatedAt: this.resource.updatedAt,
    }
  }
}
