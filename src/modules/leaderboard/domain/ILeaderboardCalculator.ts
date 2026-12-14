import type { ParticipationProps } from '../../participation/domain/Participation';
import type { LeaderboardSnapshot } from './LeaderboardEntry';

export interface ILeaderboardCalculator {
  calculate(approvedParticipations: ParticipationProps[], referenceDate?: Date): LeaderboardSnapshot;
}
