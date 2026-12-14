import { Result } from '../../../shared/domain/Result';
import type { IPaymentProcessor, PaymentOutcome, PaymentRequest } from '../domain/IPaymentProcessor';
import { PaymentMethod } from '../domain/PaymentMethod';

export class CashVolunteerProcessor implements IPaymentProcessor {
  public readonly method = PaymentMethod.CASH_VOLUNTEER;

  public async process(_request: PaymentRequest): Promise<Result<PaymentOutcome>> {
    const bookingRef = `CASH-${Date.now().toString(36).toUpperCase()}`;
    return Result.ok({
      initialStatus: 'PENDING',
      transactionRef: bookingRef,
      providerMessage: 'Order booked for Cash / Volunteer collection. Pending admin approval.',
    });
  }
}
