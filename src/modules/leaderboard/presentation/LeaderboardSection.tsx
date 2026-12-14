import { useState } from 'react';
import type { ChallengeDTO } from '../../challenge/application/ChallengeDTO';
import type { LeaderboardEntry, LeaderboardSnapshot } from '../domain/LeaderboardEntry';

interface LeaderboardSectionProps {
  challenge: ChallengeDTO;
  snapshot: LeaderboardSnapshot;
}

type LeaderboardTab = 'TODAY' | 'UNITS' | 'OVERALL';

export function LeaderboardSection({ challenge, snapshot }: LeaderboardSectionProps) {
  const [activeTab, setActiveTab] = useState<LeaderboardTab>('TODAY');

  const tabs: { id: LeaderboardTab; label: string; rows: LeaderboardEntry[] }[] = [
    { id: 'TODAY', label: "Today's Top", rows: snapshot.todayTopContributors },
    { id: 'UNITS', label: 'Top Units', rows: snapshot.topUnits },
    { id: 'OVERALL', label: 'Overall', rows: snapshot.overallLeaders },
  ];

  const current = tabs.find((t) => t.id === activeTab) ?? tabs[0]!;
  const isQty = challenge.type === 'QUANTITY_BASED';

  return (
    <section className="app-card" style={{ padding: '20px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '14px',
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: '14px',
            fontWeight: 700,
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          Leaderboard
        </h2>

        <div className="pill-scroll">
          {tabs.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                className={`btn btn-sm ${active ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {current.rows.length === 0 ? (
        <div
          style={{
            padding: '22px',
            textAlign: 'center',
            color: 'var(--text-muted)',
            fontSize: '13px',
          }}
        >
          No entries yet.
        </div>
      ) : (
        <div>
          {current.rows.map((entry, idx) => (
            <div
              key={`${entry.rank}-${entry.label}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                padding: '12px 4px',
                borderBottom:
                  idx === current.rows.length - 1 ? 'none' : '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                <span
                  style={{
                    width: '26px',
                    textAlign: 'center',
                    fontWeight: 800,
                    fontSize: '13px',
                    color:
                      entry.rank === 1
                        ? 'var(--gold)'
                        : entry.rank === 2
                        ? '#cbd5e1'
                        : entry.rank === 3
                        ? '#fb923c'
                        : 'var(--text-muted)',
                  }}
                >
                  #{entry.rank}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: '14px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {entry.label}
                  </div>
                  <div
                    style={{
                      fontSize: '11.5px',
                      color: 'var(--text-muted)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {entry.subLabel}
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontWeight: 800, fontSize: '14.5px', color: 'var(--lime)' }}>
                  ₹{entry.totalAmount.toLocaleString('en-IN')}
                </div>
                {isQty && (
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 600 }}>
                    {entry.totalQuantity} {challenge.unitLabel}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
