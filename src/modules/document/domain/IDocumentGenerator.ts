import type { ChallengeDTO } from '../../challenge/application/ChallengeDTO';
import type { ParticipationDTO } from '../../participation/application/ParticipationDTO';

export interface IDocumentGenerator {
  generateReceiptDataUrl(
    challenge: ChallengeDTO,
    participation: ParticipationDTO
  ): Promise<string>;
  generateParticipationPosterDataUrl(
    challenge: ChallengeDTO,
    participation: ParticipationDTO,
    photoDataUrl?: string
  ): Promise<string>;
}
