import { useState } from 'react';
import { ArrowRight, Calendar, Link2, Check } from 'lucide-react';
import type { ChallengeDTO } from '../application/ChallengeDTO';

interface ChallengeBannerProps {
  activeChallenge: ChallengeDTO;
  onParticipateClick: () => void;
}

export function ChallengeBanner({ activeChallenge, onParticipateClick }: ChallengeBannerProps) {
  const [copied, setCopied] = useState(false);
  const isQty = activeChallenge.type === 'QUANTITY_BASED';
  const shortUrl = `${window.location.origin}${import.meta.env.BASE_URL}${activeChallenge.shortCode}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <section
      className="app-card"
      style={{
        padding: '22px',
        background: '#ffffff',
      }}
    >
      <div className="hero-grid">
        {activeChallenge.posterUrl && (
          <div
            style={{
              borderRadius: '14px',
              overflow: 'hidden',
              background: '#f1f5f9',
              border: '1px solid var(--border)',
              maxWidth: '300px',
              margin: '0 auto',
              width: '100%',
            }}
          >
            <img
              src={`${import.meta.env.BASE_URL}${activeChallenge.posterUrl.replace(/^\/+/, '')}`}
              alt={activeChallenge.title}
              style={{
                width: '100%',
                maxHeight: '390px',
                display: 'block',
                objectFit: 'contain',
              }}
            />
          </div>
        )}

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            gridColumn: activeChallenge.posterUrl ? undefined : '1 / -1',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
            }}
          >
            <span
              style={{
                background: 'var(--lime-soft)',
                color: 'var(--lime-strong)',
                padding: '4px 11px',
                borderRadius: '999px',
                fontSize: '11.5px',
                fontWeight: 700,
                letterSpacing: '0.02em',
              }}
            >
              {activeChallenge.organizationName}
            </span>

            <button
              type="button"
              onClick={handleCopyLink}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                background: 'var(--surface-elevated)',
                border: '1px solid var(--border)',
                color: 'var(--text-muted)',
                padding: '4px 10px',
                borderRadius: '999px',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {copied ? <Check size={12} color="var(--lime)" /> : <Link2 size={12} />}
              /{activeChallenge.shortCode}
            </button>
          </div>

          <div>
            <h1
              style={{
                margin: '0 0 8px',
                fontSize: 'clamp(28px, 4.8vw, 38px)',
                fontWeight: 800,
                lineHeight: 1.15,
                letterSpacing: '-0.025em',
                color: 'var(--text)',
              }}
            >
              {activeChallenge.title}
            </h1>
            <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--gold)' }}>
              {activeChallenge.subtitle}
            </div>
            {activeChallenge.dateRangeLabel && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  marginTop: '10px',
                  fontSize: '12.5px',
                  color: 'var(--text-muted)',
                  fontWeight: 500,
                }}
              >
                <Calendar size={13} color="var(--lime)" />
                {activeChallenge.dateRangeLabel}
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
              flexWrap: 'wrap',
              paddingTop: '12px',
              borderTop: '1px solid var(--border)',
            }}
          >
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>
                {isQty ? `1 ${activeChallenge.unitLabel.slice(0, -1)}` : 'CONTRIBUTION'}
              </div>
              <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--lime-strong)' }}>
                {isQty ? `₹${activeChallenge.unitPrice.toLocaleString('en-IN')}` : 'Any Amount'}
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={onParticipateClick}
              style={{ flex: '1 1 200px', minHeight: '48px', fontSize: '15px' }}
            >
              Pay / Participate Now
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
