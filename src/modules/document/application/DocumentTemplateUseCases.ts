import type { IEventBus } from '../../../shared/application/IEventBus';
import type { DocumentTemplate } from '../domain/DocumentTemplate';
import type { IDocumentTemplateRepository } from '../domain/IDocumentTemplateRepository';

export class ManageDocumentTemplatesUseCase {
  public constructor(
    private readonly repo: IDocumentTemplateRepository,
    private readonly eventBus: IEventBus
  ) {}

  public list(challengeId: string): Promise<DocumentTemplate[]> {
    return this.repo.findByChallenge(challengeId);
  }

  public async save(template: DocumentTemplate): Promise<DocumentTemplate> {
    await this.repo.save(template);
    this.eventBus.publish({
      eventName: 'DocumentTemplateChanged',
      occurredAt: new Date().toISOString(),
      payload: template,
    });
    return template;
  }

  public async remove(id: string): Promise<void> {
    await this.repo.remove(id);
    this.eventBus.publish({
      eventName: 'DocumentTemplateChanged',
      occurredAt: new Date().toISOString(),
      payload: { id },
    });
  }
}
