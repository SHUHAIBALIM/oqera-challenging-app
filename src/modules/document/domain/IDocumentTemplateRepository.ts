import type { DocumentTemplate, DocumentTemplateKind } from './DocumentTemplate';

export interface IDocumentTemplateRepository {
  findByChallenge(challengeId: string): Promise<DocumentTemplate[]>;
  findActiveByKind(challengeId: string, kind: DocumentTemplateKind): Promise<DocumentTemplate | null>;
  save(template: DocumentTemplate): Promise<void>;
  remove(id: string): Promise<void>;
}
