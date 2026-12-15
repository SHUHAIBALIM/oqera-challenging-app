export type ChallengeContentCategory =
  | 'NEWS'
  | 'VIDEO'
  | 'IMAGE'
  | 'BROCHURE'
  | 'DOCUMENT'
  | 'GUIDELINE';

export interface ChallengeContentItem {
  readonly id: string;
  readonly challengeId: string;
  readonly title: string;
  readonly category: ChallengeContentCategory;
  readonly summary: string;
  readonly bodyText?: string;
  readonly mediaUrl?: string;
  readonly fileDataUrl?: string;
  readonly fileName?: string;
  readonly externalUrl?: string;
  readonly authorOrSource?: string;
  readonly createdAt: string;
}
