import { DomainError } from '../../../shared/domain/DomainError';
import { Result } from '../../../shared/domain/Result';
import { normalizePhoneDigits } from '../../volunteer/application/VolunteerUseCases';
import type { IParticipationQueryPort } from '../domain/IParticipationRepository';
import type { ParticipationProps } from '../domain/Participation';

export interface PhoneCheckResult {
  readonly normalizedPhone: string;
  readonly existingEntry: ParticipationProps | null;
}

export class CheckPhoneParticipationUseCase {
  public constructor(private readonly participationQuery: IParticipationQueryPort) {}

  public async execute(challengeId: string, phoneNumber: string): Promise<Result<PhoneCheckResult>> {
    if (!/^\+?[0-9\s-]{8,15}$/.test(phoneNumber.trim())) {
      return Result.fail(new DomainError('INVALID_PHONE', 'Enter a valid 8-15 digit phone number.'));
    }

    const normalizedPhone = normalizePhoneDigits(phoneNumber);
    const existingEntry = await this.participationQuery.findByChallengeAndPhone(
      challengeId,
      normalizedPhone
    );

    return Result.ok({ normalizedPhone, existingEntry });
  }
}
