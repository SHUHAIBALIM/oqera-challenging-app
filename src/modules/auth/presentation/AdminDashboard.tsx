import { useState, type FormEvent } from 'react';
import { Check, X, Plus, Edit3, ShieldCheck, LogOut, Eye, Link2, Radio, Sparkles } from 'lucide-react';
import type { ChallengeDTO } from '../../challenge/application/ChallengeDTO';
import type { SetActiveChallengeUseCase } from '../../challenge/application/SetActiveChallengeUseCase';
import type { CreateParticipationUseCase } from '../../participation/application/CreateParticipationUseCase';
import type { ParticipationDTO } from '../../participation/application/ParticipationDTO';
import type { ReviewPaymentUseCase } from '../../participation/application/ReviewPaymentUseCase';
import type { UpdateParticipationUseCase } from '../../participation/application/UpdateParticipationUseCase';
import { PaymentStatus } from '../../participation/domain/PaymentStatus';
import { PaymentMethod } from '../../payment/domain/PaymentMethod';
import type { AdminUser } from '../domain/AdminUser';

interface AdminDashboardProps {
  admin: AdminUser;
  challenges: ChallengeDTO[];
  challenge: ChallengeDTO;
  participations: ParticipationDTO[];
  setActiveChallenge: SetActiveChallengeUseCase;
  createParticipation: CreateParticipationUseCase;
  updateParticipation: UpdateParticipationUseCase;
  reviewPayment: ReviewPaymentUseCase;
  onOpenDocuments: (entry: ParticipationDTO) => void;
  onLogout: () => void;
  onActionMessage: (msg: string) => void;
}

type StatusFilter = 'ALL' | PaymentStatus;

