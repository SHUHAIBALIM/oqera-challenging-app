import { useEffect, useState, type ChangeEvent } from 'react';
import { Download, ImagePlus, FileText, Sparkles, X, CheckCircle2 } from 'lucide-react';
import type { ChallengeDTO } from '../../challenge/application/ChallengeDTO';
import type { ParticipationDTO } from '../../participation/application/ParticipationDTO';
import type { DocumentTemplate } from '../domain/DocumentTemplate';
import type { IDocumentGenerator } from '../domain/IDocumentGenerator';

interface ParticipationSuccessModalProps {
  challenge: ChallengeDTO;
  participation: ParticipationDTO;
  documentGenerator: IDocumentGenerator;
  templates: DocumentTemplate[];
  onClose: () => void;
}

function triggerDownload(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function ParticipationSuccessModal({
  challenge,
  participation,
  documentGenerator,
  templates,
  onClose,
}: ParticipationSuccessModalProps) {
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>();
  const [downloadingReceipt, setDownloadingReceipt] = useState(false);

  const receiptTpl = templates.find((t) => t.kind === 'RECEIPT') ?? null;
  const posterTpl = templates.find((t) => t.kind === 'POSTER') ?? null;

  useEffect(() => {
    let active = true;
    void documentGenerator
      .generateParticipationPosterDataUrl(challenge, participation, photoDataUrl, posterTpl)
      .then((url) => {
        if (active) setPosterUrl(url);
      });
    return () => {
      active = false;
    };
  }, [challenge, participation, photoDataUrl, posterTpl, documentGenerator]);

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadReceipt = async () => {
    setDownloadingReceipt(true);
    try {
      const url = await documentGenerator.generateReceiptDataUrl(
        challenge,
        participation,
        receiptTpl
      );
      triggerDownload(url, `receipt-${challenge.shortCode}-${participation.id}.png`);
    } finally {
      setDownloadingReceipt(false);
    }
  };

  const handleDownloadPoster = () => {
    if (!posterUrl) return;
    triggerDownload(posterUrl, `poster-${challenge.shortCode}-${participation.participantName}.png`);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={20} color="var(--success)" />
            <h2 style={{ margin: 0, fontSize: '17px', fontWeight: 800 }}>Verified &amp; Ready</h2>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px',
            borderRadius: '12px',
            background: 'var(--surface-elevated)',
            border: '1px solid var(--border)',
            marginBottom: '14px',
          }}
        >
          <div>
            <div style={{ fontWeight: 800, fontSize: '15px' }}>{participation.participantName}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {participation.transactionRef ?? participation.id}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 800, fontSize: '16px', color: 'var(--lime-strong)' }}>
              ₹{participation.amount.toLocaleString('en-IN')}
            </div>
            <span
              className={`status-badge ${
                participation.paymentStatus === 'APPROVED' ? 'badge-approved' : 'badge-pending'
              }`}
            >
              {participation.paymentStatus}
            </span>
          </div>
        </div>

        <div className="form-grid-2" style={{ marginBottom: '16px' }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleDownloadReceipt}
            disabled={downloadingReceipt}
          >
            <FileText size={16} />
            {downloadingReceipt ? 'Generating...' : 'Download Receipt'}
          </button>

          <label className="btn btn-outline" style={{ cursor: 'pointer' }}>
            <ImagePlus size={16} />
            {photoDataUrl ? 'Change Photo' : 'Add Photo'}
            <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
          </label>
        </div>

        {posterUrl && (
          <div style={{ display: 'grid', gap: '12px' }}>
            <div
              style={{
                borderRadius: '14px',
                overflow: 'hidden',
                border: '1px solid var(--border)',
                maxWidth: '300px',
                margin: '0 auto',
              }}
            >
              <img
                src={posterUrl}
                alt="Participation Poster"
                style={{ width: '100%', display: 'block' }}
              />
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', minHeight: '48px', fontSize: '15px' }}
              onClick={handleDownloadPoster}
            >
              <Sparkles size={16} />
              Download Poster
              <Download size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
