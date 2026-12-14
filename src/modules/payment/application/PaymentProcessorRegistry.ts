import { DomainError } from '../../../shared/domain/DomainError';
import { Result } from '../../../shared/domain/Result';
import type { IPaymentProcessor } from '../domain/IPaymentProcessor';
import type { PaymentMethod } from '../domain/PaymentMethod';

export class PaymentProcessorRegistry {
  private readonly processors = new Map<PaymentMethod, IPaymentProcessor>();

  public constructor(processors: IPaymentProcessor[]) {
    for (const processor of processors) {
      this.processors.set(processor.method, processor);
    }
  }

  public resolve(method: PaymentMethod): Result<IPaymentProcessor> {
    const processor = this.processors.get(method);
    if (!processor) {
      return Result.fail(
        new DomainError('PAYMENT_UNSUPPORTED_METHOD', `Unsupported payment method: ${method}`)
      );
    }
    return Result.ok(processor);
  }
}
