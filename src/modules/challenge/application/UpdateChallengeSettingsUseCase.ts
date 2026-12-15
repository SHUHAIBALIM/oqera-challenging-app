import type { IEventBus } from '../../../shared/application/IEventBus';
import type { UseCase } from '../../../shared/application/UseCase';
import { DomainError } from '../../../shared/domain/DomainError';
import { Result } from '../../../shared/domain/Result';
import { Challenge } from '../domain/Challenge';
import type { ChallengeUiTemplateId } from '../domain/ChallengeUiTemplate';
import type { IChallengeRepository } from '../domain/IChallengeRepository';

export interface UpdateChallengeSettingsInput {
  readonly challengeId: string;
  readonly uiTemplate: ChallengeUiTemplateId;
  readonly showTotalAmountCollected: boolean;
}

export class UpdateChallengeSettingsUseCase
  implements UseCase<UpdateChallengeSettingsInput, Result<Challenge>>
{
  public constructor(
    private readonly challengeRepo: IChallengeRepository,
    private readonly eventBus: IEventBus
  ) {}

  public async execute(input: UpdateChallengeSettingsInput): Promise<Result<Challenge>> {
    const existing = await this.challengeRepo.findById(input.challengeId);
    if (!existing) {
      return Result.fail(new DomainError('CHALLENGE_NOT_FOUND', 'Challenge not found.'));
    }

    const updatedRes = Challenge.create({
      ...existing.props,
      uiTemplate: input.uiTemplate,
      showTotalAmountCollected: input.showTotalAmountCollected,
    });
    if (!updatedRes.ok) return updatedRes;

    await this.challengeRepo.update(updatedRes.value);
    this.eventBus.publish({
      eventName: 'ActiveChallengeChanged',
      occurredAt: new Date().toISOString(),
      payload: { challengeId: updatedRes.value.id },
    });

    return updatedRes;
  }
}
