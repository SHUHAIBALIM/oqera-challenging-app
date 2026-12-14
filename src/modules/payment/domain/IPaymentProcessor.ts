import type { Result } from '../../../shared/domain/Result';
import type { PaymentMethod } from './PaymentMethod';
import type { PaymentProof } from './PaymentProof';

export interface PaymentRequest {
  readonly challengeId: string;
  readonly amount: number;
  readonly participantName: string;
  readonly participantPhone: string;
  readonly proof?: PaymentProof;
}

export interface PaymentOutcome {
  readonly initialStatus: 'APPROVED' | 'PENDING';
  readonly transactionRef: string;
  readonly providerMessage: string;
  readonly screenshotDataUrl?: string;
}

export interface IPaymentProcessor {
  readonly method: PaymentMethod;
  process(request: PaymentRequest): Promise<Result<PaymentOutcome>>;
}
