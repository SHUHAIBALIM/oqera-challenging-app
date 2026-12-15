import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import {
  Shield,
  ArrowRight,
  Share2,
  Check,
  UserCheck,
  Newspaper,
  BarChart3,
  Trophy,
  FileText,
} from 'lucide-react';
import { createAppContainer } from './shared/infrastructure/di/Container';
import type { ChallengeDTO } from './modules/challenge/application/ChallengeDTO';
import { CHALLENGE_UI_TEMPLATES } from './modules/challenge/domain/ChallengeUiTemplate';
import { ChallengeBanner } from './modules/challenge/presentation/ChallengeBanner';
import { ProgressTracker } from './modules/challenge/presentation/ProgressTracker';
import type { LeaderboardSnapshot } from './modules/leaderboard/domain/LeaderboardEntry';
import { LeaderboardSection } from './modules/leaderboard/presentation/LeaderboardSection';
import type { ParticipationDTO } from './modules/participation/application/ParticipationDTO';
import { ParticipateModal } from './modules/participation/presentation/ParticipateModal';
import type { AdminUser } from './modules/auth/domain/AdminUser';
import { AdminLoginModal } from './modules/auth/presentation/AdminLoginModal';
import { AdminDashboard } from './modules/auth/presentation/AdminDashboard';
import { SuperAdminPortal } from './modules/auth/presentation/SuperAdminPortal';
import type { DocumentTemplate } from './modules/document/domain/DocumentTemplate';
import { ParticipationSuccessModal } from './modules/document/presentation/ParticipationSuccessModal';
import type { VolunteerProps } from './modules/volunteer/domain/Volunteer';
import { VolunteerModal } from './modules/volunteer/presentation/VolunteerModal';
import type { ChallengeContentItem } from './modules/content/domain/ChallengeContentItem';
import { NewsFeedSection } from './modules/content/presentation/NewsFeedSection';
import { ChallengeContentSection } from './modules/content/presentation/ChallengeContentSection';

function getRouteInfo(): { isSuperAdminRoute: boolean; shortCode?: string } {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const rawPath = window.location.pathname;
  const withoutBase = base && rawPath.startsWith(base) ? rawPath.slice(base.length) : rawPath;
  const path = withoutBase.replace(/^\/+|\/+$/g, '').toLowerCase();

  if (path === 'superadmin') {
    return { isSuperAdminRoute: true };
  }
  if (/^[a-z0-9]{4,5}$/i.test(path)) {
    return { isSuperAdminRoute: false, shortCode: path };
  }
  return { isSuperAdminRoute: false };
}

function scrollToSection(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 68;
  window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
}

