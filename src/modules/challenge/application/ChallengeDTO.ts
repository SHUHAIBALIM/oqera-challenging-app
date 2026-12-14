import type { ChallengeProgressSnapshot } from '../domain/Challenge';
import type { ChallengeType } from '../domain/ChallengeType';

export interface ChallengeDTO {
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
  isActive: boolean;
  endsAt: string;
  progress: ChallengeProgressSnapshot;
}
