import type { ChallengeContentItem } from './ChallengeContentItem';

export interface IChallengeContentRepository {
  findByChallenge(challengeId: string): Promise<ChallengeContentItem[]>;
  save(item: ChallengeContentItem): Promise<void>;
  remove(id: string): Promise<void>;
}
