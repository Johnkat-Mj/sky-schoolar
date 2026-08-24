import { BaseTransformer } from '@adonisjs/core/transformers'

import type SchoolReceiptSetting from '#app/settings/models/school_receipt_setting'

export default class SchoolReceiptTransformer extends BaseTransformer<SchoolReceiptSetting> {
  toObject() {
    return this.pick(this.resource, [
      'id',
      'format',
      'style',
      'prefix',
      'numberPattern',
      'nextNumber',
      'header',
      'footer',
      'showLogo',
      'showQr',
      'qrPosition',
      'showCashier',
      'showBalance',
      'duplicateCopies',
      'paperWidth',
      'createdAt',
      'updatedAt',
    ])
  }
}
