import { CreditCard, QrCode, HandCoins, Upload } from 'lucide-react';
import type { ChangeEvent } from 'react';
import { PaymentMethod } from '../domain/PaymentMethod';

interface PaymentMethodSelectorProps {
  selectedMethod: PaymentMethod;
  onSelectMethod: (method: PaymentMethod) => void;
  upiId: string;
  upiPayeeName: string;
  amount: number;
  transactionRef: string;
  onTransactionRefChange: (val: string) => void;
  screenshotDataUrl?: string;
  onScreenshotChange: (dataUrl?: string) => void;
}

const OPTIONS = [
  {
    id: PaymentMethod.RAZORPAY_GATEWAY,
    title: 'Razorpay / Online',
    badge: 'Instant',
    icon: CreditCard,
  },
  {
    id: PaymentMethod.DIRECT_UPI,
    title: 'GPay / Direct UPI',
    badge: 'UTR / Receipt',
    icon: QrCode,
  },
  {
    id: PaymentMethod.CASH_VOLUNTEER,
    title: 'Cash / Volunteer',
    badge: 'Pay Later',
    icon: HandCoins,
  },
];

export function PaymentMethodSelector({
  selectedMethod,
  onSelectMethod,
  upiId,
  upiPayeeName,
  amount,
  transactionRef,
  onTransactionRefChange,
  screenshotDataUrl,
  onScreenshotChange,
}: PaymentMethodSelectorProps) {
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      onScreenshotChange(undefined);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onScreenshotChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <label className="field-label" style={{ marginBottom: 0 }}>
        Payment Method
      </label>

      <div style={{ display: 'grid', gap: '8px' }}>
        {OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = selectedMethod === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectMethod(opt.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                minHeight: '48px',
                padding: '10px 12px',
                borderRadius: '12px',
                border: active ? '1.5px solid var(--lime)' : '1px solid var(--border-strong)',
                background: active ? 'var(--lime-soft)' : 'var(--surface)',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Icon size={18} color={active ? '#15803d' : '#64748b'} />
                <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text)' }}>
                  {opt.title}
                </span>
              </div>
              <span
                className={`status-badge ${
                  opt.id === PaymentMethod.RAZORPAY_GATEWAY ? 'badge-approved' : 'badge-pending'
                }`}
              >
                {opt.badge}
              </span>
            </button>
          );
        })}
      </div>

      {selectedMethod === PaymentMethod.DIRECT_UPI && (
        <div
          style={{
            border: '1.5px dashed var(--border-strong)',
            borderRadius: '12px',
            padding: '12px',
            background: 'var(--surface-muted)',
            display: 'grid',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div
              style={{
                width: '68px',
                height: '68px',
                flexShrink: 0,
                background: '#ffffff',
                border: '1px solid var(--border)',
                borderRadius: '10px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px',
                color: 'var(--text-muted)',
                fontWeight: 700,
              }}
            >
              <QrCode size={32} color="#0b0f0e" />
              QR
            </div>
            <div style={{ fontSize: '12.5px', minWidth: 0 }}>
              <div style={{ fontWeight: 700 }}>{upiPayeeName}</div>
              <div style={{ wordBreak: 'break-all' }}>
                <code>{upiId}</code>
              </div>
              <div style={{ fontWeight: 800, color: 'var(--lime)', marginTop: '2px' }}>
                ₹{amount.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="form-grid-2">
            <div>
              <label className="field-label">UTR / Transaction ID</label>
              <input
                className="input-field"
                placeholder="12-digit UTR"
                value={transactionRef}
                onChange={(e) => onTransactionRefChange(e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">Screenshot</label>
              <label className="btn btn-outline" style={{ width: '100%', minHeight: '44px' }}>
                <Upload size={15} />
                {screenshotDataUrl ? 'Attached' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
