import type { IKeyValueStorage } from '../../../shared/infrastructure/LocalStorageAdapter';
import type { IParticipationRepository } from '../domain/IParticipationRepository';
import { Participation, type ParticipationProps } from '../domain/Participation';
import { PaymentStatus } from '../domain/PaymentStatus';

const STORAGE_KEY = 'oqera_participations_v4';

function buildSeedParticipations(): ParticipationProps[] {
  const now = new Date();
  const todayIso = now.toISOString();
  const yesterdayIso = new Date(now.getTime() - 86400_000).toISOString();

  return [
    {
      id: 'part_seed_khgd_1',
      challengeId: 'chal-biryani-kanhangad-2026',
      participantName: 'Shihab Kanhangad',
      phoneNumber: '+91 98955 90610',
      quantity: 25,
      amount: 3000,
      location: {
        locality: 'Alamippalli',
        ward: 'Ward 12',
        panchayatOrMunicipality: 'Kanhangad Municipality',
        district: 'Kasaragod',
        state: 'Kerala',
      },
      paymentMethod: 'RAZORPAY_GATEWAY',
      paymentStatus: 'APPROVED',
      transactionRef: 'pay_rzp_KHGD01',
      isManualEntry: false,
      createdAt: todayIso,
      updatedAt: todayIso,
    },
    {
      id: 'part_seed_khgd_2',
      challengeId: 'chal-biryani-kanhangad-2026',
      participantName: 'Fathima Nizar',
      phoneNumber: '+91 90724 23705',
      quantity: 15,
      amount: 1800,
      location: {
        locality: 'Hosdurg',
        ward: 'Ward 06',
        panchayatOrMunicipality: 'Kanhangad Municipality',
        district: 'Kasaragod',
        state: 'Kerala',
      },
      paymentMethod: 'DIRECT_UPI',
      paymentStatus: 'APPROVED',
      transactionRef: '434918273645',
      isManualEntry: false,
      createdAt: todayIso,
      updatedAt: todayIso,
    },
    {
      id: 'part_seed_khgd_3',
      challengeId: 'chal-biryani-kanhangad-2026',
      participantName: 'Rashid Pallikkara',
      phoneNumber: '+91 99477 71588',
      quantity: 50,
      amount: 6000,
      location: {
        locality: 'Pallikkara',
        ward: 'Ward 03',
        panchayatOrMunicipality: 'Pallikkara Panchayat',
        district: 'Kasaragod',
        state: 'Kerala',
      },
      paymentMethod: 'RAZORPAY_GATEWAY',
      paymentStatus: 'APPROVED',
      transactionRef: 'pay_rzp_KHGD03',
      isManualEntry: false,
      createdAt: yesterdayIso,
      updatedAt: yesterdayIso,
    },
    {
      id: 'part_seed_khgd_4',
      challengeId: 'chal-biryani-kanhangad-2026',
      participantName: 'Salmanul Faris',
      phoneNumber: '+91 98471 33445',
      quantity: 5,
      amount: 600,
      location: {
        locality: 'Nileshwar',
        ward: 'Ward 09',
        panchayatOrMunicipality: 'Nileshwar Municipality',
        district: 'Kasaragod',
        state: 'Kerala',
      },
      paymentMethod: 'DIRECT_UPI',
      paymentStatus: 'PENDING',
      transactionRef: '434999112233',
      isManualEntry: false,
      createdAt: todayIso,
      updatedAt: todayIso,
    },
    {
      id: 'part_seed_khgd_5',
      challengeId: 'chal-biryani-kanhangad-2026',
      participantName: 'Amina Beevi',
      phoneNumber: '+91 94471 77889',
      quantity: 10,
      amount: 1200,
      location: {
        locality: 'Ajanur',
        ward: 'Ward 15',
        panchayatOrMunicipality: 'Ajanur Panchayat',
        district: 'Kasaragod',
        state: 'Kerala',
      },
      paymentMethod: 'CASH_VOLUNTEER',
      paymentStatus: 'PENDING',
      transactionRef: 'CASH-KHGD05',
      isManualEntry: false,
      createdAt: todayIso,
      updatedAt: todayIso,
    },
    {
      id: 'part_seed_tvnr_1',
      challengeId: 'chal-dates-tavanur-2026',
      participantName: 'Muhammed Ashiq',
      phoneNumber: '+91 98470 11223',
      quantity: 20,
      amount: 10000,
      location: {
        locality: 'Tavanur Town',
        ward: 'Ward 04',
        panchayatOrMunicipality: 'Tavanur Panchayat',
        district: 'Malappuram',
        state: 'Kerala',
      },
      paymentMethod: 'RAZORPAY_GATEWAY',
      paymentStatus: 'APPROVED',
      transactionRef: 'pay_rzp_TAV001',
      isManualEntry: false,
      createdAt: todayIso,
      updatedAt: todayIso,
    },
  ];
}

export class LocalStorageParticipationRepository implements IParticipationRepository {
  public constructor(private readonly storage: IKeyValueStorage) {
    this.ensureSeeded();
  }

  private ensureSeeded(): void {
    if (!this.storage.getItem(STORAGE_KEY)) {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(buildSeedParticipations()));
    }
  }

  private readAllRaw(): ParticipationProps[] {
    const raw = this.storage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ParticipationProps[]) : [];
  }

  private writeAllRaw(items: ParticipationProps[]): void {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  public async findByChallenge(
    challengeId: string,
    status?: PaymentStatus
  ): Promise<ParticipationProps[]> {
    return this.readAllRaw().filter(
      (item) => item.challengeId === challengeId && (!status || item.paymentStatus === status)
    );
  }

  public async findApprovedByChallenge(challengeId: string): Promise<ParticipationProps[]> {
    return this.findByChallenge(challengeId, PaymentStatus.APPROVED);
  }

  public async findById(id: string): Promise<Participation | null> {
    const found = this.readAllRaw().find((item) => item.id === id);
    if (!found) return null;
    const res = Participation.create(found);
    return res.ok ? res.value : null;
  }

  public async save(participation: Participation): Promise<void> {
    const items = this.readAllRaw();
    items.push(participation.props);
    this.writeAllRaw(items);
  }

  public async update(participation: Participation): Promise<void> {
    const items = this.readAllRaw();
    const idx = items.findIndex((item) => item.id === participation.id);
    if (idx === -1) return;
    items[idx] = participation.props;
    this.writeAllRaw(items);
  }
}
