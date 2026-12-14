import { useCallback, useEffect, useMemo, useState } from 'react';
import { Shield, ArrowRight, Share2, Check } from 'lucide-react';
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
  const [copiedLink, setCopiedLink] = useState(false);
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

  const handleShareLink = async () => {
    if (!activeChallenge) return;
    const url = `${window.location.origin}${import.meta.env.BASE_URL}${activeChallenge.shortCode}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
      showToast(`Link copied: /${activeChallenge.shortCode}`);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="app-shell">
      {toast && (
        <div
          className="app-card"
          style={{
            padding: '11px 14px',
            background: 'var(--lime-soft)',
            borderColor: '#86efac',
            color: 'var(--lime-strong)',
            fontWeight: 700,
            fontSize: '13px',
          }}
        >
          {toast}
        </div>
      )}

      {activeChallenge && (
        <>
          <ChallengeBanner activeChallenge={activeChallenge} />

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
        </>
      )}

      {activeChallenge && (
        <nav className="app-bottom-bar" aria-label="App navigation">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleShareLink}
            title="Copy short link"
            style={{ minWidth: '44px', padding: '0 10px' }}
          >
            {copiedLink ? <Check size={16} color="var(--lime)" /> : <Share2 size={16} />}
          </button>

          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1, minHeight: '46px', fontSize: '15px' }}
            onClick={() => setShowParticipateModal(true)}
          >
            Pay / Participate
            <ArrowRight size={16} />
          </button>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleAdminClick}
            title="Admin"
            style={{ minWidth: '44px', padding: '0 10px' }}
          >
            <Shield size={16} />
          </button>
        </nav>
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
