import type { IEventBus } from '../../../shared/application/IEventBus';
import { DomainError } from '../../../shared/domain/DomainError';
import { Result } from '../../../shared/domain/Result';
import type { ChallengeContentCategory, ChallengeContentItem } from '../domain/ChallengeContentItem';
import type { IChallengeContentRepository } from '../domain/IChallengeContentRepository';

export interface AddChallengeContentInput {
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
}

export class ListChallengeContentUseCase {
  public constructor(private readonly repo: IChallengeContentRepository) {}

  public execute(challengeId: string): Promise<ChallengeContentItem[]> {
    return this.repo.findByChallenge(challengeId);
  }
}

export class AddChallengeContentUseCase {
  public constructor(
    private readonly repo: IChallengeContentRepository,
    private readonly eventBus: IEventBus
  ) {}

  public async execute(input: AddChallengeContentInput): Promise<Result<ChallengeContentItem>> {
    if (!input.title.trim() || !input.summary.trim()) {
      return Result.fail(
        new DomainError('CONTENT_INVALID', 'Title and summary are required.')
      );
    }

    const item: ChallengeContentItem = {
      id: `doc_${Date.now().toString(36)}`,
      challengeId: input.challengeId,
      title: input.title.trim(),
      category: input.category,
      summary: input.summary.trim(),
      bodyText: input.bodyText?.trim() || undefined,
      mediaUrl: input.mediaUrl?.trim() || undefined,
      fileDataUrl: input.fileDataUrl,
      fileName: input.fileName,
      externalUrl: input.externalUrl?.trim() || undefined,
      authorOrSource: input.authorOrSource?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    await this.repo.save(item);
    this.eventBus.publish({
      eventName: 'ChallengeContentChanged',
      occurredAt: item.createdAt,
      payload: item,
    });

    return Result.ok(item);
  }
}

export class RemoveChallengeContentUseCase {
  public constructor(
    private readonly repo: IChallengeContentRepository,
    private readonly eventBus: IEventBus
  ) {}

  public async execute(id: string): Promise<void> {
    await this.repo.remove(id);
    this.eventBus.publish({
      eventName: 'ChallengeContentChanged',
      occurredAt: new Date().toISOString(),
      payload: { id },
    });
  }
}
