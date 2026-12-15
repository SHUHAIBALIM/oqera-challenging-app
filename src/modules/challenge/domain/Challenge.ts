import { Entity } from '../../../shared/domain/Entity';
import { DomainError } from '../../../shared/domain/DomainError';
import { Result } from '../../../shared/domain/Result';
import type { ChallengeType } from './ChallengeType';
import type { ChallengeUiTemplateId } from './ChallengeUiTemplate';

export interface ChallengeProps {
  id: string;
  shortCode: string;
  organizationName: string;
  title: string;
  subtitle: string;
  description: string;
  type: ChallengeType;
  unitLabel: string;
  unitPrice: number;
  targetQuantity: number;
  targetAmount: number;
  upiId: string;
  upiPayeeName: string;
  posterUrl?: string;
  dateRangeLabel?: string;
  uiTemplate: ChallengeUiTemplateId;
  showTotalAmountCollected: boolean;
  isActive: boolean;
  endsAt: string;
}

export interface ChallengeProgressSnapshot {
  targetAmount: number;
  collectedAmount: number;
  remainingAmount: number;
  targetQuantity: number;
  reachedQuantity: number;
  remainingQuantity: number;
  participantCount: number;
  percentageComplete: number;
}

export class Challenge extends Entity<string> {
  public readonly props: ChallengeProps;

  private constructor(props: ChallengeProps) {
    super(props.id);
    this.props = props;
  }

  public static create(props: ChallengeProps): Result<Challenge> {
    if (!/^[a-z0-9]{4,5}$/i.test(props.shortCode.trim())) {
      return Result.fail(
        new DomainError('CHALLENGE_INVALID_SHORT_CODE', 'Short link code must be 4-5 alphanumeric characters.')
      );
    }
    if (!props.title.trim()) {
      return Result.fail(new DomainError('CHALLENGE_INVALID_TITLE', 'Challenge title is required.'));
    }
    if (props.targetAmount <= 0) {
      return Result.fail(new DomainError('CHALLENGE_INVALID_TARGET', 'Target amount must be positive.'));
    }
    if (props.type === 'QUANTITY_BASED' && props.unitPrice <= 0) {
      return Result.fail(new DomainError('CHALLENGE_INVALID_UNIT_PRICE', 'Unit price must be positive for quantity-based challenges.'));
    }
    return Result.ok(new Challenge(props));
  }

  public computeContribution(quantityOrAmount: number): { quantity: number; amount: number } {
    if (this.props.type === 'QUANTITY_BASED') {
      const quantity = Math.max(1, Math.floor(quantityOrAmount));
      return {
        quantity,
        amount: quantity * this.props.unitPrice,
      };
    }

    const amount = Math.max(1, Math.round(quantityOrAmount));
    return {
      quantity: 1,
      amount,
    };
  }

  public computeProgress(
    approvedAmount: number,
    approvedQuantity: number,
    participantCount: number
  ): ChallengeProgressSnapshot {
    const remainingAmount = Math.max(0, this.props.targetAmount - approvedAmount);
    const remainingQuantity = Math.max(0, this.props.targetQuantity - approvedQuantity);
    const percentageComplete = Math.min(
      100,
      Math.round((approvedAmount / this.props.targetAmount) * 1000) / 10
    );

    return {
      targetAmount: this.props.targetAmount,
      collectedAmount: approvedAmount,
      remainingAmount,
      targetQuantity: this.props.targetQuantity,
      reachedQuantity: approvedQuantity,
      remainingQuantity,
      participantCount,
      percentageComplete,
    };
  }
}
