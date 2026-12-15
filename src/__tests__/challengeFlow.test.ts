import { describe, expect, it } from 'vitest';
import { createAppContainer } from '../shared/infrastructure/di/Container';
import { SafeStorageAdapter } from '../shared/infrastructure/LocalStorageAdapter';
import { PaymentMethod } from '../modules/payment/domain/PaymentMethod';
import { PaymentStatus } from '../modules/participation/domain/PaymentStatus';

describe('OQERA ChallengePulse Clean Architecture Flow', () => {
  it('auto-approves Razorpay payments and updates live progress and leaderboard', async () => {
    const container = createAppContainer(new SafeStorageAdapter());
    const before = (await container.getChallenges.execute()).find(
      (c) => c.id === 'chal-biryani-2026'
    )!;

    const res = await container.createParticipation.execute({
      challengeId: 'chal-biryani-2026',
      participantName: 'Test Donor',
      phoneNumber: '+91 98765 43210',
      quantityOrAmount: 10,
      location: {
        locality: 'West Hill',
        ward: 'Ward 01',
        panchayatOrMunicipality: 'Kozhikode Corporation',
        district: 'Kozhikode',
        state: 'Kerala',
      },
      paymentMethod: PaymentMethod.RAZORPAY_GATEWAY,
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.participation.paymentStatus).toBe(PaymentStatus.APPROVED);
    expect(res.value.participation.amount).toBe(1500);

    const after = (await container.getChallenges.execute()).find(
      (c) => c.id === 'chal-biryani-2026'
    )!;
    expect(after.progress.collectedAmount).toBe(before.progress.collectedAmount + 1500);
    expect(after.progress.reachedQuantity).toBe(before.progress.reachedQuantity + 10);
  });

  it('requires UTR or screenshot for Direct UPI and keeps it PENDING until admin approves', async () => {
    const container = createAppContainer(new SafeStorageAdapter());

    const invalidUpi = await container.createParticipation.execute({
      challengeId: 'chal-biryani-2026',
      participantName: 'UPI Donor',
      phoneNumber: '9876543211',
      quantityOrAmount: 4,
      location: {
        locality: 'Beypore',
        ward: 'Ward 20',
        panchayatOrMunicipality: 'Kozhikode Corporation',
        district: 'Kozhikode',
        state: 'Kerala',
      },
      paymentMethod: PaymentMethod.DIRECT_UPI,
    });
    expect(invalidUpi.ok).toBe(false);

    const before = (await container.getChallenges.execute()).find(
      (c) => c.id === 'chal-biryani-2026'
    )!;

    const validUpi = await container.createParticipation.execute({
      challengeId: 'chal-biryani-2026',
      participantName: 'UPI Donor',
      phoneNumber: '9876543211',
      quantityOrAmount: 4,
      location: {
        locality: 'Beypore',
        ward: 'Ward 20',
        panchayatOrMunicipality: 'Kozhikode Corporation',
        district: 'Kozhikode',
        state: 'Kerala',
      },
      paymentMethod: PaymentMethod.DIRECT_UPI,
      paymentProof: { transactionRef: 'UTR9988776655' },
    });

    expect(validUpi.ok).toBe(true);
    if (!validUpi.ok) return;
    expect(validUpi.value.participation.paymentStatus).toBe(PaymentStatus.PENDING);

    const duringPending = (await container.getChallenges.execute()).find(
      (c) => c.id === 'chal-biryani-2026'
    )!;
    expect(duringPending.progress.collectedAmount).toBe(before.progress.collectedAmount);

    const approved = await container.reviewPayment.execute({
      participationId: validUpi.value.participation.id,
      decision: 'APPROVE',
    });
    expect(approved.ok).toBe(true);

    const afterApproval = (await container.getChallenges.execute()).find(
      (c) => c.id === 'chal-biryani-2026'
    )!;
    expect(afterApproval.progress.collectedAmount).toBe(before.progress.collectedAmount + 600);
  });

  it('enforces a single active challenge and resolves challenges by 4-5 char short link', async () => {
    const container = createAppContainer(new SafeStorageAdapter());

    const byCode = await container.getChallenges.getByShortCodeOrActive('biry2');
    expect(byCode?.id).toBe('chal-biryani-2026');

    const switchRes = await container.setActiveChallenge.execute('chal-biryani-2026');
    expect(switchRes.ok).toBe(true);

    const all = await container.getChallenges.execute();
    const activeOnes = all.filter((c) => c.isActive);
    expect(activeOnes).toHaveLength(1);
    expect(activeOnes[0]?.id).toBe('chal-biryani-2026');
  });

  it('prevents duplicate phone numbers within the same challenge while allowing across different challenges', async () => {
    const container = createAppContainer(new SafeStorageAdapter());

    const first = await container.createParticipation.execute({
      challengeId: 'chal-biryani-2026',
      participantName: 'Unique User',
      phoneNumber: '+91 98950 12345',
      quantityOrAmount: 2,
      location: {
        locality: 'Kottuli',
        ward: 'Ward 01',
        panchayatOrMunicipality: 'Kozhikode Corp',
        district: 'Kozhikode',
        state: 'Kerala',
      },
      paymentMethod: PaymentMethod.RAZORPAY_GATEWAY,
    });
    expect(first.ok).toBe(true);

    const checkSame = await container.checkPhoneParticipation.execute(
      'chal-biryani-2026',
      '9895012345'
    );
    expect(checkSame.ok).toBe(true);
    if (checkSame.ok) {
      expect(checkSame.value.existingEntry).not.toBeNull();
    }

    const dupSame = await container.createParticipation.execute({
      challengeId: 'chal-biryani-2026',
      participantName: 'Unique User',
      phoneNumber: '9895012345',
      quantityOrAmount: 3,
      location: {
        locality: 'Kottuli',
        ward: 'Ward 01',
        panchayatOrMunicipality: 'Kozhikode Corp',
        district: 'Kozhikode',
        state: 'Kerala',
      },
      paymentMethod: PaymentMethod.RAZORPAY_GATEWAY,
    });
    expect(dupSame.ok).toBe(false);

    const diffChallenge = await container.createParticipation.execute({
      challengeId: 'chal-dates-tavanur-2026',
      participantName: 'Unique User',
      phoneNumber: '9895012345',
      quantityOrAmount: 1,
      location: {
        locality: 'Tavanur',
        ward: 'Ward 04',
        panchayatOrMunicipality: 'Tavanur Panchayat',
        district: 'Malappuram',
        state: 'Kerala',
      },
      paymentMethod: PaymentMethod.RAZORPAY_GATEWAY,
    });
    expect(diffChallenge.ok).toBe(true);
  });

  it('allows Super Admin to create a challenge with UI template and hidden total amount', async () => {
    const container = createAppContainer(new SafeStorageAdapter());
    const res = await container.createChallenge.execute({
      shortCode: 'new99',
      organizationName: 'Test Org',
      title: 'Winter Blanket Drive',
      subtitle: '1 Blanket ₹300',
      type: 'QUANTITY_BASED',
      unitLabel: 'Blankets',
      unitPrice: 300,
      targetQuantity: 500,
      targetAmount: 150000,
      upiId: 'test@okicici',
      upiPayeeName: 'Test Org',
      uiTemplate: 'OCEAN_INDIGO',
      showTotalAmountCollected: false,
      makeActive: true,
    });

    expect(res.ok).toBe(true);
    const active = await container.getChallenges.getByShortCodeOrActive('new99');
    expect(active?.uiTemplate).toBe('OCEAN_INDIGO');
    expect(active?.showTotalAmountCollected).toBe(false);
  });
});
