import type { ChallengeDTO } from '../../challenge/application/ChallengeDTO';
import type { ParticipationDTO } from '../../participation/application/ParticipationDTO';
import type { DocumentTemplate } from './DocumentTemplate';

export interface IDocumentGenerator {
  generateReceiptDataUrl(
    challenge: ChallengeDTO,
    participation: ParticipationDTO,
    template?: DocumentTemplate | null
  ): Promise<string>;
  generateParticipationPosterDataUrl(
    challenge: ChallengeDTO,
    participation: ParticipationDTO,
    photoDataUrl?: string,
    template?: DocumentTemplate | null
  ): Promise<string>;
}
