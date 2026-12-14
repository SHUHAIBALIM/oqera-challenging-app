import { useCallback, useEffect, useMemo, useState } from 'react';
import { Shield, ArrowRight } from 'lucide-react';
import { createAppContainer } from './shared/infrastructure/di/Container';
import type { ChallengeDTO } from './modules/challenge/application/ChallengeDTO';
import { ChallengeBanner } from './modules/challenge/presentation/ChallengeBanner';
import { ProgressTracker } from './modules/challenge/presentation/ProgressTracker';
import type { LeaderboardSnapshot } from './modules/leaderboard/domain/LeaderboardEntry';
import { LeaderboardSection } from './modules/leaderboard/presentation/LeaderboardSection';
import type { ParticipationDTO } from './modules/participation/application/ParticipationDTO';
import { ParticipateModal } from './modules/participation/presentation/ParticipateModal';
import type { AdminUser } from './modules/auth/domain/AdminUser';
import { AdminLoginModal } from './modules/auth/presentation/AdminLoginModal';
import { AdminDashboard } from './modules/auth/presentation/AdminDashboard';
import { ParticipationSuccessModal } from './modules/document/presentation/ParticipationSuccessModal';

function getShortCodeFromUrl(): string | undefined {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const rawPath = window.location.pathname;
  const withoutBase = base && rawPath.startsWith(base) ? rawPath.slice(base.length) : rawPath;
  const path = withoutBase.replace(/^\/+|\/+$/g, '');
  if (/^[a-z0-9]{4,5}$/i.test(path)) {
    return path.toLowerCase();
  }
  return undefined;
}

export function App() {
  const container = useMemo(() => createAppContainer(), []);

  const [challenges, setChallenges] = useState<ChallengeDTO[]>([]);
  const [activeChallenge, setActiveChallenge] = useState<ChallengeDTO | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardSnapshot>({
    todayTopContributors: [],
    topUnits: [],
    overallLeaders: [],
  });
  const [participations, setParticipations] = useState<ParticipationDTO[]>([]);
  const [admin, setAdmin] = useState<AdminUser | null>(() => container.authService.getCurrentAdmin());

  const [showParticipateModal, setShowParticipateModal] = useState(false);
  const [completedEntry, setCompletedEntry] = useState<ParticipationDTO | null>(null);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const refreshData = useCallback(async () => {
    const shortCode = getShortCodeFromUrl();
    const [allChallenges, resolvedChallenge] = await Promise.all([
      container.getChallenges.execute(),
      container.getChallenges.getByShortCodeOrActive(shortCode),
    ]);

    setChallenges(allChallenges);
    setActiveChallenge(resolvedChallenge);

    if (!resolvedChallenge) return;

    const [lb, rows] = await Promise.all([
      container.getLeaderboard.execute(resolvedChallenge.id),
      container.listParticipations.execute({ challengeId: resolvedChallenge.id }),
    ]);
    setLeaderboard(lb);
    setParticipations(rows);
  }, [container]);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  useEffect(() => {
    const events = [
      'ParticipationCreated',
      'ParticipationUpdated',
      'ParticipationReviewed',
      'ActiveChallengeChanged',
    ];
    const unsubs = events.map((evt) =>
      container.eventBus.subscribe(evt, () => {
        void refreshData();
      })
    );
    return () => {
      for (const unsub of unsubs) unsub();
    };
  }, [container.eventBus, refreshData]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  const handleAdminClick = () => {
    if (admin) {
      setShowAdminPanel((prev) => !prev);
    } else {
      setShowAdminLogin(true);
    }
  };

  const handleLogout = async () => {
    await container.authService.logout();
    setAdmin(null);
    setShowAdminPanel(false);
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '92px' }}>
      <main className="container" style={{ marginTop: '16px', display: 'grid', gap: '16px' }}>
        {toast && (
          <div
            className="app-card"
            style={{
              padding: '12px 14px',
              background: 'var(--lime-soft)',
              borderColor: 'rgba(163, 230, 53, 0.35)',
              color: 'var(--lime)',
              fontWeight: 700,
              fontSize: '13.5px',
            }}
          >
            {toast}
          </div>
        )}

        {activeChallenge && (
          <>
            <ChallengeBanner
              activeChallenge={activeChallenge}
              onParticipateClick={() => setShowParticipateModal(true)}
            />

            <ProgressTracker challenge={activeChallenge} />

            {admin && showAdminPanel && (
              <AdminDashboard
                admin={admin}
                challenges={challenges}
                challenge={activeChallenge}
                participations={participations}
                setActiveChallenge={container.setActiveChallenge}
                createParticipation={container.createParticipation}
                updateParticipation={container.updateParticipation}
                reviewPayment={container.reviewPayment}
                onOpenDocuments={(entry) => setCompletedEntry(entry)}
                onLogout={handleLogout}
                onActionMessage={showToast}
              />
            )}

            <LeaderboardSection challenge={activeChallenge} snapshot={leaderboard} />

            <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '4px' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleAdminClick}
                style={{ opacity: 0.65 }}
              >
                <Shield size={13} />
                {admin ? (showAdminPanel ? 'Close Admin' : 'Admin') : 'Admin'}
              </button>
            </div>
          </>
        )}
      </main>

      {activeChallenge && (
        <div className="mobile-sticky-cta">
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700 }}>
              {activeChallenge.type === 'QUANTITY_BASED'
                ? `1 ${activeChallenge.unitLabel.slice(0, -1)}`
                : 'Contribute'}
            </div>
            <div style={{ fontSize: '17px', fontWeight: 800, color: 'var(--lime)' }}>
              {activeChallenge.type === 'QUANTITY_BASED'
                ? `₹${activeChallenge.unitPrice}`
                : 'Any Amount'}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1, minHeight: '46px' }}
            onClick={() => setShowParticipateModal(true)}
          >
            Pay / Participate Now
            <ArrowRight size={16} />
          </button>
        </div>
      )}

      {showParticipateModal && activeChallenge && (
        <ParticipateModal
          challenge={activeChallenge}
          createParticipation={container.createParticipation}
          onClose={() => setShowParticipateModal(false)}
          onSuccess={(participation, message) => {
            showToast(message);
            setCompletedEntry(participation);
          }}
        />
      )}

      {completedEntry && activeChallenge && (
        <ParticipationSuccessModal
          challenge={activeChallenge}
          participation={completedEntry}
          documentGenerator={container.documentGenerator}
          onClose={() => setCompletedEntry(null)}
        />
      )}

      {showAdminLogin && (
        <AdminLoginModal
          loginAdmin={container.loginAdmin}
          onClose={() => setShowAdminLogin(false)}
          onSuccess={(loggedInAdmin) => {
            setAdmin(loggedInAdmin);
            setShowAdminPanel(true);
          }}
        />
      )}
    </div>
  );
}
