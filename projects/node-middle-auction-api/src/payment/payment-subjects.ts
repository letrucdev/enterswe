import { Injectable } from '@nestjs/common';
import type { AuctionChange } from '../auction/index.ts';
import type { Payment, PaymentPurpose } from './payment.entity.ts';

// #region subject
/** What a payment is for. The module that owns the deposit or the offer decides what the money does. */
export interface PaymentSubject {
  /** @returns false when it came too late. The money then goes back. */
  paid(change: AuctionChange, payment: Payment): Promise<boolean>;
  /** The money of this payment is back with the payer. */
  refunded?(change: AuctionChange, payment: Payment): Promise<void>;
}

/** The owners register themselves here, so this module depends on none of them. */
@Injectable()
export class PaymentSubjects {
  private readonly subjects = new Map<PaymentPurpose, PaymentSubject>();

  register(purpose: PaymentPurpose, subject: PaymentSubject): void {
    this.subjects.set(purpose, subject);
  }

  of({ purpose }: Payment): PaymentSubject {
    const subject = this.subjects.get(purpose);
    if (!subject) {
      throw new Error(`Nobody handles payments for ${purpose}`);
    }
    return subject;
  }
}
// #endregion subject
