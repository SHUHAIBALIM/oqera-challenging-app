import type { IEventBus } from '../../../shared/application/IEventBus';
import { DomainError } from '../../../shared/domain/DomainError';
import { Result } from '../../../shared/domain/Result';
import type { IVolunteerRepository } from '../domain/IVolunteerRepository';
import { Volunteer, type VolunteerProps } from '../domain/Volunteer';

export function normalizePhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export interface RegisterVolunteerInput {
  readonly challengeId: string;
  readonly name: string;
  readonly phoneNumber: string;
  readonly ward: string;
  readonly locality: string;
  readonly addedBy: 'SELF' | 'ADMIN';
}

export class RegisterVolunteerUseCase {
  public constructor(
    private readonly volunteerRepo: IVolunteerRepository,
    private readonly eventBus: IEventBus
  ) {}

  public async execute(input: RegisterVolunteerInput): Promise<Result<VolunteerProps>> {
    const norm = normalizePhoneDigits(input.phoneNumber);
    const existing = await this.volunteerRepo.findByChallengeAndPhone(input.challengeId, norm);
    if (existing) {
      return Result.fail(
        new DomainError(
          'VOLUNTEER_ALREADY_EXISTS',
          'This phone number is already registered as a volunteer for this challenge.'
        )
      );
    }

    const now = new Date().toISOString();
    const res = Volunteer.create({
      id: `vol_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      challengeId: input.challengeId,
      name: input.name,
      phoneNumber: input.phoneNumber,
      ward: input.ward,
      locality: input.locality,
      addedBy: input.addedBy,
      createdAt: now,
    });
    if (!res.ok) return res;

    await this.volunteerRepo.save(res.value);
    this.eventBus.publish({
      eventName: 'VolunteerChanged',
      occurredAt: now,
      payload: res.value.props,
    });

    return Result.ok(res.value.props);
  }
}

export class LoginVolunteerUseCase {
  public constructor(private readonly volunteerRepo: IVolunteerRepository) {}

  public async execute(challengeId: string, phoneNumber: string): Promise<Result<VolunteerProps>> {
    const norm = normalizePhoneDigits(phoneNumber);
    if (norm.length < 8) {
      return Result.fail(new DomainError('VOLUNTEER_INVALID_PHONE', 'Enter a valid phone number.'));
    }
    const found = await this.volunteerRepo.findByChallengeAndPhone(challengeId, norm);
    if (!found) {
      return Result.fail(
        new DomainError('VOLUNTEER_NOT_FOUND', 'No volunteer found with this phone number.')
      );
    }
    return Result.ok(found);
  }
}

export class ListVolunteersUseCase {
  public constructor(private readonly volunteerRepo: IVolunteerRepository) {}

  public execute(challengeId: string): Promise<VolunteerProps[]> {
    return this.volunteerRepo.findByChallenge(challengeId);
  }
}

export class RemoveVolunteerUseCase {
  public constructor(
    private readonly volunteerRepo: IVolunteerRepository,
    private readonly eventBus: IEventBus
  ) {}

  public async execute(id: string): Promise<void> {
    await this.volunteerRepo.remove(id);
    this.eventBus.publish({
      eventName: 'VolunteerChanged',
      occurredAt: new Date().toISOString(),
      payload: { id },
    });
  }
}
