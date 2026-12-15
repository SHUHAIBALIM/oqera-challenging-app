import type { Participation, ParticipationProps } from './Participation';
import type { PaymentStatus } from './PaymentStatus';

export interface IParticipationQueryPort {
  findByChallenge(challengeId: string, status?: PaymentStatus): Promise<ParticipationProps[]>;
  findApprovedByChallenge(challengeId: string): Promise<ParticipationProps[]>;
  findByChallengeAndPhone(challengeId: string, normalizedPhone: string): Promise<ParticipationProps | null>;
  findById(id: string): Promise<Participation | null>;
}

export interface IParticipationCommandPort {
  save(participation: Participation): Promise<void>;
  update(participation: Participation): Promise<void>;
}

export interface IParticipationRepository extends IParticipationQueryPort, IParticipationCommandPort {}
