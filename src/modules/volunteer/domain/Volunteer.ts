import { DomainError } from '../../../shared/domain/DomainError';
import { Entity } from '../../../shared/domain/Entity';
import { Result } from '../../../shared/domain/Result';

export interface VolunteerProps {
  readonly id: string;
  readonly challengeId: string;
  readonly name: string;
  readonly phoneNumber: string;
  readonly ward: string;
  readonly locality: string;
  readonly addedBy: 'SELF' | 'ADMIN';
  readonly createdAt: string;
}

export class Volunteer extends Entity<string> {
  public readonly props: VolunteerProps;

  private constructor(props: VolunteerProps) {
    super(props.id);
    this.props = props;
  }

  public static create(props: VolunteerProps): Result<Volunteer> {
    if (!props.name.trim()) {
      return Result.fail(new DomainError('VOLUNTEER_NAME_REQUIRED', 'Volunteer name is required.'));
    }
    if (!/^\+?[0-9\s-]{8,15}$/.test(props.phoneNumber.trim())) {
      return Result.fail(new DomainError('VOLUNTEER_INVALID_PHONE', 'Valid phone number is required.'));
    }
    if (!props.ward.trim() || !props.locality.trim()) {
      return Result.fail(new DomainError('VOLUNTEER_LOCATION_REQUIRED', 'Ward and Locality are required.'));
    }
    return Result.ok(
      new Volunteer({
        ...props,
        name: props.name.trim(),
        phoneNumber: props.phoneNumber.trim(),
        ward: props.ward.trim(),
        locality: props.locality.trim(),
      })
    );
  }
}
