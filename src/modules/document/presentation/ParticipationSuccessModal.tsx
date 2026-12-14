import { useEffect, useState, type ChangeEvent } from 'react';
import { Download, ImagePlus, FileText, Sparkles, X, CheckCircle2 } from 'lucide-react';
import type { ChallengeDTO } from '../../challenge/application/ChallengeDTO';
import type { ParticipationDTO } from '../../participation/application/ParticipationDTO';
import type { IDocumentGenerator } from '../domain/IDocumentGenerator';

interface ParticipationSuccessModalProps {
  challenge: ChallengeDTO;
  participation: ParticipationDTO;
  documentGenerator: IDocumentGenerator;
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
  onClose,
}: ParticipationSuccessModalProps) {
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>();
  const [downloadingReceipt, setDownloadingReceipt] = useState(false);

  useEffect(() => {
    let active = true;
    void documentGenerator
      .generateParticipationPosterDataUrl(challenge, participation, photoDataUrl)
      .then((url) => {
        if (active) setPosterUrl(url);
      });
    return () => {
      active = false;
    };
  }, [challenge, participation, photoDataUrl, documentGenerator]);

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
      const url = await documentGenerator.generateReceiptDataUrl(challenge, participation);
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
            <h2 style={{ margin: 0, fontSize: '17px', fontWeight: 800 }}>Participation Confirmed</h2>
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
            background: 'var(--surface-muted)',
            border: '1px solid var(--border)',
            marginBottom: '14px',
          }}
        >
          <div>
            <div style={{ fontWeight: 800, fontSize: '15px' }}>{participation.participantName}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Ref: {participation.transactionRef ?? participation.id}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 800, fontSize: '16px', color: 'var(--primary)' }}>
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
            {photoDataUrl ? 'Change Photo' : 'Add Your Photo'}
            <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
          </label>
        </div>

        {posterUrl && (
          <div style={{ display: 'grid', gap: '12px' }}>
            <div
              style={{
                borderRadius: '14px',
                overflow: 'hidden',
                border: '1.5px solid var(--border)',
                background: '#3b070b',
                maxWidth: '340px',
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
              className="btn btn-gold"
              style={{ width: '100%', minHeight: '48px', fontSize: '15px' }}
              onClick={handleDownloadPoster}
            >
              <Sparkles size={16} />
              Download Participation Poster
              <Download size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
