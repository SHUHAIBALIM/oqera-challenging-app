import type { IEventBus } from '../../../shared/application/IEventBus';
import type { UseCase } from '../../../shared/application/UseCase';
import { DomainError } from '../../../shared/domain/DomainError';
import { Result } from '../../../shared/domain/Result';
import { Challenge } from '../domain/Challenge';
import type { ChallengeType } from '../domain/ChallengeType';
import type { ChallengeUiTemplateId } from '../domain/ChallengeUiTemplate';
import type { IChallengeRepository } from '../domain/IChallengeRepository';

export interface CreateChallengeInput {
  readonly shortCode: string;
  readonly organizationName: string;
  readonly title: string;
  readonly subtitle: string;
  readonly type: ChallengeType;
  readonly unitLabel: string;
  readonly unitPrice: number;
  readonly targetQuantity: number;
  readonly targetAmount: number;
  readonly upiId: string;
  readonly upiPayeeName: string;
  readonly posterUrl?: string;
  readonly dateRangeLabel?: string;
  readonly uiTemplate: ChallengeUiTemplateId;
  readonly showTotalAmountCollected: boolean;
  readonly makeActive: boolean;
}

export class CreateChallengeUseCase implements UseCase<CreateChallengeInput, Result<Challenge>> {
  public constructor(
    private readonly challengeRepo: IChallengeRepository,
    private readonly eventBus: IEventBus
  ) {}

  public async execute(input: CreateChallengeInput): Promise<Result<Challenge>> {
    const code = input.shortCode.trim().toLowerCase();
    const existing = await this.challengeRepo.findByShortCode(code);
    if (existing) {
      return Result.fail(
        new DomainError('CHALLENGE_DUPLICATE_SHORT_CODE', `Short link /${code} is already in use.`)
      );
    }

    const res = Challenge.create({
      id: `chal_${Date.now().toString(36)}`,
      shortCode: code,
      organizationName: input.organizationName.trim(),
      title: input.title.trim(),
      subtitle: input.subtitle.trim(),
      description: input.subtitle.trim(),
      type: input.type,
      unitLabel: input.unitLabel.trim() || 'Units',
      unitPrice: input.type === 'DIRECT_FUND' ? 1 : input.unitPrice,
      targetQuantity: input.targetQuantity,
      targetAmount: input.targetAmount,
      upiId: input.upiId.trim(),
      upiPayeeName: input.upiPayeeName.trim(),
      posterUrl: input.posterUrl,
      dateRangeLabel: input.dateRangeLabel?.trim(),
      uiTemplate: input.uiTemplate,
      showTotalAmountCollected: input.showTotalAmountCollected,
      isActive: input.makeActive,
      endsAt: new Date(Date.now() + 30 * 86400_000).toISOString(),
    });

    if (!res.ok) return res;

    await this.challengeRepo.save(res.value);
    this.eventBus.publish({
      eventName: 'ActiveChallengeChanged',
      occurredAt: new Date().toISOString(),
      payload: { challengeId: res.value.id },
    });

    return res;
  }
}
