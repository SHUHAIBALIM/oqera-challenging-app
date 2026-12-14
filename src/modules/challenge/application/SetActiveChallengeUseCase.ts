import type { IEventBus } from '../../../shared/application/IEventBus';
import type { UseCase } from '../../../shared/application/UseCase';
import { DomainError } from '../../../shared/domain/DomainError';
import { Result } from '../../../shared/domain/Result';
import type { IChallengeRepository } from '../domain/IChallengeRepository';

export class SetActiveChallengeUseCase implements UseCase<string, Result<void>> {
  public constructor(
    private readonly challengeRepo: IChallengeRepository,
    private readonly eventBus: IEventBus
  ) {}

  public async execute(challengeId: string): Promise<Result<void>> {
    const target = await this.challengeRepo.findById(challengeId);
    if (!target) {
      return Result.fail(new DomainError('CHALLENGE_NOT_FOUND', 'Challenge not found.'));
    }

    await this.challengeRepo.setActive(challengeId);
    this.eventBus.publish({
      eventName: 'ActiveChallengeChanged',
      occurredAt: new Date().toISOString(),
      payload: { challengeId, shortCode: target.props.shortCode },
    });

    return Result.ok(undefined);
  }
}
