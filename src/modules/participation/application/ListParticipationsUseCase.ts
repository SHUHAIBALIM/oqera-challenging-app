import type { UseCase } from '../../../shared/application/UseCase';
import type { IParticipationQueryPort } from '../domain/IParticipationRepository';
import type { PaymentStatus } from '../domain/PaymentStatus';
import type { ParticipationDTO } from './ParticipationDTO';

export interface ListParticipationsInput {
  readonly challengeId: string;
  readonly status?: PaymentStatus;
}

export class ListParticipationsUseCase
  implements UseCase<ListParticipationsInput, ParticipationDTO[]>
{
  public constructor(private readonly participationQuery: IParticipationQueryPort) {}

  public async execute(input: ListParticipationsInput): Promise<ParticipationDTO[]> {
    const rows = await this.participationQuery.findByChallenge(input.challengeId, input.status);
    return [...rows].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}
