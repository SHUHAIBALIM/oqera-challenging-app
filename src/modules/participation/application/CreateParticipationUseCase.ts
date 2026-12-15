import type { IEventBus } from '../../../shared/application/IEventBus';
import type { UseCase } from '../../../shared/application/UseCase';
import { DomainError } from '../../../shared/domain/DomainError';
import { Result } from '../../../shared/domain/Result';
import type { IChallengeRepository } from '../../challenge/domain/IChallengeRepository';
import type { ProcessPaymentUseCase } from '../../payment/application/ProcessPaymentUseCase';
import type { IParticipationRepository } from '../domain/IParticipationRepository';
import { normalizePhoneDigits } from '../../volunteer/application/VolunteerUseCases';
import { Participation } from '../domain/Participation';
import { PaymentStatus } from '../domain/PaymentStatus';
import type { CreateParticipationInput, ParticipationDTO } from './ParticipationDTO';

export class CreateParticipationUseCase
  implements UseCase<CreateParticipationInput, Result<{ participation: ParticipationDTO; message: string }>>
{
  public constructor(
    private readonly challengeRepo: IChallengeRepository,
    private readonly participationRepo: IParticipationRepository,
    private readonly processPayment: ProcessPaymentUseCase,
    private readonly eventBus: IEventBus
  ) {}

  public async execute(
    input: CreateParticipationInput
  ): Promise<Result<{ participation: ParticipationDTO; message: string }>> {
    const challenge = await this.challengeRepo.findById(input.challengeId);
    if (!challenge) {
      return Result.fail(new DomainError('CHALLENGE_NOT_FOUND', 'Selected challenge was not found.'));
    }

    const existingForPhone = await this.participationRepo.findByChallengeAndPhone(
      challenge.id,
      normalizePhoneDigits(input.phoneNumber)
    );
    if (existingForPhone) {
      return Result.fail(
        new DomainError(
          'PARTICIPATION_DUPLICATE_PHONE',
          'This phone number is already registered in this challenge.'
        )
      );
    }

    const { quantity, amount } = challenge.computeContribution(input.quantityOrAmount);

    let paymentStatus: PaymentStatus = PaymentStatus.PENDING;
    let transactionRef = input.paymentProof?.transactionRef;
    let screenshotDataUrl = input.paymentProof?.screenshotDataUrl;
    let message = 'Entry recorded.';

    if (input.isManualEntry) {
      paymentStatus = input.manualStatusOverride ?? PaymentStatus.APPROVED;
      transactionRef = transactionRef || `ADMIN-${Date.now().toString(36).toUpperCase()}`;
      message = `Manual entry saved with status: ${paymentStatus}.`;
    } else {
      const paymentRes = await this.processPayment.execute({
        method: input.paymentMethod,
        request: {
          challengeId: challenge.id,
          amount,
          participantName: input.participantName,
          participantPhone: input.phoneNumber,
          proof: input.paymentProof,
        },
      });

      if (!paymentRes.ok) {
        return paymentRes;
      }

      paymentStatus =
        paymentRes.value.initialStatus === 'APPROVED'
          ? PaymentStatus.APPROVED
          : PaymentStatus.PENDING;
      transactionRef = paymentRes.value.transactionRef;
      screenshotDataUrl = paymentRes.value.screenshotDataUrl;
      message = paymentRes.value.providerMessage;
    }

    const now = new Date().toISOString();
    const entityRes = Participation.create({
      id: `part_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      challengeId: challenge.id,
      participantName: input.participantName,
      phoneNumber: input.phoneNumber,
      quantity,
      amount,
      location: input.location,
      paymentMethod: input.paymentMethod,
      paymentStatus,
      transactionRef,
      screenshotDataUrl,
      isManualEntry: Boolean(input.isManualEntry),
      notes: input.notes,
      createdAt: now,
      updatedAt: now,
    });

    if (!entityRes.ok) {
      return entityRes;
    }

    await this.participationRepo.save(entityRes.value);
    this.eventBus.publish({
      eventName: 'ParticipationCreated',
      occurredAt: now,
      payload: entityRes.value.props,
    });

    return Result.ok({
      participation: entityRes.value.props,
      message,
    });
  }
}
