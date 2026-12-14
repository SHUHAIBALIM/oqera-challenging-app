import type { IEventBus } from '../../../shared/application/IEventBus';
import type { UseCase } from '../../../shared/application/UseCase';
import { DomainError } from '../../../shared/domain/DomainError';
import { Result } from '../../../shared/domain/Result';
import type { IChallengeRepository } from '../../challenge/domain/IChallengeRepository';
import type { IParticipationRepository } from '../domain/IParticipationRepository';
import type { ParticipationDTO, UpdateParticipationInput } from './ParticipationDTO';

export class UpdateParticipationUseCase
  implements UseCase<UpdateParticipationInput, Result<ParticipationDTO>>
{
  public constructor(
    private readonly challengeRepo: IChallengeRepository,
    private readonly participationRepo: IParticipationRepository,
    private readonly eventBus: IEventBus
  ) {}

  public async execute(input: UpdateParticipationInput): Promise<Result<ParticipationDTO>> {
    const existing = await this.participationRepo.findById(input.id);
    if (!existing) {
      return Result.fail(new DomainError('PARTICIPATION_NOT_FOUND', 'Participant entry not found.'));
    }

    const challenge = await this.challengeRepo.findById(existing.props.challengeId);
    if (!challenge) {
      return Result.fail(new DomainError('CHALLENGE_NOT_FOUND', 'Associated challenge not found.'));
    }

    const { quantity, amount } = challenge.computeContribution(input.quantityOrAmount);
    const updatedRes = existing.updateDetails({
      participantName: input.participantName,
      phoneNumber: input.phoneNumber,
      quantity,
      amount,
      location: input.location,
      paymentStatus: input.paymentStatus,
      notes: input.notes,
    });

    if (!updatedRes.ok) {
      return updatedRes;
    }

    await this.participationRepo.update(updatedRes.value);
    this.eventBus.publish({
      eventName: 'ParticipationUpdated',
      occurredAt: new Date().toISOString(),
      payload: updatedRes.value.props,
    });

    return Result.ok(updatedRes.value.props);
  }
}
