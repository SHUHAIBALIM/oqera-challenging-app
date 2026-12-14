import type { PaymentMethod } from '../../payment/domain/PaymentMethod';
import type { PaymentProof } from '../../payment/domain/PaymentProof';
import type { LocationProps } from '../domain/Location';
import type { ParticipationProps } from '../domain/Participation';
import type { PaymentStatus } from '../domain/PaymentStatus';

export interface CreateParticipationInput {
  challengeId: string;
  participantName: string;
  phoneNumber: string;
  quantityOrAmount: number;
  location: LocationProps;
  paymentMethod: PaymentMethod;
  paymentProof?: PaymentProof;
  isManualEntry?: boolean;
  manualStatusOverride?: PaymentStatus;
  notes?: string;
}

export interface UpdateParticipationInput {
  id: string;
  participantName: string;
  phoneNumber: string;
  quantityOrAmount: number;
  location: LocationProps;
  paymentStatus: PaymentStatus;
  notes?: string;
}

export interface ReviewPaymentInput {
  participationId: string;
  decision: 'APPROVE' | 'REJECT';
}

export type ParticipationDTO = ParticipationProps;
