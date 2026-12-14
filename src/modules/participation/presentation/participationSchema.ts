import { z } from 'zod';
import { PaymentMethod } from '../../payment/domain/PaymentMethod';

export const participationFormSchema = z.object({
  participantName: z.string().trim().min(2, 'Name must be at least 2 characters'),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{8,15}$/, 'Enter a valid 8-15 digit phone number'),
  quantityOrAmount: z.coerce.number().positive('Must be greater than 0'),
  locality: z.string().trim().min(2, 'Locality is required'),
  ward: z.string().trim().min(1, 'Ward is required'),
  panchayatOrMunicipality: z.string().trim().min(2, 'Panchayat / Municipality is required'),
  district: z.string().trim().min(2, 'District is required'),
  state: z.string().trim().min(2, 'State is required'),
  paymentMethod: z.enum([
    PaymentMethod.RAZORPAY_GATEWAY,
    PaymentMethod.DIRECT_UPI,
    PaymentMethod.CASH_VOLUNTEER,
  ]),
  notes: z.string().optional(),
});

export type ParticipationFormValues = z.infer<typeof participationFormSchema>;
