export type DocumentTemplateKind = 'RECEIPT' | 'POSTER';

export interface ElementPlacement {
  readonly xPercent: number;
  readonly yPercent: number;
}

export interface PhotoPlacement extends ElementPlacement {
  readonly sizePx: number;
}

export interface DocumentTemplate {
  readonly id: string;
  readonly challengeId: string;
  readonly kind: DocumentTemplateKind;
  readonly name: string;
  readonly backgroundColor: string;
  readonly primaryColor: string;
  readonly accentColor: string;
  readonly headingPlacement: ElementPlacement;
  readonly photoPlacement: PhotoPlacement;
  readonly badgePlacement: ElementPlacement;
  readonly customBackgroundUrl?: string;
  readonly footerText: string;
}
