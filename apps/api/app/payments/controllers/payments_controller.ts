import { HttpContext } from '@adonisjs/core/http'
import PaymentsService from '#app/payments/services/payments_service'
import PaymentTransformer from '#app/payments/transformers/payment_transformer'
import { createPaymentValidator, voidPaymentValidator } from '#app/payments/validators/payments'

export default class PaymentsController {
  private payments = new PaymentsService()

  async index({ request, schoolContext, serialize }: HttpContext) {
    const qs = request.qs() as Record<string, string | undefined>
    const payments = await this.payments.listPayments(schoolContext.schoolId, {
      studentId: qs.studentId,
      cashSessionId: qs.cashSessionId,
    })
    return serialize.withoutWrapping(PaymentTransformer.transform(payments))
  }

  async show({ params, schoolContext, serialize }: HttpContext) {
    const payment = await this.payments.getPayment(schoolContext.schoolId, params.paymentId)
    return serialize.withoutWrapping(PaymentTransformer.transform(payment))
  }

  async receipt({ params, schoolContext }: HttpContext) {
    return this.payments.getReceipt(schoolContext.schoolId, params.paymentId)
  }

  async store({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(createPaymentValidator)
    const payment = await this.payments.createPayment(
      schoolContext.schoolId,
      params.sessionId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(PaymentTransformer.transform(payment))
  }

  async void({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(voidPaymentValidator)
    const payment = await this.payments.voidPayment(
      schoolContext.schoolId,
      params.paymentId,
      payload.reason,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(PaymentTransformer.transform(payment))
  }
}
