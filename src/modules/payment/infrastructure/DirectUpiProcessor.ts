import { DomainError } from '../../../shared/domain/DomainError';
import { Result } from '../../../shared/domain/Result';
import type { IPaymentProcessor, PaymentOutcome, PaymentRequest } from '../domain/IPaymentProcessor';
import { PaymentMethod } from '../domain/PaymentMethod';

export class DirectUpiProcessor implements IPaymentProcessor {
  public readonly method = PaymentMethod.DIRECT_UPI;

  public async process(request: PaymentRequest): Promise<Result<PaymentOutcome>> {
    const utr = request.proof?.transactionRef?.trim() ?? '';
    const screenshot = request.proof?.screenshotDataUrl;

    if (!utr && !screenshot) {
      return Result.fail(
        new DomainError(
          'PAYMENT_PROOF_REQUIRED',
          'Please provide either a UPI Transaction ID (UTR) or upload a payment screenshot.'
        )
      );
    }

    return Result.ok({
      initialStatus: 'PENDING',
      transactionRef: utr || `UPI-IMG-${Date.now().toString(36).toUpperCase()}`,
      screenshotDataUrl: screenshot,
      providerMessage: 'UPI proof submitted. Awaiting admin verification.',
    });
  }
}
