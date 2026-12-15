import type { IKeyValueStorage } from '../../../shared/infrastructure/LocalStorageAdapter';
import type { DocumentTemplate, DocumentTemplateKind } from '../domain/DocumentTemplate';
import type { IDocumentTemplateRepository } from '../domain/IDocumentTemplateRepository';

const STORAGE_KEY = 'oqera_document_templates_v1';

const DEFAULT_TEMPLATES: DocumentTemplate[] = [
  {
    id: 'tpl_receipt_default',
    challengeId: 'chal-biryani-kanhangad-2026',
    kind: 'RECEIPT',
    name: 'Minimal Light Receipt',
    backgroundColor: '#ffffff',
    primaryColor: '#16a34a',
    accentColor: '#d97706',
    headingPlacement: { xPercent: 8, yPercent: 11 },
    photoPlacement: { xPercent: 50, yPercent: 50, sizePx: 120 },
    badgePlacement: { xPercent: 82, yPercent: 7 },
    footerText: 'Official Receipt • OQERA Challenge',
  },
  {
    id: 'tpl_poster_default',
    challengeId: 'chal-biryani-kanhangad-2026',
    kind: 'POSTER',
    name: 'Classic Campaign Poster',
    backgroundColor: '#0b0f0e',
    primaryColor: '#a3e635',
    accentColor: '#facc15',
    headingPlacement: { xPercent: 50, yPercent: 66 },
    photoPlacement: { xPercent: 50, yPercent: 55, sizePx: 184 },
    badgePlacement: { xPercent: 50, yPercent: 77 },
    footerText: 'Join the Challenge',
  },
];

export class LocalStorageDocumentTemplateRepository implements IDocumentTemplateRepository {
  public constructor(private readonly storage: IKeyValueStorage) {
    this.ensureSeeded();
  }

  private ensureSeeded(): void {
    if (!this.storage.getItem(STORAGE_KEY)) {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_TEMPLATES));
    }
  }

  private readAll(): DocumentTemplate[] {
    const raw = this.storage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as DocumentTemplate[]) : [];
  }

  private writeAll(items: DocumentTemplate[]): void {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  public async findByChallenge(challengeId: string): Promise<DocumentTemplate[]> {
    return this.readAll().filter((t) => t.challengeId === challengeId);
  }

  public async findActiveByKind(
    challengeId: string,
    kind: DocumentTemplateKind
  ): Promise<DocumentTemplate | null> {
    const all = await this.findByChallenge(challengeId);
    return all.find((t) => t.kind === kind) ?? null;
  }

  public async save(template: DocumentTemplate): Promise<void> {
    const all = this.readAll();
    const idx = all.findIndex((t) => t.id === template.id);
    if (idx === -1) {
      all.unshift(template);
    } else {
      all[idx] = template;
    }
    this.writeAll(all);
  }

  public async remove(id: string): Promise<void> {
    this.writeAll(this.readAll().filter((t) => t.id !== id));
  }
}
