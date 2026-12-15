import { useState, type FormEvent } from 'react';
import { X, CheckCircle2, Phone, Download, FileText, ArrowRight } from 'lucide-react';
import type { ChallengeDTO } from '../../challenge/application/ChallengeDTO';
import type { DocumentTemplate } from '../../document/domain/DocumentTemplate';
import type { IDocumentGenerator } from '../../document/domain/IDocumentGenerator';
import { PaymentMethod } from '../../payment/domain/PaymentMethod';
import { PaymentMethodSelector } from '../../payment/presentation/PaymentMethodSelector';
import type { CheckPhoneParticipationUseCase } from '../application/CheckPhoneParticipationUseCase';
import type { CreateParticipationUseCase } from '../application/CreateParticipationUseCase';
import type { ParticipationDTO } from '../application/ParticipationDTO';
import { participationFormSchema } from './participationSchema';

interface ParticipateModalProps {
  challenge: ChallengeDTO;
  checkPhoneParticipation: CheckPhoneParticipationUseCase;
  createParticipation: CreateParticipationUseCase;
  documentGenerator: IDocumentGenerator;
  templates: DocumentTemplate[];
  onClose: () => void;
  onSuccess: (participation: ParticipationDTO, message: string) => void;
}

export function ParticipateModal({
  challenge,
  checkPhoneParticipation,
  createParticipation,
  documentGenerator,
  templates,
  onClose,
  onSuccess,
}: ParticipateModalProps) {
  const isQty = challenge.type === 'QUANTITY_BASED';

  const [step, setStep] = useState<'PHONE' | 'DUPLICATE' | 'FORM'>('PHONE');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [existingEntry, setExistingEntry] = useState<ParticipationDTO | null>(null);

  const [participantName, setParticipantName] = useState('');
  const [quantityOrAmount, setQuantityOrAmount] = useState(isQty ? '1' : '500');
  const [locality, setLocality] = useState('');
  const [ward, setWard] = useState('');
  const [panchayatOrMunicipality, setPanchayatOrMunicipality] = useState('Kanhangad Municipality');
  const [district, setDistrict] = useState('Kasaragod');
  const [state, setState] = useState('Kerala');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.RAZORPAY_GATEWAY);
  const [transactionRef, setTransactionRef] = useState('');
  const [screenshotDataUrl, setScreenshotDataUrl] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const numericInput = Number(quantityOrAmount) || 0;
  const computedAmount = isQty
    ? Math.max(0, Math.floor(numericInput)) * challenge.unitPrice
    : Math.max(0, Math.round(numericInput));

  const handlePhoneCheck = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await checkPhoneParticipation.execute(challenge.id, phoneNumber);
    if (!res.ok) {
      setError(res.error.message);
      return;
    }

    if (res.value.existingEntry) {
      setExistingEntry(res.value.existingEntry);
      setStep('DUPLICATE');
      return;
    }

    setStep('FORM');
  };

  const handleDownloadExistingReceipt = async () => {
    if (!existingEntry) return;
    const receiptTpl = templates.find((t) => t.kind === 'RECEIPT') ?? null;
    const url = await documentGenerator.generateReceiptDataUrl(
      challenge,
      existingEntry,
      receiptTpl
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = `receipt-${challenge.shortCode}-${existingEntry.id}.png`;
    link.click();
  };

  const handleDownloadExistingPoster = async () => {
    if (!existingEntry) return;
    const posterTpl = templates.find((t) => t.kind === 'POSTER') ?? null;
    const url = await documentGenerator.generateParticipationPosterDataUrl(
      challenge,
      existingEntry,
      undefined,
      posterTpl
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = `poster-${challenge.shortCode}-${existingEntry.participantName}.png`;
    link.click();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = participationFormSchema.safeParse({
      participantName,
      phoneNumber,
      quantityOrAmount,
      locality,
      ward,
      panchayatOrMunicipality,
      district,
      state,
      paymentMethod,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check the form inputs.');
      return;
    }

    setSubmitting(true);
    const result = await createParticipation.execute({
      challengeId: challenge.id,
      participantName: parsed.data.participantName,
      phoneNumber: parsed.data.phoneNumber,
      quantityOrAmount: parsed.data.quantityOrAmount,
      location: {
        locality: parsed.data.locality,
        ward: parsed.data.ward,
        panchayatOrMunicipality: parsed.data.panchayatOrMunicipality,
        district: parsed.data.district,
        state: parsed.data.state,
      },
      paymentMethod: parsed.data.paymentMethod,
      paymentProof: {
        transactionRef: transactionRef.trim() || undefined,
        screenshotDataUrl,
      },
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error.message);
      return;
    }

    onSuccess(result.value.participation, result.value.message);
    onClose();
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
            paddingBottom: '10px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: '17px', fontWeight: 800 }}>{challenge.title}</h2>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {isQty ? `₹${challenge.unitPrice} / ${challenge.unitLabel.slice(0, -1)}` : 'Direct Fund'}
            </div>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {step === 'PHONE' && (
          <form onSubmit={handlePhoneCheck} style={{ display: 'grid', gap: '14px' }}>
            <div>
              <label className="field-label">Phone Number *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="tel"
                  className="input-field"
                  placeholder="+91 98470 00000"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  autoFocus
                  required
                />
              </div>
            </div>

            {error && (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: '10px',
                  background: 'var(--danger-soft)',
                  color: 'var(--danger)',
                  fontSize: '13px',
                  fontWeight: 700,
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', minHeight: '48px', fontSize: '15px' }}
            >
              <Phone size={16} />
              Verify &amp; Continue
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        {step === 'DUPLICATE' && existingEntry && (
          <div style={{ display: 'grid', gap: '14px' }}>
            <div
              style={{
                padding: '14px',
                borderRadius: '14px',
                background: 'var(--surface-elevated)',
                border: '1px solid var(--border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                  ALREADY REGISTERED
                </div>
                <div style={{ fontWeight: 800, fontSize: '16px' }}>
                  {existingEntry.participantName}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {existingEntry.phoneNumber}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 800, fontSize: '17px', color: 'var(--lime-strong)' }}>
                  ₹{existingEntry.amount.toLocaleString('en-IN')}
                </div>
                <span
                  className={`status-badge ${
                    existingEntry.paymentStatus === 'APPROVED' ? 'badge-approved' : 'badge-pending'
                  }`}
                >
                  {existingEntry.paymentStatus}
                </span>
              </div>
            </div>

            <div className="form-grid-2">
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleDownloadExistingReceipt}
              >
                <FileText size={16} />
                Download Receipt
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleDownloadExistingPoster}
              >
                <Download size={16} />
                Download Poster
              </button>
            </div>
          </div>
        )}

        {step === 'FORM' && (
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '12px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 12px',
                borderRadius: '10px',
                background: 'var(--lime-soft)',
                color: 'var(--lime-strong)',
                fontSize: '12.5px',
                fontWeight: 700,
              }}
            >
              <span>Verified: {phoneNumber}</span>
              <button
                type="button"
                onClick={() => setStep('PHONE')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'inherit',
                  textDecoration: 'underline',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 700,
                }}
              >
                Change
              </button>
            </div>

            <div>
              <label className="field-label">Name *</label>
              <input
                className="input-field"
                placeholder="Full Name"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                background: 'var(--surface-elevated)',
                padding: '12px',
                borderRadius: '12px',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ flex: 1 }}>
                <label className="field-label">
                  {isQty ? `${challenge.unitLabel} *` : 'Amount (₹) *'}
                </label>
                <input
                  type="number"
                  min={1}
                  className="input-field"
                  value={quantityOrAmount}
                  onChange={(e) => setQuantityOrAmount(e.target.value)}
                />
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700 }}>
                  Total
                </div>
                <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--lime-strong)' }}>
                  ₹{computedAmount.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="form-grid-2">
              <div>
                <label className="field-label">Locality *</label>
                <input
                  className="input-field"
                  placeholder="Locality"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Ward *</label>
                <input
                  className="input-field"
                  placeholder="e.g. Ward 04"
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Panchayat / Municipality *</label>
                <input
                  className="input-field"
                  value={panchayatOrMunicipality}
                  onChange={(e) => setPanchayatOrMunicipality(e.target.value)}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div>
                  <label className="field-label">District *</label>
                  <input
                    className="input-field"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label">State *</label>
                  <input
                    className="input-field"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <PaymentMethodSelector
              selectedMethod={paymentMethod}
              onSelectMethod={setPaymentMethod}
              upiId={challenge.upiId}
              upiPayeeName={challenge.upiPayeeName}
              amount={computedAmount}
              transactionRef={transactionRef}
              onTransactionRefChange={setTransactionRef}
              screenshotDataUrl={screenshotDataUrl}
              onScreenshotChange={setScreenshotDataUrl}
            />

            {error && (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: '10px',
                  background: 'var(--danger-soft)',
                  color: 'var(--danger)',
                  fontSize: '13px',
                  fontWeight: 700,
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
              style={{ width: '100%', minHeight: '48px', fontSize: '15px' }}
            >
              <CheckCircle2 size={17} />
              {submitting
                ? 'Processing...'
                : paymentMethod === PaymentMethod.RAZORPAY_GATEWAY
                ? `Pay ₹${computedAmount.toLocaleString('en-IN')}`
                : `Confirm ₹${computedAmount.toLocaleString('en-IN')}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
