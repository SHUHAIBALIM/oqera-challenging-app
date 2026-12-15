import { FileText, Download, ExternalLink, Calendar, Info } from 'lucide-react';
import type { ChallengeDTO } from '../../challenge/application/ChallengeDTO';
import type { ChallengeContentItem } from '../domain/ChallengeContentItem';

interface ChallengeContentSectionProps {
  challenge: ChallengeDTO;
  items: ChallengeContentItem[];
}

export function ChallengeContentSection({ challenge, items }: ChallengeContentSectionProps) {
  const docs = items.filter(
    (i) => i.category === 'BROCHURE' || i.category === 'DOCUMENT' || i.category === 'GUIDELINE'
  );

  return (
    <section id="section-details" className="app-card" style={{ padding: '18px', display: 'grid', gap: '14px' }}>
      <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
        <h2 style={{ margin: '0 0 6px', fontSize: '20px', fontWeight: 700 }}>
          Challenge Details &amp; Documents
        </h2>
        <div style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>
          {challenge.organizationName} • {challenge.title}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gap: '8px',
          padding: '12px',
          borderRadius: '8px',
          background: 'var(--surface-muted)',
          border: '1px solid var(--border)',
          fontSize: '13.5px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
          <Info size={15} color="var(--lime)" />
          <span>{challenge.subtitle}</span>
        </div>
        {challenge.description && (
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>{challenge.description}</p>
        )}
        {challenge.dateRangeLabel && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: 'var(--text-muted)' }}>
            <Calendar size={14} />
            <span>{challenge.dateRangeLabel}</span>
          </div>
        )}
      </div>

      {docs.length > 0 && (
        <div style={{ display: 'grid', gap: '10px' }}>
          {docs.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                padding: '12px',
                borderRadius: '8px',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', minWidth: 0 }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    flexShrink: 0,
                    borderRadius: '6px',
                    background: 'var(--lime-soft)',
                    color: 'var(--lime-strong)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <FileText size={15} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--gold)' }}>
                    {item.category}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '14px' }}>{item.title}</div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>{item.summary}</div>
                </div>
              </div>

              {item.fileDataUrl && (
                <a
                  href={
                    item.fileDataUrl.startsWith('/')
                      ? `${import.meta.env.BASE_URL}${item.fileDataUrl.replace(/^\/+/, '')}`
                      : item.fileDataUrl
                  }
                  download={item.fileName ?? item.title}
                  className="btn btn-outline btn-sm"
                  style={{ flexShrink: 0, textDecoration: 'none' }}
                >
                  <Download size={14} />
                </a>
              )}
              {!item.fileDataUrl && item.externalUrl && (
                <a
                  href={item.externalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline btn-sm"
                  style={{ flexShrink: 0, textDecoration: 'none' }}
                >
                  <ExternalLink size={14} />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
