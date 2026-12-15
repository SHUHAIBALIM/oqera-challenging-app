import { useState, type FormEvent } from 'react';
import { ShieldCheck, Plus, Link2, Radio, Trash2, LogOut, ExternalLink } from 'lucide-react';
import type { ChallengeDTO } from '../../challenge/application/ChallengeDTO';
import type { CreateChallengeUseCase } from '../../challenge/application/CreateChallengeUseCase';
import type { SetActiveChallengeUseCase } from '../../challenge/application/SetActiveChallengeUseCase';
import type { UpdateChallengeSettingsUseCase } from '../../challenge/application/UpdateChallengeSettingsUseCase';
import type { ChallengeType } from '../../challenge/domain/ChallengeType';
import {
  CHALLENGE_UI_TEMPLATE_LIST,
  type ChallengeUiTemplateId,
} from '../../challenge/domain/ChallengeUiTemplate';
import type { LoginAdminUseCase } from '../application/LoginAdminUseCase';
import type { ManageAdminsUseCase } from '../application/ManageAdminsUseCase';
import type { AdminUser } from '../domain/AdminUser';

interface SuperAdminPortalProps {
  currentAdmin: AdminUser | null;
  adminsList: AdminUser[];
  challenges: ChallengeDTO[];
  loginAdmin: LoginAdminUseCase;
  manageAdmins: ManageAdminsUseCase;
  createChallenge: CreateChallengeUseCase;
  setActiveChallenge: SetActiveChallengeUseCase;
  updateChallengeSettings: UpdateChallengeSettingsUseCase;
  onAuthSuccess: (admin: AdminUser) => void;
  onLogout: () => void;
  onAdminsChanged: () => void;
}

