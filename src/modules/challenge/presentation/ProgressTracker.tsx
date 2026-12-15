import { Target, TrendingUp, Clock, Users, ArrowRight } from 'lucide-react';
import type { ChallengeDTO } from '../application/ChallengeDTO';

interface ProgressTrackerProps {
  challenge: ChallengeDTO;
  onParticipateClick?: () => void;
}

export function ProgressTracker({ challenge, onParticipateClick }: ProgressTrackerProps) {
  const { progress, type, unitLabel, showTotalAmountCollected } = challenge;
  const isQty = type === 'QUANTITY_BASED';

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (Math.min(100, progress.percentageComplete) / 100) * circumference;

  const metrics = [
    {
      label: 'Target',
      primary: `₹${progress.targetAmount.toLocaleString('en-IN')}`,
      secondary: isQty ? `${progress.targetQuantity.toLocaleString('en-IN')} ${unitLabel}` : '',
      icon: Target,
      bg: '#f1f5f9',
      color: '#475569',
    },
    ...(showTotalAmountCollected
      ? [
          {
            label: 'Collected',
            primary: `₹${progress.collectedAmount.toLocaleString('en-IN')}`,
            secondary: isQty ? `${progress.reachedQuantity.toLocaleString('en-IN')} ${unitLabel}` : '',
            icon: TrendingUp,
            bg: '#dcfce7',
            color: '#15803d',
          },
          {
            label: 'Remaining',
            primary: `₹${progress.remainingAmount.toLocaleString('en-IN')}`,
            secondary: isQty ? `${progress.remainingQuantity.toLocaleString('en-IN')} ${unitLabel}` : '',
            icon: Clock,
            bg: '#fef3c7',
            color: '#b45309',
          },
        ]
      : []),
    {
      label: 'Participants',
      primary: progress.participantCount.toLocaleString('en-IN'),
      secondary: 'Verified',
      icon: Users,
      bg: '#e0f2fe',
      color: '#0369a1',
    },
  ];

  return (
    <section id="section-progress" className="app-card" style={{ padding: '18px' }}>
      {showTotalAmountCollected ? (
        <>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
              marginBottom: '14px',
            }}
          >
            <div>
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Total Raised
              </div>
              <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text)', lineHeight: 1.15 }}>
                ₹{progress.collectedAmount.toLocaleString('en-IN')}
              </div>
              {isQty && (
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--lime-strong)', marginTop: '2px' }}>
                  {progress.reachedQuantity.toLocaleString('en-IN')} /{' '}
                  {progress.targetQuantity.toLocaleString('en-IN')} {unitLabel}
                </div>
              )}
            </div>

            <div style={{ position: 'relative', width: '64px', height: '64px', flexShrink: 0 }}>
              <svg width="64" height="64" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="32" cy="32" r={radius} fill="none" stroke="var(--border)" strokeWidth="6" />
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="url(#progressGrad)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{ transition: 'stroke-dashoffset 0.4s ease' }}
                />
                <defs>
                  <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="var(--lime)" />
                    <stop offset="100%" stopColor="var(--gold)" />
                  </linearGradient>
                </defs>
              </svg>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 800,
                  color: 'var(--text)',
                }}
              >
                {progress.percentageComplete}%
              </div>
            </div>
          </div>

          <div
            style={{
              height: '8px',
              background: 'var(--surface-elevated)',
              borderRadius: '999px',
              overflow: 'hidden',
              marginBottom: '14px',
            }}
          >
            <div
              style={{
                width: `${progress.percentageComplete}%`,
                height: '100%',
                background: 'linear-gradient(90deg, var(--lime) 0%, var(--gold) 100%)',
                borderRadius: '999px',
                transition: 'width 0.35s ease',
              }}
            />
          </div>
        </>
      ) : null}

      <div className="kpi-grid">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              style={{
                background: 'var(--bg)',
                borderRadius: '14px',
                padding: '11px 12px',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '6px' }}>
                <div
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '8px',
                    background: m.bg,
                    color: m.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={13} />
                </div>
                <span
                  style={{
                    color: 'var(--text-muted)',
                    fontSize: '11px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.03em',
                  }}
                >
                  {m.label}
                </span>
              </div>
              <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text)' }}>
                {m.primary}
              </div>
              {m.secondary && (
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '1px' }}>
                  {m.secondary}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {onParticipateClick && (
        <div
          style={{
            marginTop: '14px',
            paddingTop: '14px',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              {isQty ? `1 ${unitLabel.slice(0, -1)}` : 'Quick Contribution'}
            </div>
            <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--lime-strong)' }}>
              {isQty ? `₹${challenge.unitPrice.toLocaleString('en-IN')}` : 'Any Amount'}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: '1 1 200px', minHeight: '46px', fontSize: '15px' }}
            onClick={onParticipateClick}
          >
            Pay / Participate Now
            <ArrowRight size={17} />
          </button>
        </div>
      )}
    </section>
  );
}
