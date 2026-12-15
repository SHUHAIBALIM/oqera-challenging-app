import type { IKeyValueStorage } from '../../../shared/infrastructure/LocalStorageAdapter';
import { Challenge, type ChallengeProps } from '../domain/Challenge';
import type { IChallengeRepository } from '../domain/IChallengeRepository';

const STORAGE_KEY = 'oqera_challenges_v5';

const SEED_CHALLENGES: ChallengeProps[] = [
  {
    id: 'chal-biryani-kanhangad-2026',
    shortCode: 'khgd1',
    organizationName: 'SSF കാഞ്ഞങ്ങാട് ഡിവിഷൻ',
    title: 'ബിരിയാണി ചലഞ്ച്',
    subtitle: 'Single Pack ₹120  •  Family Pack (5) ₹600',
    description: 'SSF Kanhangad Division Fund Drive',
    type: 'QUANTITY_BASED',
    unitLabel: 'Packs',
    unitPrice: 120,
    targetQuantity: 2500,
    targetAmount: 300000,
    upiId: '8606661657@okbizaxis',
    upiPayeeName: 'SSF Kanhangad Division',
    posterUrl: '/posters/kanhangad-biryani-challenge.jpg',
    dateRangeLabel: '2026 ആഗസ്റ്റ് 20 വ്യാഴം',
    uiTemplate: 'MINIMAL_LIGHT',
    showTotalAmountCollected: true,
    isActive: true,
    endsAt: '2026-08-20T23:59:59Z',
  },
  {
    id: 'chal-dates-tavanur-2026',
    shortCode: 'tvnr1',
    organizationName: 'msf തവനൂർ നിയോജക മണ്ഡലം',
    title: 'ഈത്തപ്പഴ ചലഞ്ച് 2026',
    subtitle: '1 Pack സുക്കരി ഈത്തപ്പഴം — ₹500',
    description: 'തവനൂരിലെ വിദ്യാർത്ഥി മുന്നേറ്റത്തിന് കരുത്ത് പകരാം',
    type: 'QUANTITY_BASED',
    unitLabel: 'Packs',
    unitPrice: 500,
    targetQuantity: 1000,
    targetAmount: 500000,
    upiId: 'msftavanur@okicici',
    upiPayeeName: 'MSF Tavanur Constituency',
    posterUrl: '/posters/tavanur-dates-challenge.jpg',
    dateRangeLabel: 'Jan 05 – Feb 15, 2026',
    uiTemplate: 'ROYAL_MAROON',
    showTotalAmountCollected: true,
    isActive: false,
    endsAt: '2026-02-15T23:59:59Z',
  },
  {
    id: 'chal-biryani-2026',
    shortCode: 'biry2',
    organizationName: 'Al-Noor Welfare Trust',
    title: 'Community Biryani Drive',
    subtitle: '1 Packet Biryani — ₹150',
    description: 'Community meal drive',
    type: 'QUANTITY_BASED',
    unitLabel: 'Packets',
    unitPrice: 150,
    targetQuantity: 2000,
    targetAmount: 300000,
    upiId: 'alnoor.welfare@okicici',
    upiPayeeName: 'Al-Noor Welfare Trust',
    dateRangeLabel: 'Dec 2026',
    uiTemplate: 'CHARCOAL_LIME',
    showTotalAmountCollected: true,
    isActive: false,
    endsAt: '2026-12-31T23:59:59Z',
  },
  {
    id: 'chal-medical-fund-2026',
    shortCode: 'medf3',
    organizationName: 'OQERA Care Foundation',
    title: 'Medical Relief Fund',
    subtitle: 'Direct Fund Collection',
    description: 'Emergency patient support',
    type: 'DIRECT_FUND',
    unitLabel: 'INR',
    unitPrice: 1,
    targetQuantity: 500000,
    targetAmount: 500000,
    upiId: 'oqera.care@okhdfcbank',
    upiPayeeName: 'OQERA Care Foundation',
    dateRangeLabel: 'Jan 2027',
    uiTemplate: 'OCEAN_INDIGO',
    showTotalAmountCollected: false,
    isActive: false,
    endsAt: '2027-01-15T23:59:59Z',
  },
];

export class LocalStorageChallengeRepository implements IChallengeRepository {
  public constructor(private readonly storage: IKeyValueStorage) {
    this.ensureSeeded();
  }

  private ensureSeeded(): void {
    if (!this.storage.getItem(STORAGE_KEY)) {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(SEED_CHALLENGES));
    }
  }

  private readAllRaw(): ChallengeProps[] {
    const raw = this.storage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ChallengeProps[]) : SEED_CHALLENGES;
  }

  private writeAllRaw(items: ChallengeProps[]): void {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  public async findAll(): Promise<Challenge[]> {
    return this.readAllRaw()
      .map((item) => Challenge.create(item))
      .filter((res): res is { ok: true; value: Challenge } => res.ok)
      .map((res) => res.value);
  }

  public async findById(id: string): Promise<Challenge | null> {
    const all = await this.findAll();
    return all.find((c) => c.id === id) ?? null;
  }

  public async findByShortCode(shortCode: string): Promise<Challenge | null> {
    const normalized = shortCode.trim().toLowerCase();
    const all = await this.findAll();
    return all.find((c) => c.props.shortCode.toLowerCase() === normalized) ?? null;
  }

  public async findActive(): Promise<Challenge | null> {
    const all = await this.findAll();
    return all.find((c) => c.props.isActive) ?? all[0] ?? null;
  }

  public async setActive(challengeId: string): Promise<void> {
    const updated = this.readAllRaw().map((item) => ({
      ...item,
      isActive: item.id === challengeId,
    }));
    this.writeAllRaw(updated);
  }

  public async save(challenge: Challenge): Promise<void> {
    const items = this.readAllRaw();
    const next = challenge.props.isActive
      ? items.map((i) => ({ ...i, isActive: false }))
      : items;
    next.push(challenge.props);
    this.writeAllRaw(next);
  }

  public async update(challenge: Challenge): Promise<void> {
    const items = this.readAllRaw();
    const updated = items.map((item) =>
      item.id === challenge.id ? challenge.props : item
    );
    this.writeAllRaw(updated);
  }
}
