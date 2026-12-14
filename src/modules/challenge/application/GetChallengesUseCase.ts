import type { UseCase } from '../../../shared/application/UseCase';
import type { IParticipationQueryPort } from '../../participation/domain/IParticipationRepository';
import type { Challenge } from '../domain/Challenge';
import type { IChallengeRepository } from '../domain/IChallengeRepository';
import type { ChallengeDTO } from './ChallengeDTO';

export class GetChallengesUseCase implements UseCase<void, ChallengeDTO[]> {
  public constructor(
    private readonly challengeRepo: IChallengeRepository,
    private readonly participationQuery: IParticipationQueryPort
  ) {}

  public async execute(): Promise<ChallengeDTO[]> {
    const challenges = await this.challengeRepo.findAll();
    const results: ChallengeDTO[] = [];

    for (const challenge of challenges) {
      results.push(await this.toDTO(challenge));
    }

    return results;
  }

  public async getByShortCodeOrActive(shortCode?: string): Promise<ChallengeDTO | null> {
    const normalized = shortCode?.trim().toLowerCase();
    const challenge = normalized
      ? await this.challengeRepo.findByShortCode(normalized)
      : await this.challengeRepo.findActive();

    const resolved = challenge ?? (await this.challengeRepo.findActive());
    if (!resolved) return null;
    return this.toDTO(resolved);
  }

  private async toDTO(challenge: Challenge): Promise<ChallengeDTO> {
    const approved = await this.participationQuery.findApprovedByChallenge(challenge.id);
    const totalAmount = approved.reduce((sum, item) => sum + item.amount, 0);
    const totalQuantity = approved.reduce((sum, item) => sum + item.quantity, 0);
    const progress = challenge.computeProgress(totalAmount, totalQuantity, approved.length);

    return {
      ...challenge.props,
      progress,
    };
  }
}
