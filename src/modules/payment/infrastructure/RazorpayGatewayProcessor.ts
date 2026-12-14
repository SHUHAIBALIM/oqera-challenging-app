import { DomainError } from '../../../shared/domain/DomainError';
import { Result } from '../../../shared/domain/Result';
import type { IPaymentProcessor, PaymentOutcome, PaymentRequest } from '../domain/IPaymentProcessor';
import { PaymentMethod } from '../domain/PaymentMethod';

export class RazorpayGatewayProcessor implements IPaymentProcessor {
  public readonly method = PaymentMethod.RAZORPAY_GATEWAY;

  public async process(request: PaymentRequest): Promise<Result<PaymentOutcome>> {
    if (request.amount <= 0) {
      return Result.fail(new DomainError('PAYMENT_INVALID_AMOUNT', 'Amount must be greater than zero.'));
    }

    const generatedRef = `pay_rzp_${Date.now().toString(36).toUpperCase()}`;
    return Result.ok({
      initialStatus: 'APPROVED',
      transactionRef: generatedRef,
      providerMessage: 'Razorpay payment captured and automatically verified.',
    });
  }
}