export function AdminDashboard({
  challenges,
  challenge,
  participations,
  setActiveChallenge,
  createParticipation,
  updateParticipation,
  reviewPayment,
  onOpenDocuments,
  onLogout,
  onActionMessage,
}: AdminDashboardProps) {
  const [filter, setFilter] = useState<StatusFilter>('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ParticipationDTO | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [qtyOrAmount, setQtyOrAmount] = useState('1');
  const [locality, setLocality] = useState('');
  const [ward, setWard] = useState('');
  const [panchayat, setPanchayat] = useState('Tavanur Panchayat');
  const [district, setDistrict] = useState('Malappuram');
  const [state, setState] = useState('Kerala');
  const [status, setStatus] = useState<PaymentStatus>(PaymentStatus.APPROVED);
  const [formError, setFormError] = useState<string | null>(null);

  const isQty = challenge.type === 'QUANTITY_BASED';

  const openAddForm = () => {
    setEditingEntry(null);
    setName('');
    setPhone('');
    setQtyOrAmount(isQty ? '1' : '500');
    setLocality('');
    setWard('');
    setPanchayat('Tavanur Panchayat');
    setDistrict('Malappuram');
    setState('Kerala');
    setStatus(PaymentStatus.APPROVED);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditForm = (entry: ParticipationDTO) => {
    setEditingEntry(entry);
    setName(entry.participantName);
    setPhone(entry.phoneNumber);
    setQtyOrAmount(String(isQty ? entry.quantity : entry.amount));
    setLocality(entry.location.locality);
    setWard(entry.location.ward);
    setPanchayat(entry.location.panchayatOrMunicipality);
    setDistrict(entry.location.district);
    setState(entry.location.state);
    setStatus(entry.paymentStatus);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSaveManual = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsedNum = Number(qtyOrAmount);
    if (!Number.isFinite(parsedNum) || parsedNum <= 0) {
      setFormError('Quantity / Amount must be positive.');
      return;
    }

    if (editingEntry) {
      const res = await updateParticipation.execute({
        id: editingEntry.id,
        participantName: name,
        phoneNumber: phone,
        quantityOrAmount: parsedNum,
        location: {
          locality,
          ward,
          panchayatOrMunicipality: panchayat,
          district,
          state,
        },
        paymentStatus: status,
      });

      if (!res.ok) {
        setFormError(res.error.message);
        return;
      }

      setFormOpen(false);
      onActionMessage(`Updated ${res.value.participantName}`);
      return;
    }

    const res = await createParticipation.execute({
      challengeId: challenge.id,
      participantName: name,
      phoneNumber: phone,
      quantityOrAmount: parsedNum,
      location: {
        locality,
        ward,
        panchayatOrMunicipality: panchayat,
        district,
        state,
      },
      paymentMethod: PaymentMethod.CASH_VOLUNTEER,
      isManualEntry: true,
      manualStatusOverride: status,
    });

    if (!res.ok) {
      setFormError(res.error.message);
      return;
    }

    setFormOpen(false);
    onActionMessage(res.value.message);
  };

  const handleReview = async (id: string, decision: 'APPROVE' | 'REJECT') => {
    const res = await reviewPayment.execute({ participationId: id, decision });
    if (res.ok) {
      onActionMessage(`${res.value.participantName}: ${res.value.paymentStatus}`);
    }
  };

  const counts = {
    ALL: participations.length,
    PENDING: participations.filter((p) => p.paymentStatus === PaymentStatus.PENDING).length,
    APPROVED: participations.filter((p) => p.paymentStatus === PaymentStatus.APPROVED).length,
    REJECTED: participations.filter((p) => p.paymentStatus === PaymentStatus.REJECTED).length,
  };

  const filtered = participations.filter((p) => filter === 'ALL' || p.paymentStatus === filter);

  return (
    <section className="app-card" style={{ padding: '16px', borderColor: 'var(--primary)' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          paddingBottom: '12px',
          borderBottom: '1px solid var(--border)',
          marginBottom: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={18} color="var(--primary)" />
          <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>Admin Panel</h2>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={openAddForm}>
            <Plus size={14} /> Add Entry
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={onLogout}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gap: '8px',
          marginBottom: '14px',
          padding: '12px',
          borderRadius: '12px',
          background: 'var(--surface-muted)',
          border: '1px solid var(--border)',
        }}
      >
        <div style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)' }}>
          CHALLENGE LINKS (ONLY 1 ACTIVE AT A TIME)
        </div>
        <div style={{ display: 'grid', gap: '8px' }}>
          {challenges.map((c) => {
            const url = `${window.location.origin}/${c.shortCode}`;
            return (
              <div
                key={c.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  flexWrap: 'wrap',
                  padding: '8px 10px',
                  borderRadius: '10px',
                  background: 'var(--surface)',
                  border: c.isActive ? '1.5px solid var(--primary)' : '1px solid var(--border)',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '13.5px' }}>{c.title}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    <code>/{c.shortCode}</code>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={async () => {
                      await navigator.clipboard.writeText(url);
                      onActionMessage(`Copied /${c.shortCode}`);
                    }}
                  >
                    <Link2 size={13} /> Copy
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
                        if (res.ok) {
                          window.history.replaceState(null, '', `/${c.shortCode}`);
                          onActionMessage(`${c.title} is now Active`);
                        }
                      }}
                    >
                      Set Active
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="pill-scroll" style={{ marginBottom: '12px' }}>
        {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as StatusFilter[]).map((st) => (
          <button
            key={st}
            type="button"
            className={`btn btn-sm ${filter === st ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFilter(st)}
          >
            {st} ({counts[st]})
          </button>
        ))}
      </div>

      {formOpen && (
        <form
          onSubmit={handleSaveManual}
          style={{
            background: 'var(--surface-muted)',
            border: '1px solid var(--border-strong)',
            borderRadius: '12px',
            padding: '14px',
            marginBottom: '14px',
            display: 'grid',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '14px' }}>
              {editingEntry ? 'Edit Participant' : 'Manual Entry'}
            </strong>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setFormOpen(false)}>
              <X size={14} />
            </button>
          </div>

          <div className="form-grid-2">
            <div>
              <label className="field-label">Name *</label>
              <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div>
              <label className="field-label">Phone *</label>
              <input className="input-field" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <div>
              <label className="field-label">{isQty ? `${challenge.unitLabel} *` : 'Amount (₹) *'}</label>
              <input
                type="number"
                min={1}
                className="input-field"
                value={qtyOrAmount}
                onChange={(e) => setQtyOrAmount(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="field-label">Status</label>
              <select
                className="input-field"
                value={status}
                onChange={(e) => setStatus(e.target.value as PaymentStatus)}
              >
                <option value={PaymentStatus.APPROVED}>Approved</option>
                <option value={PaymentStatus.PENDING}>Pending</option>
                <option value={PaymentStatus.REJECTED}>Rejected</option>
              </select>
            </div>
            <div>
              <label className="field-label">Locality *</label>
              <input className="input-field" value={locality} onChange={(e) => setLocality(e.target.value)} required />
            </div>
            <div>
              <label className="field-label">Ward *</label>
              <input className="input-field" value={ward} onChange={(e) => setWard(e.target.value)} required />
            </div>
            <div>
              <label className="field-label">Panchayat / Municipality *</label>
              <input className="input-field" value={panchayat} onChange={(e) => setPanchayat(e.target.value)} required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <label className="field-label">District *</label>
                <input className="input-field" value={district} onChange={(e) => setDistrict(e.target.value)} required />
              </div>
              <div>
                <label className="field-label">State *</label>
                <input className="input-field" value={state} onChange={(e) => setState(e.target.value)} required />
              </div>
            </div>
          </div>

          {formError && <div style={{ color: 'var(--danger)', fontSize: '13px', fontWeight: 700 }}>{formError}</div>}

          <button type="submit" className="btn btn-primary">
            {editingEntry ? 'Save Changes' : 'Save Entry'}
          </button>
        </form>
      )}

      {/* Mobile Card List */}
      <div className="mobile-only" style={{ display: 'grid', gap: '10px' }}>
        {filtered.map((item) => (
          <div
            key={item.id}
            style={{
              border: '1px solid var(--border)',
              borderRadius: '12px',
              padding: '12px',
              background: 'var(--bg)',
              display: 'grid',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: '14.5px' }}>{item.participantName}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {item.phoneNumber} • {item.location.ward}, {item.location.locality}
                </div>
              </div>
              <span
                className={`status-badge ${
                  item.paymentStatus === 'APPROVED'
                    ? 'badge-approved'
                    : item.paymentStatus === 'PENDING'
                    ? 'badge-pending'
                    : 'badge-rejected'
                }`}
              >
                {item.paymentStatus}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ fontWeight: 800, color: 'var(--primary)' }}>
                ₹{item.amount.toLocaleString('en-IN')}
                {isQty ? ` (${item.quantity} ${challenge.unitLabel})` : ''}
              </span>
              <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                {item.transactionRef ?? item.paymentMethod}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {item.paymentStatus !== 'APPROVED' && (
                <button
                  type="button"
                  className="btn btn-success btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => handleReview(item.id, 'APPROVE')}
                >
                  <Check size={14} /> Approve
                </button>
              )}
              {item.paymentStatus !== 'REJECTED' && (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => handleReview(item.id, 'REJECT')}
                >
                  <X size={14} /> Reject
                </button>
              )}
              {item.screenshotDataUrl && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setPreviewImage(item.screenshotDataUrl ?? null)}
                >
                  <Eye size={14} />
                </button>
              )}
              <button type="button" className="btn btn-outline btn-sm" onClick={() => onOpenDocuments(item)}>
                <Sparkles size={14} />
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditForm(item)}>
                <Edit3 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="desktop-only" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)' }}>
              <th style={{ padding: '10px 8px' }}>Participant</th>
              <th style={{ padding: '10px 8px' }}>Location</th>
              <th style={{ padding: '10px 8px' }}>Amount</th>
              <th style={{ padding: '10px 8px' }}>Payment</th>
              <th style={{ padding: '10px 8px' }}>Status</th>
              <th style={{ padding: '10px 8px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '10px 8px' }}>
                  <div style={{ fontWeight: 700 }}>{item.participantName}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{item.phoneNumber}</div>
                </td>
                <td style={{ padding: '10px 8px' }}>
                  <div>{item.location.ward}, {item.location.locality}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {item.location.panchayatOrMunicipality}
                  </div>
                </td>
                <td style={{ padding: '10px 8px' }}>
                  <div style={{ fontWeight: 800 }}>₹{item.amount.toLocaleString('en-IN')}</div>
                  {isQty && (
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {item.quantity} {challenge.unitLabel}
                    </div>
                  )}
                </td>
                <td style={{ padding: '10px 8px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 600 }}>{item.paymentMethod}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{item.transactionRef ?? '—'}</div>
                  {item.screenshotDataUrl && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ marginTop: '4px', minHeight: '28px', padding: '2px 8px', fontSize: '11px' }}
                      onClick={() => setPreviewImage(item.screenshotDataUrl ?? null)}
                    >
                      <Eye size={12} /> Receipt
                    </button>
                  )}
                </td>
                <td style={{ padding: '10px 8px' }}>
                  <span
                    className={`status-badge ${
                      item.paymentStatus === 'APPROVED'
                        ? 'badge-approved'
                        : item.paymentStatus === 'PENDING'
                        ? 'badge-pending'
                        : 'badge-rejected'
                    }`}
                  >
                    {item.paymentStatus}
                  </span>
                </td>
                <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', gap: '6px' }}>
                    {item.paymentStatus !== 'APPROVED' && (
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={() => handleReview(item.id, 'APPROVE')}
                      >
                        <Check size={14} /> Approve
                      </button>
                    )}
                    {item.paymentStatus !== 'REJECTED' && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleReview(item.id, 'REJECT')}
                      >
                        <X size={14} /> Reject
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      title="Receipt & Poster"
                      onClick={() => onOpenDocuments(item)}
                    >
                      <Sparkles size={14} />
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditForm(item)}>
                      <Edit3 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {previewImage && (
        <div className="modal-backdrop" onClick={() => setPreviewImage(null)}>
          <div className="modal-panel" style={{ maxWidth: '440px', textAlign: 'center' }}>
            <img
              src={previewImage}
              alt="Payment receipt"
              style={{ maxWidth: '100%', maxHeight: '65vh', borderRadius: '10px' }}
            />
            <div style={{ marginTop: '12px' }}>
              <button type="button" className="btn btn-outline" onClick={() => setPreviewImage(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
