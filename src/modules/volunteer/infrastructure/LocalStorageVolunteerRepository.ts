import type { IKeyValueStorage } from '../../../shared/infrastructure/LocalStorageAdapter';
import { normalizePhoneDigits } from '../application/VolunteerUseCases';
import type { IVolunteerRepository } from '../domain/IVolunteerRepository';
import type { Volunteer, VolunteerProps } from '../domain/Volunteer';

const STORAGE_KEY = 'oqera_volunteers_v1';

const SEED_VOLUNTEERS: VolunteerProps[] = [
  {
    id: 'vol_seed_1',
    challengeId: 'chal-biryani-kanhangad-2026',
    name: 'Rashid Kanhangad',
    phoneNumber: '+91 98955 90610',
    ward: 'Ward 12',
    locality: 'Alamippalli',
    addedBy: 'ADMIN',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'vol_seed_2',
    challengeId: 'chal-biryani-kanhangad-2026',
    name: 'Naufal Hosdurg',
    phoneNumber: '+91 90724 23705',
    ward: 'Ward 06',
    locality: 'Hosdurg',
    addedBy: 'SELF',
    createdAt: new Date().toISOString(),
  },
];

export class LocalStorageVolunteerRepository implements IVolunteerRepository {
  public constructor(private readonly storage: IKeyValueStorage) {
    this.ensureSeeded();
  }

  private ensureSeeded(): void {
    if (!this.storage.getItem(STORAGE_KEY)) {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(SEED_VOLUNTEERS));
    }
  }

  private readAll(): VolunteerProps[] {
    const raw = this.storage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as VolunteerProps[]) : [];
  }

  private writeAll(items: VolunteerProps[]): void {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  public async findByChallenge(challengeId: string): Promise<VolunteerProps[]> {
    return this.readAll().filter((v) => v.challengeId === challengeId);
  }

  public async findByChallengeAndPhone(
    challengeId: string,
    normalizedPhone: string
  ): Promise<VolunteerProps | null> {
    return (
      this.readAll().find(
        (v) =>
          v.challengeId === challengeId &&
          normalizePhoneDigits(v.phoneNumber) === normalizedPhone
      ) ?? null
    );
  }

  public async save(volunteer: Volunteer): Promise<void> {
    const all = this.readAll();
    all.push(volunteer.props);
    this.writeAll(all);
  }

  public async remove(id: string): Promise<void> {
    this.writeAll(this.readAll().filter((v) => v.id !== id));
  }
}
