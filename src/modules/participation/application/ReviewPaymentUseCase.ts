import type { IEventBus } from '../../../shared/application/IEventBus';
import type { UseCase } from '../../../shared/application/UseCase';
import { DomainError } from '../../../shared/domain/DomainError';
import { Result } from '../../../shared/domain/Result';
import type { IParticipationRepository } from '../domain/IParticipationRepository';
import type { ParticipationDTO, ReviewPaymentInput } from './ParticipationDTO';

export class ReviewPaymentUseCase
  implements UseCase<ReviewPaymentInput, Result<ParticipationDTO>>
{
  public constructor(
    private readonly participationRepo: IParticipationRepository,
    private readonly eventBus: IEventBus
  ) {}

  public async execute(input: ReviewPaymentInput): Promise<Result<ParticipationDTO>> {
    const existing = await this.participationRepo.findById(input.participationId);
    if (!existing) {
      return Result.fail(new DomainError('PARTICIPATION_NOT_FOUND', 'Participation record not found.'));
    }

    const updated = input.decision === 'APPROVE' ? existing.approve() : existing.reject();
    await this.participationRepo.update(updated);

    this.eventBus.publish({
      eventName: 'ParticipationReviewed',
      occurredAt: new Date().toISOString(),
      payload: updated.props,
    });

    return Result.ok(updated.props);
  }
}
