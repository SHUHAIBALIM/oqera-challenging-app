import { DomainError } from '../../../shared/domain/DomainError';
import { Entity } from '../../../shared/domain/Entity';
import { Result } from '../../../shared/domain/Result';
import type { PaymentMethod } from '../../payment/domain/PaymentMethod';
import { Location, type LocationProps } from './Location';
import { PaymentStatus } from './PaymentStatus';

export interface ParticipationProps {
  id: string;
  challengeId: string;
  participantName: string;
  phoneNumber: string;
  quantity: number;
  amount: number;
  location: LocationProps;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  transactionRef?: string;
  screenshotDataUrl?: string;
  isManualEntry: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export class Participation extends Entity<string> {
  public readonly props: ParticipationProps;

  private constructor(props: ParticipationProps) {
    super(props.id);
    this.props = props;
  }

  public static create(props: ParticipationProps): Result<Participation> {
    if (!props.participantName.trim()) {
      return Result.fail(new DomainError('PARTICIPANT_NAME_REQUIRED', 'Participant name is required.'));
    }
    if (!/^\+?[0-9\s-]{8,15}$/.test(props.phoneNumber.trim())) {
      return Result.fail(new DomainError('PARTICIPANT_INVALID_PHONE', 'Valid phone number is required.'));
    }
    if (props.quantity <= 0 || props.amount <= 0) {
      return Result.fail(new DomainError('PARTICIPANT_INVALID_AMOUNT', 'Quantity and amount must be positive.'));
    }
    const locationRes = Location.create(props.location);
    if (!locationRes.ok) {
      return locationRes;
    }

    return Result.ok(
      new Participation({
        ...props,
        participantName: props.participantName.trim(),
        phoneNumber: props.phoneNumber.trim(),
        location: locationRes.value.props,
      })
    );
  }

  public approve(): Participation {
    return new Participation({
      ...this.props,
      paymentStatus: PaymentStatus.APPROVED,
      updatedAt: new Date().toISOString(),
    });
  }

  public reject(): Participation {
    return new Participation({
      ...this.props,
      paymentStatus: PaymentStatus.REJECTED,
      updatedAt: new Date().toISOString(),
    });
  }

  public updateDetails(
    updates: Partial<
      Pick<
        ParticipationProps,
        'participantName' | 'phoneNumber' | 'quantity' | 'amount' | 'location' | 'paymentStatus' | 'notes'
      >
    >
  ): Result<Participation> {
    return Participation.create({
      ...this.props,
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  }
}
