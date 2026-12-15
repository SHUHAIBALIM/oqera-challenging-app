import type { IKeyValueStorage } from '../../../shared/infrastructure/LocalStorageAdapter';
import { normalizePhoneDigits } from '../../volunteer/application/VolunteerUseCases';
import type { IParticipationRepository } from '../domain/IParticipationRepository';
import { Participation, type ParticipationProps } from '../domain/Participation';
import { PaymentStatus } from '../domain/PaymentStatus';

const STORAGE_KEY = 'oqera_participations_v6';

const SEED_FIRST_NAMES = [
  'Shihab', 'Fathima', 'Rashid', 'Salmanul', 'Amina', 'Muhammed', 'Naufal', 'Raniya',
  'Ibrahim', 'Safwan', 'Hisham', 'Suhaila', 'Anas', 'Fayis', 'Jaseela', 'Shareef',
  'Afsal', 'Nidha', 'Muneer', 'Zainaba', 'Shafeeq', 'Ramees', 'Haseena', 'Adil',
  'Firoz', 'Nabeel', 'Shameema', 'Basheer', 'Junaid', 'Aysha', 'Sameer', 'Rizwan',
  'Sajida', 'Thoufeeq', 'Irshad', 'Fawaz', 'Nusrath', 'Ashraf', 'Haris', 'Suhail',
  'Mubashir', 'Ziyad', 'Shabana', 'Mansoor', 'Yaseen', 'Niyas', 'Zuhra', 'Kareem',
  'Sabith', 'Rasiya', 'Jamal', 'Anees', 'Lubna', 'Shamseer', 'Rauf', 'Aslam',
  'Hasna', 'Vahid', 'Shakir', 'Muneera', 'Danish', 'Sadiq', 'Hiba', 'Nizam',
  'Farhan', 'Rukhiya', 'Ajmal', 'Shabeer', 'Thasni', 'Bilal', 'Ubaid', 'Fasila',
  'Jafar', 'Noushad', 'Shaima', 'Azhar', 'Kabeer', 'Mufeeda', 'Salim', 'Nazeer',
  'Shifana', 'Ameen', 'Jamsheer', 'Rubeena', 'Latheef', 'Sajid', 'Nafeesa', 'Hashim',
  'Faisal', 'Sahla', 'Yoosuf', 'Musthafa', 'Jasna', 'Arshad', 'Shameer', 'Rafeena',
  'Hameed', 'Savad', 'Anwar', 'Jaleel', 'Farsana', 'Shihad', 'Moidu', 'Hajara',
];

const SEED_SURNAMES = [
  'Kanhangad', 'Nizar', 'Pallikkara', 'Faris', 'Beevi', 'Ashiq', 'Hosdurg', 'K',
  'Kutty', 'Alamippalli', 'Nileshwar', 'M', 'Ajanur', 'Udma', 'P', 'Madikai',
  'Pullur', 'Periye', 'Cheruvathur', 'Padannakkad', 'Mavungal', 'T', 'Bella',
  'Kottachery', 'Kallooravi', 'Manikoth', 'Kovval', 'Balla', 'Chithari', 'Bekal',
];

const SEED_UNITS = [
  { locality: 'Alamippalli', ward: 'Ward 12', panchayat: 'Kanhangad Municipality' },
  { locality: 'Hosdurg', ward: 'Ward 06', panchayat: 'Kanhangad Municipality' },
  { locality: 'Pallikkara', ward: 'Ward 03', panchayat: 'Pallikkara Panchayat' },
  { locality: 'Nileshwar', ward: 'Ward 09', panchayat: 'Nileshwar Municipality' },
  { locality: 'Ajanur', ward: 'Ward 15', panchayat: 'Ajanur Panchayat' },
  { locality: 'Udma', ward: 'Ward 04', panchayat: 'Udma Panchayat' },
  { locality: 'Madikai', ward: 'Ward 07', panchayat: 'Madikai Panchayat' },
  { locality: 'Pullur', ward: 'Ward 11', panchayat: 'Pullur Periye Panchayat' },
  { locality: 'Mavungal', ward: 'Ward 18', panchayat: 'Kanhangad Municipality' },
  { locality: 'Padannakkad', ward: 'Ward 14', panchayat: 'Kanhangad Municipality' },
  { locality: 'Kottachery', ward: 'Ward 10', panchayat: 'Kanhangad Municipality' },
  { locality: 'Bekal', ward: 'Ward 02', panchayat: 'Pallikkara Panchayat' },
  { locality: 'Chithari', ward: 'Ward 08', panchayat: 'Ajanur Panchayat' },
  { locality: 'Cheruvathur', ward: 'Ward 05', panchayat: 'Cheruvathur Panchayat' },
  { locality: 'Periye', ward: 'Ward 13', panchayat: 'Pullur Periye Panchayat' },
];

function buildSeedParticipations(): ParticipationProps[] {
  const now = new Date();
  const todayIso = now.toISOString();
  const yesterdayIso = new Date(now.getTime() - 86400_000).toISOString();

  const entries: ParticipationProps[] = SEED_FIRST_NAMES.map((firstName, idx) => {
    const surname = SEED_SURNAMES[idx % SEED_SURNAMES.length]!;
    const unit = SEED_UNITS[idx % SEED_UNITS.length]!;
    const qty = [40, 25, 20, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1][idx % 13]!;
    const isToday = idx < 100;
    const isPending = idx >= 101;

    return {
      id: `part_seed_khgd_${idx + 1}`,
      challengeId: 'chal-biryani-kanhangad-2026',
      participantName: `${firstName} ${surname}`,
      phoneNumber: `+91 98${String(47000000 + idx * 13579).slice(0, 8)}`,
      quantity: qty,
      amount: qty * 120,
      location: {
        locality: unit.locality,
        ward: unit.ward,
        panchayatOrMunicipality: unit.panchayat,
        district: 'Kasaragod',
        state: 'Kerala',
      },
      paymentMethod: isPending
        ? idx % 2 === 0
          ? 'DIRECT_UPI'
          : 'CASH_VOLUNTEER'
        : 'RAZORPAY_GATEWAY',
      paymentStatus: isPending ? 'PENDING' : 'APPROVED',
      transactionRef: isPending ? `43499911${idx}` : `pay_rzp_KHGD${idx + 1}`,
      isManualEntry: false,
      createdAt: isToday ? todayIso : yesterdayIso,
      updatedAt: isToday ? todayIso : yesterdayIso,
    };
  });

  entries.push({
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
  });

  return entries;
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

  public async findByChallengeAndPhone(
    challengeId: string,
    normalizedPhone: string
  ): Promise<ParticipationProps | null> {
    return (
      this.readAllRaw().find(
        (item) =>
          item.challengeId === challengeId &&
          normalizePhoneDigits(item.phoneNumber) === normalizedPhone
      ) ?? null
    );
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