export function SuperAdminPortal({
  currentAdmin,
  adminsList,
  challenges,
  loginAdmin,
  manageAdmins,
  createChallenge,
  setActiveChallenge,
  updateChallengeSettings,
  onAuthSuccess,
  onLogout,
  onAdminsChanged,
}: SuperAdminPortalProps) {
  const [email, setEmail] = useState('superadmin@oqera.org');
  const [password, setPassword] = useState('super123');
  const [authError, setAuthError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Create challenge
  const [newTitle, setNewTitle] = useState('');
  const [newOrg, setNewOrg] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newSub, setNewSub] = useState('');
  const [newType, setNewType] = useState<ChallengeType>('QUANTITY_BASED');
  const [newUnitPrice, setNewUnitPrice] = useState('150');
  const [newTargetAmount, setNewTargetAmount] = useState('300000');
  const [newTargetQty, setNewTargetQty] = useState('2000');
  const [newUpi, setNewUpi] = useState('org@okicici');
  const [newUiTemplate, setNewUiTemplate] = useState<ChallengeUiTemplateId>('MINIMAL_LIGHT');
  const [newShowTotal, setNewShowTotal] = useState(true);

  // Provision admin
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');
  const [assignedChallengeId, setAssignedChallengeId] = useState(challenges[0]?.id ?? '');

  const isSuperAdmin = currentAdmin?.role === 'SUPER_ADMIN';

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await loginAdmin.execute({ email, password });
    if (!res.ok) {
      setAuthError(res.error.message);
      return;
    }
    if (res.value.role !== 'SUPER_ADMIN') {
      setAuthError('Access denied: Super Admin credentials required.');
      return;
    }
    onAuthSuccess(res.value);
  };

  const handleCreateChallenge = async (e: FormEvent) => {
    e.preventDefault();
    const res = await createChallenge.execute({
      shortCode: newCode,
      organizationName: newOrg,
      title: newTitle,
      subtitle: newSub,
      type: newType,
      unitLabel: newType === 'QUANTITY_BASED' ? 'Packs' : 'INR',
      unitPrice: Number(newUnitPrice) || 100,
      targetQuantity: Number(newTargetQty) || 1000,
      targetAmount: Number(newTargetAmount) || 100000,
      upiId: newUpi,
      upiPayeeName: newOrg,
      uiTemplate: newUiTemplate,
      showTotalAmountCollected: newShowTotal,
      makeActive: true,
    });
    if (!res.ok) {
      setNotice(res.error.message);
      return;
    }
    setNewTitle('');
    setNewOrg('');
    setNewCode('');
    setNewSub('');
    setNotice(`Challenge created with link /${res.value.props.shortCode}`);
  };

  const handleCreateAdmin = async (e: FormEvent) => {
    e.preventDefault();
    const res = await manageAdmins.create({
      name: newAdminName,
      email: newAdminEmail,
      password: newAdminPass,
      assignedChallengeId: assignedChallengeId || undefined,
    });
    if (!res.ok) {
      setNotice(res.error.message);
      return;
    }
    setNewAdminName('');
    setNewAdminEmail('');
    setNewAdminPass('');
    onAdminsChanged();
    setNotice(`Admin provisioned: ${res.value.email}`);
  };

  if (!isSuperAdmin) {
    return (
      <div className="page-container" style={{ maxWidth: '460px', paddingTop: '48px' }}>
        <div className="app-card" style={{ padding: '24px', display: 'grid', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldCheck size={22} color="var(--lime)" />
            <h1 style={{ margin: 0, fontSize: '22px' }}>Super Admin Console</h1>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'grid', gap: '12px' }}>
            <div>
              <label className="field-label">Super Admin Email</label>
              <input
                type="email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="field-label">Password</label>
              <input
                type="password"
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {authError && (
              <div style={{ color: 'var(--danger)', fontSize: '13px', fontWeight: 600 }}>
                {authError}
              </div>
            )}
            <button type="submit" className="btn btn-primary">
              Sign In to Super Admin
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ maxWidth: '900px' }}>
      <div
        className="app-card"
        style={{
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ShieldCheck size={20} color="var(--lime)" />
          <div>
            <h1 style={{ margin: 0, fontSize: '20px' }}>Super Admin Console</h1>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Dedicated Challenge &amp; Admin Setup Portal ({currentAdmin.email})
            </div>
          </div>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={onLogout}>
          <LogOut size={14} /> Logout
        </button>
      </div>

      {notice && (
        <div
          className="app-card"
          style={{
            padding: '12px 16px',
            background: 'var(--lime-soft)',
            borderColor: 'var(--lime)',
            color: 'var(--lime-strong)',
            fontWeight: 600,
            fontSize: '13.5px',
          }}
        >
          {notice}
        </div>
      )}

      {/* Existing Challenges & Unique Links */}
      <section className="app-card" style={{ padding: '18px', display: 'grid', gap: '12px' }}>
        <h2 style={{ margin: 0, fontSize: '18px' }}>Challenges &amp; Unique Short Links</h2>
        <div style={{ display: 'grid', gap: '10px' }}>
          {challenges.map((c) => {
            const url = `${window.location.origin}${import.meta.env.BASE_URL}${c.shortCode}`;
            return (
              <div
                key={c.id}
                style={{
                  padding: '12px',
                  borderRadius: '8px',
                  background: 'var(--bg)',
                  border: c.isActive ? '1.5px solid var(--lime)' : '1px solid var(--border)',
                  display: 'grid',
                  gap: '10px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '15px' }}>{c.title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {c.organizationName} • <code>/{c.shortCode}</code>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline btn-sm"
                      style={{ textDecoration: 'none' }}
                    >
                      <ExternalLink size={13} /> Open
                    </a>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={async () => {
                        await navigator.clipboard.writeText(url);
                        setNotice(`Copied ${url}`);
                      }}
                    >
                      <Link2 size={13} /> Copy Link
                    </button>
                    {c.isActive ? (
                      <span className="status-badge badge-approved">
                        <Radio size={12} /> Active
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={async () => {
                          const res = await setActiveChallenge.execute(c.id);
                          if (res.ok) setNotice(`${c.title} is now Active`);
                        }}
                      >
                        Set Active
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <select
                    className="input-field"
                    style={{ flex: 1, minHeight: '36px', padding: '4px 8px', fontSize: '13px' }}
                    value={c.uiTemplate}
                    onChange={(e) =>
                      void updateChallengeSettings.execute({
                        challengeId: c.id,
                        uiTemplate: e.target.value as ChallengeUiTemplateId,
                        showTotalAmountCollected: c.showTotalAmountCollected,
                      })
                    }
                  >
                    {CHALLENGE_UI_TEMPLATE_LIST.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        UI Template: {tpl.name}
                      </option>
                    ))}
                  </select>

                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      checked={c.showTotalAmountCollected}
                      onChange={(e) =>
                        void updateChallengeSettings.execute({
                          challengeId: c.id,
                          uiTemplate: c.uiTemplate,
                          showTotalAmountCollected: e.target.checked,
                        })
                      }
                    />
                    Show Total Collected ₹
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Create Challenge */}
      <section className="app-card" style={{ padding: '18px' }}>
        <h2 style={{ margin: '0 0 12px', fontSize: '18px' }}>Create New Challenge</h2>
        <form onSubmit={handleCreateChallenge} style={{ display: 'grid', gap: '10px' }}>
          <div className="form-grid-2">
            <input className="input-field" placeholder="Challenge Title *" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} required />
            <input className="input-field" placeholder="Organization Name *" value={newOrg} onChange={(e) => setNewOrg(e.target.value)} required />
            <input className="input-field" placeholder="Short Link Code (4-5 chars) *" value={newCode} onChange={(e) => setNewCode(e.target.value)} required />
            <input className="input-field" placeholder="Subtitle / Pricing *" value={newSub} onChange={(e) => setNewSub(e.target.value)} required />
            <select className="input-field" value={newType} onChange={(e) => setNewType(e.target.value as ChallengeType)}>
              <option value="QUANTITY_BASED">Quantity-Based</option>
              <option value="DIRECT_FUND">Direct Fund</option>
            </select>
            <input type="number" className="input-field" placeholder="Unit Price (₹)" value={newUnitPrice} onChange={(e) => setNewUnitPrice(e.target.value)} />
            <input type="number" className="input-field" placeholder="Target Amount (₹)" value={newTargetAmount} onChange={(e) => setNewTargetAmount(e.target.value)} />
            <input type="number" className="input-field" placeholder="Target Quantity" value={newTargetQty} onChange={(e) => setNewTargetQty(e.target.value)} />
            <input className="input-field" placeholder="Organizer UPI ID *" value={newUpi} onChange={(e) => setNewUpi(e.target.value)} required />
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
              <input type="checkbox" checked={newShowTotal} onChange={(e) => setNewShowTotal(e.target.checked)} />
              Show Total Collected
            </label>
          </div>

          <div className="field-label" style={{ marginTop: '4px' }}>Choose UI Design Template (8 Options)</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '8px' }}>
            {CHALLENGE_UI_TEMPLATE_LIST.map((tpl) => {
              const selected = newUiTemplate === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setNewUiTemplate(tpl.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '9px 10px',
                    borderRadius: '8px',
                    border: selected ? '2px solid var(--lime)' : '1px solid var(--border)',
                    background: tpl.previewBg,
                    color: tpl.isDark ? '#ffffff' : '#141413',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{
                      width: '14px',
                      height: '14px',
                      borderRadius: '999px',
                      background: tpl.previewAccent,
                      flexShrink: 0,
                    }}
                  />
                  {tpl.name}
                </button>
              );
            })}
          </div>

          <button type="submit" className="btn btn-primary">
            <Plus size={15} /> Create &amp; Activate Challenge
          </button>
        </form>
      </section>

      {/* Provision Standard Admins */}
      <section className="app-card" style={{ padding: '18px', display: 'grid', gap: '12px' }}>
        <h2 style={{ margin: 0, fontSize: '18px' }}>Admin Panel Setup (Provision Standard Admins)</h2>
        <form onSubmit={handleCreateAdmin} className="form-grid-2">
          <input className="input-field" placeholder="Admin Name *" value={newAdminName} onChange={(e) => setNewAdminName(e.target.value)} required />
          <input type="email" className="input-field" placeholder="Email *" value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} required />
          <input type="password" className="input-field" placeholder="Password *" value={newAdminPass} onChange={(e) => setNewAdminPass(e.target.value)} required />
          <select className="input-field" value={assignedChallengeId} onChange={(e) => setAssignedChallengeId(e.target.value)}>
            {challenges.map((c) => (
              <option key={c.id} value={c.id}>
                Assign: {c.title}
              </option>
            ))}
          </select>
          <button type="submit" className="btn btn-primary" style={{ gridColumn: '1 / -1' }}>
            <Plus size={15} /> Provision Admin Account
          </button>
        </form>

        <div style={{ display: 'grid', gap: '8px' }}>
          {adminsList.map((a) => (
            <div
              key={a.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 12px',
                borderRadius: '8px',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                fontSize: '13px',
              }}
            >
              <div>
                <strong>{a.name}</strong> ({a.role}) — {a.email}
              </div>
              {a.role !== 'SUPER_ADMIN' && (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={async () => {
                    await manageAdmins.remove(a.id);
                    onAdminsChanged();
                  }}
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
