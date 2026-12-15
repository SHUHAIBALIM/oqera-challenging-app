import type { IKeyValueStorage } from '../../../shared/infrastructure/LocalStorageAdapter';
import type { ChallengeContentItem } from '../domain/ChallengeContentItem';
import type { IChallengeContentRepository } from '../domain/IChallengeContentRepository';

const STORAGE_KEY = 'oqera_challenge_content_v2';

const SEED_CONTENT: ChallengeContentItem[] = [
  {
    id: 'feed_news_1',
    challengeId: 'chal-biryani-kanhangad-2026',
    title: 'Kanhangad Division Launches 2,500-Pack Biryani Drive for Student Welfare',
    category: 'NEWS',
    summary:
      'Ward committees across Alamippalli, Hosdurg, and Pallikkara have mobilized 45+ volunteers ahead of the August 20 distribution.',
    bodyText:
      'The SSF Kanhangad Division Biryani Challenge aims to support educational scholarships and student center activities across the division. Both Single Packs (₹120) and Family Packs for 5 persons (₹600) can be booked online or through ward coordinators.',
    mediaUrl: '/posters/kanhangad-biryani-challenge.jpg',
    authorOrSource: 'Division Media Desk',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'feed_video_1',
    challengeId: 'chal-biryani-kanhangad-2026',
    title: 'Campaign Promo: How Your ₹120 Pack Supports Students',
    category: 'VIDEO',
    summary:
      'Watch a quick walkthrough of how contributions are tracked transparently by ward and unit.',
    externalUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    authorOrSource: 'SSF Kanhangad Media',
    createdAt: new Date(Date.now() - 3600_000).toISOString(),
  },
  {
    id: 'feed_image_1',
    challengeId: 'chal-biryani-kanhangad-2026',
    title: 'Volunteer Coordination Meet at Students Center Alamippalli',
    category: 'IMAGE',
    summary:
      'Division coordinators finalized kitchen logistics, packing quality standards, and ward delivery routes.',
    mediaUrl: '/posters/tavanur-dates-challenge.jpg',
    authorOrSource: 'Alamippalli Unit',
    createdAt: new Date(Date.now() - 7200_000).toISOString(),
  },
  {
    id: 'cnt_seed_1',
    challengeId: 'chal-biryani-kanhangad-2026',
    title: 'Official Campaign Brochure',
    category: 'BROCHURE',
    summary: 'Complete details of SSF Kanhangad Division Biryani Challenge & fund utilization.',
    fileDataUrl: '/posters/kanhangad-biryani-challenge.jpg',
    fileName: 'kanhangad-biryani-brochure.jpg',
    createdAt: new Date(Date.now() - 10800_000).toISOString(),
  },
  {
    id: 'cnt_seed_2',
    challengeId: 'chal-biryani-kanhangad-2026',
    title: 'Ward Distribution Guidelines',
    category: 'GUIDELINE',
    summary: 'Single Pack (₹120) & Family Pack (₹600) delivery schedule for Aug 20, 2026.',
    createdAt: new Date(Date.now() - 14400_000).toISOString(),
  },
];

export class LocalStorageChallengeContentRepository implements IChallengeContentRepository {
  public constructor(private readonly storage: IKeyValueStorage) {
    this.ensureSeeded();
  }

  private ensureSeeded(): void {
    if (!this.storage.getItem(STORAGE_KEY)) {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(SEED_CONTENT));
    }
  }

  private readAll(): ChallengeContentItem[] {
    const raw = this.storage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ChallengeContentItem[]) : [];
  }

  private writeAll(items: ChallengeContentItem[]): void {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  public async findByChallenge(challengeId: string): Promise<ChallengeContentItem[]> {
    return this.readAll().filter((c) => c.challengeId === challengeId);
  }

  public async save(item: ChallengeContentItem): Promise<void> {
    const all = this.readAll();
    all.unshift(item);
    this.writeAll(all);
  }

  public async remove(id: string): Promise<void> {
    this.writeAll(this.readAll().filter((c) => c.id !== id));
  }
}
