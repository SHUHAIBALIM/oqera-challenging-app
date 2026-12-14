import { DomainError } from '../../../shared/domain/DomainError';
import { Result } from '../../../shared/domain/Result';

export interface LocationProps {
  readonly locality: string;
  readonly ward: string;
  readonly panchayatOrMunicipality: string;
  readonly district: string;
  readonly state: string;
}

export class Location {
  public readonly props: LocationProps;

  private constructor(props: LocationProps) {
    this.props = props;
  }

  public static create(props: LocationProps): Result<Location> {
    if (!props.locality.trim() || !props.ward.trim() || !props.panchayatOrMunicipality.trim()) {
      return Result.fail(
        new DomainError('LOCATION_INCOMPLETE', 'Locality, Ward, and Panchayat/Municipality are required.')
      );
    }
    if (!props.district.trim() || !props.state.trim()) {
      return Result.fail(new DomainError('LOCATION_REGION_MISSING', 'District and State are required.'));
    }
    return Result.ok(
      new Location({
        locality: props.locality.trim(),
        ward: props.ward.trim(),
        panchayatOrMunicipality: props.panchayatOrMunicipality.trim(),
        district: props.district.trim(),
        state: props.state.trim(),
      })
    );
  }

  public get unitKey(): string {
    return `${this.props.ward} • ${this.props.locality}`;
  }
}
