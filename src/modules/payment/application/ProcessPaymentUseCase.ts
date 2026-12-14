import type { UseCase } from '../../../shared/application/UseCase';
import { Result } from '../../../shared/domain/Result';
import type { PaymentOutcome, PaymentRequest } from '../domain/IPaymentProcessor';
import type { PaymentMethod } from '../domain/PaymentMethod';
import type { PaymentProcessorRegistry } from './PaymentProcessorRegistry';

export interface ProcessPaymentInput {
  readonly method: PaymentMethod;
  readonly request: PaymentRequest;
}

export class ProcessPaymentUseCase implements UseCase<ProcessPaymentInput, Result<PaymentOutcome>> {
  public constructor(private readonly registry: PaymentProcessorRegistry) {}

  public async execute(input: ProcessPaymentInput): Promise<Result<PaymentOutcome>> {
    const processorRes = this.registry.resolve(input.method);
    if (!processorRes.ok) {
      return processorRes;
    }
    return processorRes.value.process(input.request);
  }
}
