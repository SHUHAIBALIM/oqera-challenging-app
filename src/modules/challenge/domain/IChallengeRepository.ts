import type { Challenge } from './Challenge';

export interface IChallengeRepository {
  findAll(): Promise<Challenge[]>;
  findById(id: string): Promise<Challenge | null>;
  findByShortCode(shortCode: string): Promise<Challenge | null>;
  findActive(): Promise<Challenge | null>;
  setActive(challengeId: string): Promise<void>;
}
