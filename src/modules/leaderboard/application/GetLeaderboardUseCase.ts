import type { UseCase } from '../../../shared/application/UseCase';
import type { IParticipationQueryPort } from '../../participation/domain/IParticipationRepository';
import type { ILeaderboardCalculator } from '../domain/ILeaderboardCalculator';
import type { LeaderboardSnapshot } from '../domain/LeaderboardEntry';

export class GetLeaderboardUseCase implements UseCase<string, LeaderboardSnapshot> {
  public constructor(
    private readonly participationQuery: IParticipationQueryPort,
    private readonly calculator: ILeaderboardCalculator
  ) {}

  public async execute(challengeId: string): Promise<LeaderboardSnapshot> {
    const approved = await this.participationQuery.findApprovedByChallenge(challengeId);
    return this.calculator.calculate(approved, new Date());
  }
}
