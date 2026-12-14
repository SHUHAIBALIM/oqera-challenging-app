import type { ChallengeDTO } from '../application/ChallengeDTO';

interface ProgressTrackerProps {
  challenge: ChallengeDTO;
}

export function ProgressTracker({ challenge }: ProgressTrackerProps) {
  const { progress, type, unitLabel } = challenge;
  const isQty = type === 'QUANTITY_BASED';

  const metrics = [
    {
      label: 'Target',
      primary: `₹${progress.targetAmount.toLocaleString('en-IN')}`,
      secondary: isQty ? `${progress.targetQuantity.toLocaleString('en-IN')} ${unitLabel}` : '',
      color: 'var(--text)',
    },
    {
      label: 'Collected',
      primary: `₹${progress.collectedAmount.toLocaleString('en-IN')}`,
      secondary: isQty ? `${progress.reachedQuantity.toLocaleString('en-IN')} ${unitLabel}` : '',
      color: 'var(--lime)',
    },
    {
      label: 'Remaining',
      primary: `₹${progress.remainingAmount.toLocaleString('en-IN')}`,
      secondary: isQty ? `${progress.remainingQuantity.toLocaleString('en-IN')} ${unitLabel}` : '',
      color: 'var(--gold)',
    },
    {
      label: 'Participants',
      primary: progress.participantCount.toLocaleString('en-IN'),
      secondary: 'Verified',
      color: 'var(--text)',
    },
  ];

  return (
    <section className="app-card" style={{ padding: '20px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: '10px',
        }}
      >
        <h2 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Progress
        </h2>
        <span style={{ fontSize: '15px', fontWeight: 800, color: 'var(--lime)' }}>
          {progress.percentageComplete}%
        </span>
      </div>

      <div
        style={{
          height: '6px',
          background: 'rgba(255, 255, 255, 0.06)',
          borderRadius: '999px',
          overflow: 'hidden',
          marginBottom: '18px',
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

      <div className="kpi-grid">
        {metrics.map((m) => (
          <div key={m.label} style={{ padding: '4px 2px' }}>
            <div
              style={{
                color: 'var(--text-muted)',
                fontSize: '11px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '4px',
              }}
            >
              {m.label}
            </div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: m.color }}>
              {m.primary}
            </div>
            {m.secondary && (
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                {m.secondary}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