export function App() {
  const container = useMemo(() => createAppContainer(), []);
  const route = useMemo(() => getRouteInfo(), []);

  const [challenges, setChallenges] = useState<ChallengeDTO[]>([]);
  const [activeChallenge, setActiveChallenge] = useState<ChallengeDTO | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardSnapshot>({
    todayTopContributors: [],
    topUnits: [],
    overallLeaders: [],
  });
  const [participations, setParticipations] = useState<ParticipationDTO[]>([]);
  const [volunteers, setVolunteers] = useState<VolunteerProps[]>([]);
  const [contentItems, setContentItems] = useState<ChallengeContentItem[]>([]);
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [adminsList, setAdminsList] = useState<AdminUser[]>([]);
  const [admin, setAdmin] = useState<AdminUser | null>(() => container.authService.getCurrentAdmin());

  const [showParticipateModal, setShowParticipateModal] = useState(false);
  const [showVolunteerModal, setShowVolunteerModal] = useState(false);
  const [completedEntry, setCompletedEntry] = useState<ParticipationDTO | null>(null);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [activeNav, setActiveNav] = useState<'PROGRESS' | 'TOPPERS' | 'FEED' | 'DETAILS'>('PROGRESS');
  const [copiedLink, setCopiedLink] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const refreshAdmins = useCallback(async () => {
    const list = await container.manageAdmins.list();
    setAdminsList(list);
  }, [container]);

  const refreshData = useCallback(async () => {
    const [allChallenges, resolvedChallenge] = await Promise.all([
      container.getChallenges.execute(),
      container.getChallenges.getByShortCodeOrActive(route.shortCode),
    ]);

    setChallenges(allChallenges);
    setActiveChallenge(resolvedChallenge);

    if (!resolvedChallenge) return;

    const [lb, rows, vols, docs, tpls] = await Promise.all([
      container.getLeaderboard.execute(resolvedChallenge.id),
      container.listParticipations.execute({ challengeId: resolvedChallenge.id }),
      container.listVolunteers.execute(resolvedChallenge.id),
      container.listContent.execute(resolvedChallenge.id),
      container.manageTemplates.list(resolvedChallenge.id),
    ]);
    setLeaderboard(lb);
    setParticipations(rows);
    setVolunteers(vols);
    setContentItems(docs);
    setTemplates(tpls);
  }, [container, route.shortCode]);

  useEffect(() => {
    void refreshData();
    void refreshAdmins();
  }, [refreshData, refreshAdmins]);

  useEffect(() => {
    const events = [
      'ParticipationCreated',
      'ParticipationUpdated',
      'ParticipationReviewed',
      'ActiveChallengeChanged',
      'VolunteerChanged',
      'ChallengeContentChanged',
      'DocumentTemplateChanged',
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
    if (admin && admin.role === 'ADMIN') {
      setShowAdminPanel((prev) => {
        const next = !prev;
        if (next) setTimeout(() => scrollToSection('section-admin'), 50);
        return next;
      });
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

  if (route.isSuperAdminRoute) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
        <SuperAdminPortal
          currentAdmin={admin}
          adminsList={adminsList}
          challenges={challenges}
          loginAdmin={container.loginAdmin}
          manageAdmins={container.manageAdmins}
          createChallenge={container.createChallenge}
          setActiveChallenge={container.setActiveChallenge}
          updateChallengeSettings={container.updateChallengeSettings}
          onAuthSuccess={(loggedIn) => setAdmin(loggedIn)}
          onLogout={handleLogout}
          onAdminsChanged={() => void refreshAdmins()}
        />
      </div>
    );
  }

  const themeVars = activeChallenge
    ? (CHALLENGE_UI_TEMPLATES[activeChallenge.uiTemplate]?.cssVars as CSSProperties)
    : undefined;

  return (
    <div style={{ ...themeVars, minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Top Immediately Visible Menu — Progress is default */}
      <header className="top-nav">
        <div className="top-nav-inner">
          <nav className="top-nav-links" aria-label="Primary menu">
            <button
              type="button"
              className={`nav-item ${activeNav === 'PROGRESS' ? 'active' : ''}`}
              onClick={() => {
                setActiveNav('PROGRESS');
                scrollToSection('section-progress');
              }}
            >
              <BarChart3 size={14} /> Progress
            </button>
            <button
              type="button"
              className={`nav-item ${activeNav === 'TOPPERS' ? 'active' : ''}`}
              onClick={() => {
                setActiveNav('TOPPERS');
                scrollToSection('section-toppers');
              }}
            >
              <Trophy size={14} /> Toppers
            </button>
            <button
              type="button"
              className={`nav-item ${activeNav === 'FEED' ? 'active' : ''}`}
              onClick={() => {
                setActiveNav('FEED');
                scrollToSection('section-feed');
              }}
            >
              <Newspaper size={14} /> Feed
            </button>
            <button
              type="button"
              className={`nav-item ${activeNav === 'DETAILS' ? 'active' : ''}`}
              onClick={() => {
                setActiveNav('DETAILS');
                scrollToSection('section-details');
              }}
            >
              <FileText size={14} /> Details
            </button>
            <button type="button" className="nav-item" onClick={() => setShowVolunteerModal(true)}>
              <UserCheck size={14} /> Volunteer
            </button>
            <button type="button" className="nav-item" onClick={handleAdminClick}>
              <Shield size={14} /> Admin
            </button>
          </nav>

          {activeChallenge && (
            <button
              type="button"
              className="btn btn-primary btn-sm desktop-only"
              onClick={() => setShowParticipateModal(true)}
            >
              Pay Now
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      </header>

      <main className="page-container">
        {toast && (
          <div
            className="app-card"
            style={{
              padding: '11px 14px',
              background: 'var(--lime-soft)',
              borderColor: 'var(--lime)',
              color: 'var(--lime-strong)',
              fontWeight: 600,
              fontSize: '13.5px',
            }}
          >
            {toast}
          </div>
        )}

        {activeChallenge && (
          <>
            <ChallengeBanner activeChallenge={activeChallenge} />

            <ProgressTracker
              challenge={activeChallenge}
              onParticipateClick={() => setShowParticipateModal(true)}
            />

            {admin && admin.role === 'ADMIN' && showAdminPanel && (
              <AdminDashboard
                admin={admin}
                challenge={activeChallenge}
                participations={participations}
                volunteers={volunteers}
                contentItems={contentItems}
                templates={templates}
                createParticipation={container.createParticipation}
                updateParticipation={container.updateParticipation}
                reviewPayment={container.reviewPayment}
                registerVolunteer={container.registerVolunteer}
                removeVolunteer={container.removeVolunteer}
                addContent={container.addContent}
                removeContent={container.removeContent}
                manageTemplates={container.manageTemplates}
                onOpenDocuments={(entry) => setCompletedEntry(entry)}
                onLogout={handleLogout}
                onActionMessage={showToast}
              />
            )}

            <div className="editorial-grid">
              <div style={{ display: 'grid', gap: '20px' }}>
                <LeaderboardSection challenge={activeChallenge} snapshot={leaderboard} />
              </div>

              <div className="editorial-sidebar">
                <NewsFeedSection items={contentItems} />
                <ChallengeContentSection challenge={activeChallenge} items={contentItems} />
              </div>
            </div>
          </>
        )}
      </main>

      {activeChallenge && (
        <div className="mobile-sticky-bar">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleShareLink}
            title="Copy challenge link"
            style={{ minWidth: '42px', padding: '0 10px' }}
          >
            {copiedLink ? <Check size={16} color="var(--lime)" /> : <Share2 size={16} />}
          </button>

          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1, minHeight: '44px' }}
            onClick={() => setShowParticipateModal(true)}
          >
            Pay / Participate
            <ArrowRight size={16} />
          </button>
        </div>
      )}

      {showParticipateModal && activeChallenge && (
        <ParticipateModal
          challenge={activeChallenge}
          checkPhoneParticipation={container.checkPhoneParticipation}
          createParticipation={container.createParticipation}
          documentGenerator={container.documentGenerator}
          templates={templates}
          onClose={() => setShowParticipateModal(false)}
          onSuccess={(participation, message) => {
            showToast(message);
            setCompletedEntry(participation);
          }}
        />
      )}

      {showVolunteerModal && activeChallenge && (
        <VolunteerModal
          challenge={activeChallenge}
          registerVolunteer={container.registerVolunteer}
          loginVolunteer={container.loginVolunteer}
          onClose={() => setShowVolunteerModal(false)}
          onSuccess={showToast}
        />
      )}

      {completedEntry && activeChallenge && (
        <ParticipationSuccessModal
          challenge={activeChallenge}
          participation={completedEntry}
          documentGenerator={container.documentGenerator}
          templates={templates}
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
            setTimeout(() => scrollToSection('section-admin'), 50);
          }}
        />
      )}
    </div>
  );
}
